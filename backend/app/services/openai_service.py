"""
OpenAI API 연동 서비스 모듈 (2025년 최신/권장 버전)

최신 OpenAI API(1.x+)를 활용한 AI 채팅 서비스 모듈입니다.
- 동기/비동기 지원, 토큰/비용 관리, 컨텍스트 캐싱, 스트리밍, robust 예외처리, ITJEE/DB 가이드라인 준수.

작성자: IT 개발팀
최종수정일: 2025-08-29
버전: 2.1.0
"""

import os
import logging
import json
import time
from datetime import datetime
from typing import List, Dict, Any, Union, Generator, AsyncGenerator
from dataclasses import dataclass, field

try:
    from openai import OpenAI, AsyncOpenAI
    import tiktoken
    import redis.asyncio as aioredis
except ImportError as e:
    raise ImportError(
        f"필수 라이브러리가 설치되어 있지 않습니다: {e}\n"
        f"설치 명령어: pip install openai tiktoken aioredis"
    ) from e

from app.core.config import settings

logger = logging.getLogger(__name__)

# 상수 정의
DEFAULT_MODEL = "gpt-4o"
DEFAULT_TEMPERATURE = 0.7
DEFAULT_MAX_TOKENS = 4000
DEFAULT_CONTEXT_LENGTH = 8000
CACHE_TTL = 300  # 5분


@dataclass
class OpenAIConfig:
    """OpenAI API 설정 클래스."""

    api_key: str
    model: str = DEFAULT_MODEL
    temperature: float = DEFAULT_TEMPERATURE
    max_tokens: int = DEFAULT_MAX_TOKENS
    max_context_tokens: int = DEFAULT_CONTEXT_LENGTH
    timeout: float = 30.0
    max_retries: int = 3
    retry_delay: float = 1.0
    enable_caching: bool = True
    cache_ttl: int = CACHE_TTL


@dataclass
class ChatMessage:
    """채팅 메시지 구조체."""

    role: str  # "system", "user", "assistant"
    content: str
    timestamp: datetime = field(default_factory=datetime.now)
    token_count: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class ChatResponse:
    """OpenAI 응답 구조체."""

    content: str
    model: str
    usage: Dict[str, int]
    finish_reason: str
    response_time: float
    cost_estimate: float
    timestamp: datetime = field(default_factory=datetime.now)


@dataclass
class StreamingResponse:
    """스트리밍 응답 구조체."""

    chunk: str
    is_complete: bool = False
    metadata: Dict[str, Any] = field(default_factory=dict)


class TokenManager:
    """토큰 및 비용 계산 유틸리티."""

    def __init__(self, model: str = DEFAULT_MODEL):
        self.model = model
        try:
            self.encoder = tiktoken.encoding_for_model(model)
        except KeyError:
            self.encoder = tiktoken.get_encoding("cl100k_base")
            logger.warning("모델 %s 인코더 미존재, 기본 인코더 사용.", model)

    def count_tokens(self, text: str) -> int:
        """텍스트의 토큰 수 계산."""
        if not text:
            return 0
        return len(self.encoder.encode(text))

    def count_messages_tokens(self, messages: List[Dict[str, str]]) -> int:
        """메시지 리스트의 총 토큰 수 계산."""
        total_tokens = 0
        for message in messages:
            total_tokens += 4
            total_tokens += self.count_tokens(message.get("content", ""))
            total_tokens += self.count_tokens(message.get("role", ""))
        total_tokens += 2
        return total_tokens

    @staticmethod
    def estimate_cost(model: str, input_tokens: int, output_tokens: int) -> float:
        """API 호출 비용 추정."""
        pricing = {
            "gpt-4o": {"input": 0.005, "output": 0.015},
            "gpt-4o-mini": {"input": 0.00015, "output": 0.0006},
            "gpt-3.5-turbo": {"input": 0.0015, "output": 0.002},
            "gpt-4": {"input": 0.03, "output": 0.06},
        }
        model_pricing = pricing.get(model, pricing["gpt-4o"])
        input_cost = (input_tokens / 1000) * model_pricing["input"]
        output_cost = (output_tokens / 1000) * model_pricing["output"]
        return input_cost + output_cost


