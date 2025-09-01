"""
모델 패키지 일괄 import 모듈

SQLAlchemy metadata에 모든 테이블을 등록하여 ForeignKey 오류를 방지합니다.
ITJEE/DB 가이드라인에 따라 각 모델을 명시적으로 import합니다.
"""

from .user import User
from .user_profile import UserProfile
from .user_role import UserRole
from .conversation import Conversation
from .message import Message
from .conversation_participant import ConversationParticipant
from .session import Session
from .file import File
from .api_key import ApiKey
from .role import Role
from .permission import Permission
from .subscription_plan import SubscriptionPlan
from .ai_model import AIModel
from .usage_metric import UsageMetric
from .feature_flag import FeatureFlag
from .system_configuration import SystemConfiguration
from .subscription_user import SubscriptionUser
from .ai_agent import AIAgent
