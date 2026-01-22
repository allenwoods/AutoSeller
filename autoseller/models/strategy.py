"""Strategy data models"""

from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


class AutomationLevel(str, Enum):
    """Agent autonomy level for Sub-1s Cues"""
    L2 = "L2"  # Assist - suggestions appear, auto-dismiss after 3s, manual confirm
    L3 = "L3"  # Auto-Pilot - auto-send after 3s unless canceled (default)
    L4 = "L4"  # Full AI - instant auto-send, notification only


class HealthStatus(str, Enum):
    """Strategy health status"""
    HEALTHY = "healthy"  # >= 70%
    REVIEW = "review"  # 50-69%
    NEEDS_OPTIMIZATION = "needs_optimization"  # < 50%


class NodeType(str, Enum):
    """Decision tree node type"""
    OPENING = "opening"
    QUESTION = "question"
    SCRIPT = "script"
    CLOSING = "closing"


class Condition(BaseModel):
    """Trigger condition for decision tree branching"""
    trigger_phrase: str  # What customer might say
    next_node_id: str  # Where to go next


class DecisionNode(BaseModel):
    """A node in the decision tree"""
    id: str
    node_type: NodeType
    text: str
    vibe_tags: list[str] = Field(default_factory=list)  # e.g., ["Professional", "Friendly"]
    conditions: list[Condition] = Field(default_factory=list)
    duration_hint: str | None = None  # e.g., "0-1 min"


class ABTestVariant(BaseModel):
    """A/B test variant data"""
    name: str
    description: str
    conversion_rate: float = Field(0, ge=0, le=100)
    response_rate: float = Field(0, ge=0, le=100)
    avg_call_duration: str | None = None  # e.g., "4m 15s"
    is_winner: bool = False


class ABTestResult(BaseModel):
    """A/B test results"""
    variant_a: ABTestVariant
    variant_b: ABTestVariant
    confidence: float = Field(0, ge=0, le=100)
    started_at: datetime
    ended_at: datetime | None = None


class TargetProfile(BaseModel):
    """Target customer profile for strategy"""
    name: str
    description: str | None = None
    icon: str | None = None  # e.g., "👔" for executives


class StrategyBase(BaseModel):
    """Base strategy fields"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str | None = None
    total_sell: float = 0
    total_cost: float = 0
    reach_out_count: int = 0
    turn_rate: float = Field(0, ge=0, le=100)
    health: float = Field(50, ge=0, le=100)
    product_ids: list[int] = Field(default_factory=list)
    automation_level: AutomationLevel = AutomationLevel.L3
    voice_type: str | None = None  # e.g., "Female Voice"
    tone: str | None = None  # e.g., "Soft Tone"
    persona_name: str | None = None  # e.g., "Empathetic Listener"
    is_active: bool = True


class StrategyCreate(StrategyBase):
    """Fields for creating a strategy"""
    pass


class Strategy(StrategyBase):
    """Full strategy model with ID and details"""
    id: int
    decision_tree: list[DecisionNode] = Field(default_factory=list)
    ab_test: ABTestResult | None = None
    target_profiles: list[TargetProfile] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    @property
    def health_status(self) -> HealthStatus:
        if self.health >= 70:
            return HealthStatus.HEALTHY
        elif self.health >= 50:
            return HealthStatus.REVIEW
        else:
            return HealthStatus.NEEDS_OPTIMIZATION

    class Config:
        from_attributes = True