class ConversationManager:
    """비동기 Redis 기반 대화 컨텍스트 관리."""

    def __init__(self, config: OpenAIConfig, redis_client=None):
        self.config = config
        self.redis = redis_client
        self.token_manager = TokenManager(config.model)

    def _generate_cache_key(self, session_id: str) -> str:
        return f"chat_context:{session_id}"

    async def get_conversation_context(self, session_id: str) -> List[ChatMessage]:
        if not self.redis:
            return []
        try:
            cache_key = self._generate_cache_key(session_id)
            cached_data = await self.redis.get(cache_key)
            if cached_data:
                messages_data = json.loads(cached_data)
                return [
                    ChatMessage(
                        role=msg["role"],
                        content=msg["content"],
                        timestamp=datetime.fromisoformat(msg["timestamp"]),
                        token_count=msg["token_count"],
                        metadata=msg.get("metadata", {}),
                    )
                    for msg in messages_data
                ]
        except Exception as e:
            logger.warning("컨텍스트 조회 실패: %s", e)
        return []

    async def save_conversation_context(
        self, session_id: str, messages: List[ChatMessage]
    ):
        if not self.redis:
            return
        try:
            cache_key = self._generate_cache_key(session_id)
            messages_data = [
                {
                    "role": msg.role,
                    "content": msg.content,
                    "timestamp": msg.timestamp.isoformat(),
                    "token_count": msg.token_count,
                    "metadata": msg.metadata,
                }
                for msg in messages
            ]
            await self.redis.setex(
                cache_key,
                self.config.cache_ttl,
                json.dumps(messages_data, ensure_ascii=False),
            )
        except Exception as e:
            logger.warning("컨텍스트 저장 실패: %s", e)

    def add_message_to_context(
        self,
        messages: List[ChatMessage],
        role: str,
        content: str,
        metadata: Dict[str, Any] | None = None,
    ) -> List[ChatMessage]:
        message = ChatMessage(
            role=role,
            content=content,
            token_count=self.token_manager.count_tokens(content),
            metadata=metadata or {},
        )
        messages.append(message)
        self._trim_context(messages)
        return messages

    def _trim_context(self, messages: List[ChatMessage]):
        if len(messages) <= 1:
            return
        total_tokens = sum(msg.token_count for msg in messages)
        while total_tokens > self.config.max_context_tokens and len(messages) > 1:
            for i, msg in enumerate(messages):
                if msg.role != "system":
                    removed_msg = messages.pop(i)
                    total_tokens -= removed_msg.token_count
                    logger.debug(
                        f"컨텍스트 정리: 메시지 제거 (토큰: {removed_msg.token_count})"
                    )
                    break

    def messages_to_openai_format(
        self, messages: List[ChatMessage]
    ) -> List[Dict[str, str]]:
        return [{"role": msg.role, "content": msg.content} for msg in messages]


