"""Agent data models for AI sales assistant"""

from enum import Enum
from pydantic import BaseModel, Field


class DetectedIntent(str, Enum):
    """Detected intent from customer message"""
    OBJECTION = "objection"
    INTEREST = "interest"
    QUESTION = "question"
    CLOSING = "closing"
    GREETING = "greeting"
    NEUTRAL = "neutral"


class RecommendedAction(str, Enum):
    """Recommended next action"""
    CONTINUE = "continue"
    ESCALATE = "escalate"
    SCHEDULE_CALLBACK = "schedule_callback"
    CLOSE = "close"
    PROVIDE_INFO = "provide_info"


class EmotionMatch(str, Enum):
    """Emotion matching style for response"""
    EMPATHETIC = "empathetic"
    ENTHUSIASTIC = "enthusiastic"
    PROFESSIONAL = "professional"
    CASUAL = "casual"


class AgentChatRequest(BaseModel):
    """Request for agent chat"""
    message: str
    customer_id: int | None = None
    product_ids: list[int] = Field(default_factory=list)
    strategy_id: int | None = None
    conversation_id: int | None = None
    context: str | None = None  # Additional context like "intent_analysis" or "sales_chat"


class AgentChatResponse(BaseModel):
    """Response from agent chat"""
    suggested_response: str
    confidence: float = Field(0.0, ge=0.0, le=1.0)
    reasoning: str
    detected_intent: DetectedIntent
    recommended_next_action: RecommendedAction
    emotion_match: EmotionMatch
    triggers_used: list[str] = Field(default_factory=list)


class IntentAnalysisRequest(BaseModel):
    """Request for intent analysis (What do you want to sell?)"""
    intent: str


class IntentAnalysisResponse(BaseModel):
    """Response from intent analysis"""
    summary: str
    recommended_products: list[int] = Field(default_factory=list)
    recommended_strategies: list[int] = Field(default_factory=list)
    recommended_customers: list[int] = Field(default_factory=list)
    key_insights: list[str] = Field(default_factory=list)
    suggested_approach: str
