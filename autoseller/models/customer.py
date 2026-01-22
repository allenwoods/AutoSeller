"""Customer data models"""

from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


class Temperature(str, Enum):
    """Customer relationship temperature"""
    HOT = "hot"
    WARM = "warm"
    COLD = "cold"


class Emotion(str, Enum):
    """Customer emotion from last interaction"""
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"


class Gender(str, Enum):
    """Customer gender"""
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class HistoryEvent(BaseModel):
    """A single event in customer history"""
    id: int
    date: datetime
    event_type: str  # e.g., "cold_call", "demo", "email", "follow_up"
    description: str
    outcome: str | None = None  # e.g., "interested", "objection", "no_answer"
    notes: str | None = None


class CustomerBase(BaseModel):
    """Base customer fields"""
    name: str = Field(..., min_length=1, max_length=100)
    age: int | None = Field(None, ge=18, le=120)
    gender: Gender | None = None
    occupation: str | None = None
    company: str | None = None
    temperature: Temperature = Temperature.COLD
    emotion: Emotion = Emotion.NEUTRAL
    preferences: list[str] = Field(default_factory=list)
    vibe_summary: str | None = None
    sensitive_points: list[str] = Field(default_factory=list)
    product_ids: list[int] = Field(default_factory=list)
    avatar_url: str | None = None
    deal_value: float | None = None
    close_probability: float | None = Field(None, ge=0, le=100)


class CustomerCreate(CustomerBase):
    """Fields for creating a customer"""
    pass


class CustomerUpdate(BaseModel):
    """Fields for updating a customer (all optional)"""
    name: str | None = None
    age: int | None = None
    gender: Gender | None = None
    occupation: str | None = None
    company: str | None = None
    temperature: Temperature | None = None
    emotion: Emotion | None = None
    preferences: list[str] | None = None
    vibe_summary: str | None = None
    sensitive_points: list[str] | None = None
    product_ids: list[int] | None = None
    avatar_url: str | None = None
    deal_value: float | None = None
    close_probability: float | None = None


class Customer(CustomerBase):
    """Full customer model with ID and history"""
    id: int
    history: list[HistoryEvent] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    class Config:
        from_attributes = True