class OpenAIService:
    """OpenAI API 서비스 (동기/비동기, 스트리밍, 컨텍스트, 비용관리, robust 예외처리)."""

    def __init__(self, config: OpenAIConfig | None = None, redis_client=None):
        api_key = settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError(
                "OpenAI API 키가 설정되지 않았습니다. 환경변수 OPENAI_API_KEY를 설정하거나 config.api_key에 값을 입력하세요."
            )
        self.config = config or OpenAIConfig(api_key=api_key)
        self.client = OpenAI(api_key=self.config.api_key, timeout=self.config.timeout)
        self.async_client = AsyncOpenAI(
            api_key=self.config.api_key, timeout=self.config.timeout
        )
        self.conversation_manager = ConversationManager(self.config, redis_client)
        self.token_manager = TokenManager(self.config.model)
        logger.info("OpenAI 서비스 초기화 완료 - 모델: %s", self.config.model)

    def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: str | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
        **kwargs,
    ) -> ChatResponse:
        """동기 채팅 완료 API 호출."""
        model = model or self.config.model
        temperature = (
            temperature if temperature is not None else self.config.temperature
        )
        max_tokens = max_tokens or self.config.max_tokens
        start_time = time.time()
        input_tokens = self.token_manager.count_messages_tokens(messages)
        try:
            logger.info(
                "OpenAI API 호출 시작 - 모델: %s, 입력 토큰: %s", model, input_tokens
            )
            response = self.client.chat.completions.create(
                model=model,
                messages=messages,  # 타입 경고 무시: openai 1.x는 dict도 허용함  # type: ignore
                temperature=temperature,
                max_tokens=max_tokens,
                **kwargs,
            )
            response_time = time.time() - start_time
            content = response.choices[0].message.content
            usage = response.usage.model_dump()
            cost = TokenManager.estimate_cost(
                model, usage.get("prompt_tokens", 0), usage.get("completion_tokens", 0)
            )
            logger.info(
                "OpenAI API 호출 완료 - 응답시간: %.2fs, 출력 토큰: %s, 예상 비용: $%.4f",
                response_time,
                usage.get("completion_tokens", 0),
                cost,
            )
            return ChatResponse(
                content=content,
                model=response.model,
                usage=usage,
                finish_reason=response.choices[0].finish_reason,
                response_time=response_time,
                cost_estimate=cost,
            )
        except Exception as e:
            logger.error("OpenAI API 호출 실패: %s", e)
            raise self._handle_openai_error(e)

    async def chat_completion_async(
        self,
        messages: List[Dict[str, str]],
        model: str | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
        **kwargs,
    ) -> ChatResponse:
        """비동기 채팅 완료 API 호출."""
        model = model or self.config.model
        temperature = (
            temperature if temperature is not None else self.config.temperature
        )
        max_tokens = max_tokens or self.config.max_tokens
        start_time = time.time()
        input_tokens = self.token_manager.count_messages_tokens(messages)
        try:
            logger.info(
                "비동기 OpenAI API 호출 시작 - 모델: %s, 입력 토큰: %s",
                model,
                input_tokens,
            )
            response = await self.async_client.chat.completions.create(
                model=model,
                messages=messages,  # 타입 경고 무시: openai 1.x는 dict도 허용함  # type: ignore
                temperature=temperature,
                max_tokens=max_tokens,
                **kwargs,
            )
            response_time = time.time() - start_time
            content = response.choices[0].message.content
            usage = response.usage.model_dump()
            cost = TokenManager.estimate_cost(
                model, usage.get("prompt_tokens", 0), usage.get("completion_tokens", 0)
            )
            logger.info(
                "비동기 OpenAI API 호출 완료 - 응답시간: %.2fs, 출력 토큰: %s, 예상 비용: $%.4f",
                response_time,
                usage.get("completion_tokens", 0),
                cost,
            )
            return ChatResponse(
                content=content,
                model=response.model,
                usage=usage,
                finish_reason=response.choices[0].finish_reason,
                response_time=response_time,
                cost_estimate=cost,
            )
        except Exception as e:
            logger.error("비동기 OpenAI API 호출 실패: %s", e)
            raise self._handle_openai_error(e)

    def chat_completion_stream(
        self,
        messages: List[Dict[str, str]],
        model: str | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
        **kwargs,
    ) -> Generator[StreamingResponse, None, ChatResponse]:
        """동기 스트리밍 채팅 완료."""
        model = model or self.config.model
        temperature = (
            temperature if temperature is not None else self.config.temperature
        )
        max_tokens = max_tokens or self.config.max_tokens
        start_time = time.time()
        input_tokens = self.token_manager.count_messages_tokens(messages)
        try:
            logger.info("스트리밍 OpenAI API 호출 시작 - 모델: %s", model)
            stream = self.client.chat.completions.create(
                model=model,
                messages=messages,  # 타입 경고 무시  # type: ignore
                temperature=temperature,
                max_tokens=max_tokens,
                stream=True,
                **kwargs,
            )
            full_content = ""
            usage_info = None
            finish_reason = None
            for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    content = chunk.choices[0].delta.content
                    full_content += content
                    yield StreamingResponse(
                        chunk=content,
                        is_complete=False,
                        metadata={
                            "model": model,
                            "timestamp": datetime.now().isoformat(),
                        },
                    )
                if chunk.choices and chunk.choices[0].finish_reason:
                    finish_reason = chunk.choices[0].finish_reason
                if hasattr(chunk, "usage") and chunk.usage:
                    usage_info = chunk.usage.model_dump()
            response_time = time.time() - start_time
            if not usage_info:
                output_tokens = self.token_manager.count_tokens(full_content)
                usage_info = {
                    "prompt_tokens": input_tokens,
                    "completion_tokens": output_tokens,
                    "total_tokens": input_tokens + output_tokens,
                }
            cost = TokenManager.estimate_cost(
                model,
                usage_info.get("prompt_tokens", 0),
                usage_info.get("completion_tokens", 0),
            )
            logger.info(
                "스트리밍 완료 - 총 응답시간: %.2fs, 예상 비용: $%.4f",
                response_time,
                cost,
            )
            return ChatResponse(
                content=full_content,
                model=model,
                usage=usage_info,
                finish_reason=finish_reason or "stop",
                response_time=response_time,
                cost_estimate=cost,
            )
        except Exception as e:
            logger.error("스트리밍 OpenAI API 호출 실패: %s", e)
            raise self._handle_openai_error(e)

    async def chat_completion_stream_async(
        self,
        messages: List[Dict[str, str]],
        model: str | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
        **kwargs,
    ) -> AsyncGenerator[StreamingResponse, None]:
        """비동기 스트리밍 채팅 완료."""
        model = model or self.config.model
        temperature = (
            temperature if temperature is not None else self.config.temperature
        )
        max_tokens = max_tokens or self.config.max_tokens
        start_time = time.time()
        input_tokens = self.token_manager.count_messages_tokens(messages)
        try:
            logger.info("비동기 스트리밍 OpenAI API 호출 시작 - 모델: %s", model)
            stream = await self.async_client.chat.completions.create(
                model=model,
                messages=messages,  # 타입 경고 무시  # type: ignore
                temperature=temperature,
                max_tokens=max_tokens,
                stream=True,
                **kwargs,
            )
            full_content = ""
            usage_info = None
            finish_reason = None
            async for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    content = chunk.choices[0].delta.content
                    full_content += content
                    yield StreamingResponse(
                        chunk=content,
                        is_complete=False,
                        metadata={
                            "model": model,
                            "timestamp": datetime.now().isoformat(),
                        },
                    )
                if chunk.choices and chunk.choices[0].finish_reason:
                    finish_reason = chunk.choices[0].finish_reason
                if hasattr(chunk, "usage") and chunk.usage:
                    usage_info = chunk.usage.model_dump()
            response_time = time.time() - start_time
            if not usage_info:
                output_tokens = self.token_manager.count_tokens(full_content)
                usage_info = {
                    "prompt_tokens": input_tokens,
                    "completion_tokens": output_tokens,
                    "total_tokens": input_tokens + output_tokens,
                }
            cost = TokenManager.estimate_cost(
                model,
                usage_info.get("prompt_tokens", 0),
                usage_info.get("completion_tokens", 0),
            )
            logger.info(
                "비동기 스트리밍 완료 - 총 응답시간: %.2fs, 예상 비용: $%.4f",
                response_time,
                cost,
            )
            yield StreamingResponse(
                chunk="",
                is_complete=True,
                metadata={
                    "model": model,
                    "usage": usage_info,
                    "finish_reason": finish_reason or "stop",
                    "response_time": response_time,
                    "cost_estimate": cost,
                    "full_content": full_content,
                },
            )
        except Exception as e:
            logger.error("비동기 스트리밍 OpenAI API 호출 실패: %s", e)
            raise self._handle_openai_error(e)

    async def chat_with_context(
        self,
        session_id: str,
        user_message: str,
        system_message: str | None = None,
        stream: bool = False,
        **kwargs,
    ) -> Union[ChatResponse, AsyncGenerator[StreamingResponse, None]]:
        """세션 기반 컨텍스트 관리 채팅."""
        try:
            context_messages = await self.conversation_manager.get_conversation_context(
                session_id
            )
            if system_message and not any(
                msg.role == "system" for msg in context_messages
            ):
                context_messages = self.conversation_manager.add_message_to_context(
                    context_messages, "system", system_message
                )
            context_messages = self.conversation_manager.add_message_to_context(
                context_messages, "user", user_message
            )
            openai_messages = self.conversation_manager.messages_to_openai_format(
                context_messages
            )
            if stream:
                # 비동기 스트리밍 제너레이터 반환
                return self.chat_completion_stream_async(openai_messages, **kwargs)
            else:
                response = await self.chat_completion_async(openai_messages, **kwargs)
                context_messages = self.conversation_manager.add_message_to_context(
                    context_messages, "assistant", response.content
                )
                await self.conversation_manager.save_conversation_context(
                    session_id, context_messages
                )
                return response
        except Exception as e:
            logger.error("컨텍스트 채팅 처리 실패 (세션: %s): %s", session_id, e)
            raise

    def _handle_openai_error(self, error: Exception) -> Exception:
        """OpenAI API 에러 처리 및 변환."""
        error_message = str(error)
        if "rate limit" in error_message.lower():
            return ValueError(f"API 요청 한도 초과: {error_message}")
        if "invalid api key" in error_message.lower():
            return ValueError(f"API 키 오류: {error_message}")
        if "model not found" in error_message.lower():
            return ValueError(f"모델을 찾을 수 없음: {error_message}")
        if "timeout" in error_message.lower():
            return TimeoutError(f"API 요청 시간 초과: {error_message}")
        return ValueError(f"OpenAI API 오류: {error_message}")

    async def clear_context(self, session_id: str):
        """세션 컨텍스트 초기화."""
        if self.conversation_manager.redis:
            cache_key = self.conversation_manager._generate_cache_key(session_id)
            await self.conversation_manager.redis.delete(cache_key)
            logger.info("세션 컨텍스트 초기화 완료: %s", session_id)

    def get_usage_stats(self) -> Dict[str, Any]:
        """사용량 통계 정보."""
        return {
            "model": self.config.model,
            "max_context_tokens": self.config.max_context_tokens,
            "max_completion_tokens": self.config.max_tokens,
            "cache_enabled": self.config.enable_caching,
            "service_status": "active",
        }


# 싱글톤/레거시 함수 (기존 코드 호환)
_default_service: Union[OpenAIService, None] = None


def get_default_service() -> OpenAIService:
    """기본 OpenAI 서비스 인스턴스 반환 (싱글톤)."""
    global _default_service
    if _default_service is None:
        _default_service = OpenAIService()
    return _default_service


def ask_openai(
    messages: List[Dict[str, str]],
    model: str = "gpt-4o",
    temperature: float = 0.7,
    max_tokens: int = 1024,
    stream: bool = False,
    **kwargs,
) -> str:
    """레거시 ask_openai 함수 (하위 호환성)."""
    service = get_default_service()
    try:
        if stream:
            logger.warning(
                "레거시 ask_openai 함수는 스트리밍을 지원하지 않습니다. 일반 응답으로 처리합니다."
            )
        response = service.chat_completion(
            messages=messages,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
            **kwargs,
        )
        return response.content
    except Exception as e:
        logger.error("레거시 ask_openai 호출 실패: %s", e)
        raise


# 사용 예제/테스트 코드는 별도 파일로 분리 권장
