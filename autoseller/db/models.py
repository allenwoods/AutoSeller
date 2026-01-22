"""SQLAlchemy ORM models for AutoSeller"""

from datetime import datetime
from typing import Optional
import json

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Integer,
    String,
    Table,
    Text,
    func,
)
from sqlalchemy.orm import DeclarativeBase, relationship, Mapped, mapped_column


class Base(DeclarativeBase):
    """Base class for all models"""
    pass


# =============================================================================
# ASSOCIATION TABLES
# =============================================================================

customer_products = Table(
    "customer_products",
    Base.metadata,
    Column("customer_id", Integer, ForeignKey("customers.id"), primary_key=True),
    Column("product_id", Integer, ForeignKey("products.id"), primary_key=True),
)

strategy_products = Table(
    "strategy_products",
    Base.metadata,
    Column("strategy_id", Integer, ForeignKey("strategies.id"), primary_key=True),
    Column("product_id", Integer, ForeignKey("products.id"), primary_key=True),
)

conversation_products = Table(
    "conversation_products",
    Base.metadata,
    Column("conversation_id", Integer, ForeignKey("conversations.id"), primary_key=True),
    Column("product_id", Integer, ForeignKey("products.id"), primary_key=True),
)


# =============================================================================
# CUSTOMER MODELS
# =============================================================================

class CustomerDB(Base):
    """Customer database model"""
    __tablename__ = "customers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    age: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    gender: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    occupation: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    company: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    temperature: Mapped[str] = mapped_column(String(10), default="warm")
    emotion: Mapped[str] = mapped_column(String(20), default="neutral")
    vibe_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    deal_value: Mapped[float] = mapped_column(Float, default=0)
    close_probability: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    preferences: Mapped[list["CustomerPreferenceDB"]] = relationship(
        back_populates="customer", cascade="all, delete-orphan"
    )
    sensitive_points: Mapped[list["CustomerSensitivePointDB"]] = relationship(
        back_populates="customer", cascade="all, delete-orphan"
    )
    history: Mapped[list["CustomerHistoryDB"]] = relationship(
        back_populates="customer", cascade="all, delete-orphan"
    )
    products: Mapped[list["ProductDB"]] = relationship(
        secondary=customer_products, back_populates="customers"
    )
    conversations: Mapped[list["ConversationDB"]] = relationship(back_populates="customer")


class CustomerPreferenceDB(Base):
    """Customer preferences"""
    __tablename__ = "customer_preferences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("customers.id"), nullable=False)
    preference: Mapped[str] = mapped_column(String(100), nullable=False)

    customer: Mapped["CustomerDB"] = relationship(back_populates="preferences")


class CustomerSensitivePointDB(Base):
    """Customer sensitive points"""
    __tablename__ = "customer_sensitive_points"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("customers.id"), nullable=False)
    point: Mapped[str] = mapped_column(String(200), nullable=False)

    customer: Mapped["CustomerDB"] = relationship(back_populates="sensitive_points")


class CustomerHistoryDB(Base):
    """Customer interaction history"""
    __tablename__ = "customer_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("customers.id"), nullable=False)
    date: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    event_type: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    outcome: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    customer: Mapped["CustomerDB"] = relationship(back_populates="history")


# =============================================================================
# PRODUCT MODELS
# =============================================================================

