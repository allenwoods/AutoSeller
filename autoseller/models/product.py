"""Product data models"""

from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


class Trend(str, Enum):
    """Product trend direction"""
    UP = "up"
    DOWN = "down"
    STABLE = "stable"


class Status(str, Enum):
    """Product performance status"""
    GOOD = "good"
    AVERAGE = "average"
    POOR = "poor"


class Frequency(str, Enum):
    """RAG trigger frequency"""
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class RAGTrigger(BaseModel):
    """Keyword-to-response mapping for real-time suggestions"""
    id: int
    keywords: list[str] = Field(..., min_length=1)
    frequency: Frequency = Frequency.MEDIUM
    response: str = Field(..., min_length=1)


class Competitor(BaseModel):
    """Competitor information for comparison"""
    name: str
    price: float | None = None
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)


class VibeScript(BaseModel):
    """Vibe-styled script variant"""
    vibe_type: str  # e.g., "energetic", "professional", "empathetic"
    script: str
    energy_level: str | None = None  # e.g., "HIGH ENERGY", "DATA DRIVEN"


class ProductBase(BaseModel):
    """Base product fields"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str | None = None
    price: float = Field(..., gt=0)
    original_price: float | None = None
    revenue: float = 0
    reach_out_count: int = 0
    turn_rate: float = Field(0, ge=0, le=100)
    trend: Trend = Trend.STABLE
    status: Status = Status.AVERAGE
    pain_points: list[str] = Field(default_factory=list)
    category: str | None = None
    stock: int | None = None
    image_url: str | None = None


class ProductCreate(ProductBase):
    """Fields for creating a product"""
    pass


class Product(ProductBase):
    """Full product model with ID and scripts"""
    id: int
    vibe_scripts: list[VibeScript] = Field(default_factory=list)
    rag_triggers: list[RAGTrigger] = Field(default_factory=list)
    competitors: list[Competitor] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    class Config:
        from_attributes = True
