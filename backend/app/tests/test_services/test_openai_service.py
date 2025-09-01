"""
OpenAI 서비스 유닛테스트 모듈

ITJEE/DB 가이드라인에 따라 함수별 단위테스트, 파라미터 검증, 응답 구조 커스터마이즈 테스트를 제공합니다.
"""

import pytest
from unittest.mock import patch, MagicMock
from app.services import openai_service


def test_ask_openai_success():
    """
    ask_openai 함수가 정상적으로 응답 객체를 반환하는지 테스트합니다.
    """
    dummy_response = MagicMock()
    with patch(
        "openai.ChatCompletion.create", return_value=dummy_response
    ) as mock_create:
        messages = [{"role": "user", "content": "안녕?"}]
        result = openai_service.ask_openai(
            messages, model="gpt-3.5-turbo", temperature=0.5
        )
        mock_create.assert_called_once()
        assert result == dummy_response


def test_get_openai_content_non_stream():
    """
    get_openai_content 함수가 비스트리밍 응답에서 content를 올바르게 추출하는지 테스트합니다.
    """
    dummy = MagicMock()
    dummy.choices = [MagicMock()]
    dummy.choices[0].message = {"content": "테스트 응답"}
    content = openai_service.get_openai_content(dummy, stream=False)
    assert content == "테스트 응답"


def test_get_openai_content_stream():
    """
    get_openai_content 함수가 스트리밍 응답에서 content를 generator로 추출하는지 테스트합니다.
    """
    chunk1 = MagicMock()
    chunk1.choices = [MagicMock()]
    chunk1.choices[0].delta = {"content": "A"}
    chunk2 = MagicMock()
    chunk2.choices = [MagicMock()]
    chunk2.choices[0].delta = {"content": "B"}
    response = [chunk1, chunk2]
    gen = openai_service.get_openai_content(response, stream=True)
    assert list(gen) == ["A", "B"]


def test_parse_openai_error():
    """
    parse_openai_error 함수가 예외 메시지를 올바르게 반환하는지 테스트합니다.
    """
    e = Exception("에러 발생")
    msg = openai_service.parse_openai_error(e)
    assert msg == "에러 발생"


def test_ask_openai_param_validation():
    """
    ask_openai 함수의 파라미터 검증(필수 파라미터 누락 등) 테스트.
    """
    with pytest.raises(TypeError):
        openai_service.ask_openai()  # messages 파라미터 누락
