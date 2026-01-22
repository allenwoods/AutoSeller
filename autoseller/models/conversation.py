"""Conversation data models"""

from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


class ConversationStage(str, Enum):
    """Current stage of the conversation"""
    PREPARATION = "preparation"
    ONGOING = "ongoing"
    ANALYZE = "analyze"
    COMPLETED = "completed"


class CallPhase(str, Enum):
    """Phase within an ongoing call"""
    OPENING = "opening"
    DISCOVERY = "discovery"
    PRESENTATION = "presentation"
    OBJECTION = "objection"
    CLOSING = "closing"


class MessageRole(str, Enum):
    """Role of message sender"""
    AGENT = "agent"
    CUSTOMER = "customer"
    SYSTEM = "system"


class Message(BaseModel):
    """A single message in the conversation"""
    id: int
    role: MessageRole
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    emotion_detected: str | None = None  # e.g., "frustrated", "interested"
    is_highlighted: bool = False


class ScoreCard(BaseModel):
    """Score card for post-call analysis"""
    category: str  # e.g., "Script", "Vibe", "Emotion"
    score: float = Field(0, ge=0, le=100)
    label: str  # e.g., "Adherence", "Consistency", "Flow"
    icon: str | None = None  # e.g., "warning", "mood_bad"
    color: str | None = None  # e.g., "amber", "orange", "red"


class CriticalMoment(BaseModel):
    """A critical moment during the call"""
    timestamp: str  # e.g., "04:12"
    event_type: str  # e.g., "dark_moment", "objection", "breakthrough"
    quote: str | None = None
    description: str
    severity: str = "medium"  # low, medium, high


class AISuggestion(BaseModel):
    """AI-generated suggestion for improvement"""
    id: int
    title: str
    description: str
    icon: str | None = None  # e.g., "sync_alt", "speed"
    action_type: str | None = None  # e.g., "switch_strategy", "reduce_speed"


class ChecklistItem(BaseModel):
    """Item in call preparation checklist"""
    id: int
    text: str
    is_completed: bool = False


class ConversationBase(BaseModel):
    """Base conversation fields"""
    customer_id: int
    strategy_id: int | None = None
    product_ids: list[int] = Field(default_factory=list)
    stage: ConversationStage = ConversationStage.PREPARATION
    current_phase: CallPhase | None = None


class ConversationCreate(ConversationBase):
    """Fields for creating a conversation"""
    pass


class Conversation(ConversationBase):
    """Full conversation model"""
    id: int
    messages: list[Message] = Field(default_factory=list)
    checklist: list[ChecklistItem] = Field(default_factory=list)
    score_cards: list[ScoreCard] = Field(default_factory=list)
    critical_moments: list[CriticalMoment] = Field(default_factory=list)
    ai_suggestions: list[AISuggestion] = Field(default_factory=list)
    duration_seconds: int = 0
    started_at: datetime | None = None
    ended_at: datetime | None = None
    created_at: datetime = Field(default_factory=datetime.now)

    class Config:
        from_attributes = True


# Sub-1s Cues models
class CueRequest(BaseModel):
    """Request for Sub-1s Cue"""
    conversation_id: int
    customer_message: str
    current_phase: CallPhase | None = None


class CueResponse(BaseModel):
    """Response with suggested cue"""
    cue_type: str  # e.g., "rebuttal", "follow_up", "closing"
    trigger_reason: str  # e.g., "Objection Detected"
    suggested_response: str
    confidence: float = Field(0, ge=0, le=100)
    auto_play_seconds: int = 3