class ProductDB(Base):
    """Product database model"""
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    price: Mapped[float] = mapped_column(Float, nullable=False)
    original_price: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    revenue: Mapped[float] = mapped_column(Float, default=0)
    reach_out_count: Mapped[int] = mapped_column(Integer, default=0)
    turn_rate: Mapped[int] = mapped_column(Integer, default=0)
    trend: Mapped[str] = mapped_column(String(10), default="stable")
    status: Mapped[str] = mapped_column(String(20), default="good")
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    stock: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    pain_points: Mapped[list["ProductPainPointDB"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )
    vibe_scripts: Mapped[list["ProductVibeScriptDB"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )
    rag_triggers: Mapped[list["ProductRAGTriggerDB"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )
    competitors: Mapped[list["ProductCompetitorDB"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )
    customers: Mapped[list["CustomerDB"]] = relationship(
        secondary=customer_products, back_populates="products"
    )
    strategies: Mapped[list["StrategyDB"]] = relationship(
        secondary=strategy_products, back_populates="products"
    )


class ProductPainPointDB(Base):
    """Product pain points"""
    __tablename__ = "product_pain_points"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(Integer, ForeignKey("products.id"), nullable=False)
    pain_point: Mapped[str] = mapped_column(String(200), nullable=False)

    product: Mapped["ProductDB"] = relationship(back_populates="pain_points")


class ProductVibeScriptDB(Base):
    """Product vibe scripts"""
    __tablename__ = "product_vibe_scripts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(Integer, ForeignKey("products.id"), nullable=False)
    vibe_type: Mapped[str] = mapped_column(String(50), nullable=False)
    script: Mapped[str] = mapped_column(Text, nullable=False)
    energy_level: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    product: Mapped["ProductDB"] = relationship(back_populates="vibe_scripts")


class ProductRAGTriggerDB(Base):
    """Product RAG triggers for real-time suggestions"""
    __tablename__ = "product_rag_triggers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(Integer, ForeignKey("products.id"), nullable=False)
    keywords_json: Mapped[str] = mapped_column(Text, nullable=False)  # JSON array
    frequency: Mapped[str] = mapped_column(String(20), default="medium")
    response: Mapped[str] = mapped_column(Text, nullable=False)

    product: Mapped["ProductDB"] = relationship(back_populates="rag_triggers")

    @property
    def keywords(self) -> list[str]:
        return json.loads(self.keywords_json)

    @keywords.setter
    def keywords(self, value: list[str]):
        self.keywords_json = json.dumps(value)


class ProductCompetitorDB(Base):
    """Product competitors"""
    __tablename__ = "product_competitors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(Integer, ForeignKey("products.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    price: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    strengths_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON array
    weaknesses_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON array

    product: Mapped["ProductDB"] = relationship(back_populates="competitors")

    @property
    def strengths(self) -> list[str]:
        return json.loads(self.strengths_json) if self.strengths_json else []

    @property
    def weaknesses(self) -> list[str]:
        return json.loads(self.weaknesses_json) if self.weaknesses_json else []


# =============================================================================
# STRATEGY MODELS
# =============================================================================

class StrategyDB(Base):
    """Strategy database model"""
    __tablename__ = "strategies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    total_sell: Mapped[float] = mapped_column(Float, default=0)
    total_cost: Mapped[float] = mapped_column(Float, default=0)
    reach_out_count: Mapped[int] = mapped_column(Integer, default=0)
    turn_rate: Mapped[int] = mapped_column(Integer, default=0)
    health: Mapped[int] = mapped_column(Integer, default=50)
    automation_level: Mapped[str] = mapped_column(String(5), default="L3")
    voice_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    tone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    persona_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    decision_nodes: Mapped[list["StrategyDecisionNodeDB"]] = relationship(
        back_populates="strategy", cascade="all, delete-orphan"
    )
    ab_test: Mapped[Optional["StrategyABTestDB"]] = relationship(
        back_populates="strategy", cascade="all, delete-orphan", uselist=False
    )
    target_profiles: Mapped[list["StrategyTargetProfileDB"]] = relationship(
        back_populates="strategy", cascade="all, delete-orphan"
    )
    products: Mapped[list["ProductDB"]] = relationship(
        secondary=strategy_products, back_populates="strategies"
    )
    conversations: Mapped[list["ConversationDB"]] = relationship(back_populates="strategy")


class StrategyDecisionNodeDB(Base):
    """Strategy decision tree nodes"""
    __tablename__ = "strategy_decision_nodes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    node_id: Mapped[str] = mapped_column(String(50), nullable=False)
    strategy_id: Mapped[int] = mapped_column(Integer, ForeignKey("strategies.id"), nullable=False)
    node_type: Mapped[str] = mapped_column(String(20), nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    vibe_tags_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON array
    duration_hint: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    conditions_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON array

    strategy: Mapped["StrategyDB"] = relationship(back_populates="decision_nodes")

    @property
    def vibe_tags(self) -> list[str]:
        return json.loads(self.vibe_tags_json) if self.vibe_tags_json else []

    @property
    def conditions(self) -> list[dict]:
        return json.loads(self.conditions_json) if self.conditions_json else []


class StrategyABTestDB(Base):
    """Strategy A/B test results"""
    __tablename__ = "strategy_ab_tests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    strategy_id: Mapped[int] = mapped_column(Integer, ForeignKey("strategies.id"), nullable=False, unique=True)
    variant_a_name: Mapped[str] = mapped_column(String(100), nullable=False)
    variant_a_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    variant_a_conversion_rate: Mapped[float] = mapped_column(Float, default=0)
    variant_a_response_rate: Mapped[float] = mapped_column(Float, default=0)
    variant_a_avg_call_duration: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    variant_a_is_winner: Mapped[bool] = mapped_column(Boolean, default=False)
    variant_b_name: Mapped[str] = mapped_column(String(100), nullable=False)
    variant_b_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    variant_b_conversion_rate: Mapped[float] = mapped_column(Float, default=0)
    variant_b_response_rate: Mapped[float] = mapped_column(Float, default=0)
    variant_b_avg_call_duration: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    variant_b_is_winner: Mapped[bool] = mapped_column(Boolean, default=False)
    confidence: Mapped[int] = mapped_column(Integer, default=0)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    strategy: Mapped["StrategyDB"] = relationship(back_populates="ab_test")


class StrategyTargetProfileDB(Base):
    """Strategy target profiles"""
    __tablename__ = "strategy_target_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    strategy_id: Mapped[int] = mapped_column(Integer, ForeignKey("strategies.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    icon: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)

    strategy: Mapped["StrategyDB"] = relationship(back_populates="target_profiles")


# =============================================================================
# CONVERSATION MODELS
# =============================================================================

class ConversationDB(Base):
    """Conversation database model"""
    __tablename__ = "conversations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("customers.id"), nullable=False)
    strategy_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("strategies.id"), nullable=True)
    stage: Mapped[str] = mapped_column(String(20), default="preparation")
    current_phase: Mapped[str] = mapped_column(String(20), default="opening")
    duration_seconds: Mapped[int] = mapped_column(Integer, default=0)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    ended_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    # Relationships
    customer: Mapped["CustomerDB"] = relationship(back_populates="conversations")
    strategy: Mapped[Optional["StrategyDB"]] = relationship(back_populates="conversations")
    messages: Mapped[list["ConversationMessageDB"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"
    )
    checklist: Mapped[list["ConversationChecklistDB"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"
    )
    score_cards: Mapped[list["ConversationScoreCardDB"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"
    )
    critical_moments: Mapped[list["ConversationCriticalMomentDB"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"
    )
    ai_suggestions: Mapped[list["ConversationAISuggestionDB"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan"
    )
    products: Mapped[list["ProductDB"]] = relationship(secondary=conversation_products)


class ConversationMessageDB(Base):
    """Conversation messages"""
    __tablename__ = "conversation_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[int] = mapped_column(Integer, ForeignKey("conversations.id"), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    emotion_detected: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    is_highlighted: Mapped[bool] = mapped_column(Boolean, default=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    conversation: Mapped["ConversationDB"] = relationship(back_populates="messages")


class ConversationChecklistDB(Base):
    """Conversation checklist items"""
    __tablename__ = "conversation_checklists"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[int] = mapped_column(Integer, ForeignKey("conversations.id"), nullable=False)
    text: Mapped[str] = mapped_column(String(200), nullable=False)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)

    conversation: Mapped["ConversationDB"] = relationship(back_populates="checklist")


class ConversationScoreCardDB(Base):
    """Conversation score cards"""
    __tablename__ = "conversation_score_cards"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[int] = mapped_column(Integer, ForeignKey("conversations.id"), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    score: Mapped[int] = mapped_column(Integer, nullable=False)
    label: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    color: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    conversation: Mapped["ConversationDB"] = relationship(back_populates="score_cards")


class ConversationCriticalMomentDB(Base):
    """Conversation critical moments"""
    __tablename__ = "conversation_critical_moments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[int] = mapped_column(Integer, ForeignKey("conversations.id"), nullable=False)
    timestamp: Mapped[str] = mapped_column(String(10), nullable=False)
    event_type: Mapped[str] = mapped_column(String(50), nullable=False)
    quote: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    severity: Mapped[str] = mapped_column(String(20), default="medium")

    conversation: Mapped["ConversationDB"] = relationship(back_populates="critical_moments")


class ConversationAISuggestionDB(Base):
    """Conversation AI suggestions"""
    __tablename__ = "conversation_ai_suggestions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[int] = mapped_column(Integer, ForeignKey("conversations.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    action_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    conversation: Mapped["ConversationDB"] = relationship(back_populates="ai_suggestions")


# =============================================================================
# PERSONA MODELS
# =============================================================================

class PersonaDB(Base):
    """Persona database model"""
    __tablename__ = "personas"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    icon: Mapped[str] = mapped_column(String(10), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column(String(200), nullable=False)
    preview: Mapped[str] = mapped_column(Text, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


# =============================================================================
# SETTINGS MODELS
# =============================================================================

class SettingDB(Base):
    """System settings"""
    __tablename__ = "settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    key: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    value_json: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    @property
    def value(self):
        return json.loads(self.value_json)

    @value.setter
    def value(self, val):
        self.value_json = json.dumps(val)
