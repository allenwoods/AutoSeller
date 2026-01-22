"""Conversation API endpoints"""

import random
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from autoseller.db import get_db
from autoseller.db.models import (
    ConversationDB,
    ConversationMessageDB,
    ConversationChecklistDB,
    CustomerDB,
    StrategyDB,
    ProductDB,
)
from autoseller.models.conversation import (
    Conversation,
    ConversationCreate,
    ConversationStage,
    CallPhase,
    Message,
    MessageRole,
    CueRequest,
    CueResponse,
    ChecklistItem,
    ScoreCard,
    CriticalMoment,
    AISuggestion,
)
from autoseller.data import get_objection_cues, get_keywords, get_default_checklist

router = APIRouter(prefix="/conversations", tags=["conversations"])


def db_to_conversation(c: ConversationDB) -> Conversation:
    """Convert database model to Pydantic model"""
    return Conversation(
        id=c.id,
        customer_id=c.customer_id,
        strategy_id=c.strategy_id,
        product_ids=[p.id for p in c.products],
        stage=ConversationStage(c.stage) if c.stage else ConversationStage.PREPARATION,
        current_phase=CallPhase(c.current_phase) if c.current_phase else CallPhase.OPENING,
        messages=[
            Message(
                id=m.id,
                role=MessageRole(m.role),
                content=m.content,
                emotion_detected=m.emotion_detected,
                is_highlighted=m.is_highlighted,
                timestamp=m.timestamp,
            )
            for m in c.messages
        ],
        checklist=[
            ChecklistItem(
                id=cl.id,
                text=cl.text,
                is_completed=cl.is_completed,
            )
            for cl in c.checklist
        ],
        score_cards=[
            ScoreCard(
                id=sc.id,
                category=sc.category,
                score=sc.score,
                label=sc.label,
                icon=sc.icon,
                color=sc.color,
            )
            for sc in c.score_cards
        ],
        critical_moments=[
            CriticalMoment(
                id=cm.id,
                timestamp=cm.timestamp,
                event_type=cm.event_type,
                quote=cm.quote,
                description=cm.description,
                severity=cm.severity,
            )
            for cm in c.critical_moments
        ],
        ai_suggestions=[
            AISuggestion(
                id=ais.id,
                title=ais.title,
                description=ais.description,
                icon=ais.icon,
                action_type=ais.action_type,
            )
            for ais in c.ai_suggestions
        ],
        duration_seconds=c.duration_seconds,
        started_at=c.started_at,
        ended_at=c.ended_at,
        created_at=c.created_at,
    )


@router.get("/", response_model=list[Conversation])
async def list_conversations(
    customer_id: int | None = None,
    stage: ConversationStage | None = None,
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
) -> list[Conversation]:
    """List conversations with optional filtering."""
    query = select(ConversationDB).options(
        selectinload(ConversationDB.messages),
        selectinload(ConversationDB.checklist),
        selectinload(ConversationDB.score_cards),
        selectinload(ConversationDB.critical_moments),
        selectinload(ConversationDB.ai_suggestions),
        selectinload(ConversationDB.products),
    )

    if customer_id:
        query = query.where(ConversationDB.customer_id == customer_id)

    if stage:
        query = query.where(ConversationDB.stage == stage.value)

    # Sort by created_at (newest first)
    query = query.order_by(ConversationDB.created_at.desc())

    # Pagination
    query = query.offset(offset).limit(limit)

    result = await db.execute(query)
    conversations = result.scalars().all()

    return [db_to_conversation(c) for c in conversations]


@router.get("/{conversation_id}", response_model=Conversation)
async def get_conversation(
    conversation_id: int,
    db: AsyncSession = Depends(get_db),
) -> Conversation:
    """Get a specific conversation by ID."""
    query = select(ConversationDB).where(ConversationDB.id == conversation_id).options(
        selectinload(ConversationDB.messages),
        selectinload(ConversationDB.checklist),
        selectinload(ConversationDB.score_cards),
        selectinload(ConversationDB.critical_moments),
        selectinload(ConversationDB.ai_suggestions),
        selectinload(ConversationDB.products),
    )
    result = await db.execute(query)
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    return db_to_conversation(conversation)


@router.post("/", response_model=Conversation, status_code=201)
async def create_conversation(
    data: ConversationCreate,
    db: AsyncSession = Depends(get_db),
) -> Conversation:
    """
    Create a new conversation (start call preparation).
    """
    # Validate customer exists
    customer_result = await db.execute(
        select(CustomerDB).where(CustomerDB.id == data.customer_id)
    )
    if not customer_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Customer not found")

    # Validate strategy if provided
    if data.strategy_id:
        strategy_result = await db.execute(
            select(StrategyDB).where(StrategyDB.id == data.strategy_id)
        )
        if not strategy_result.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Strategy not found")

    # Validate and fetch products
    products = []
    for product_id in data.product_ids:
        product_result = await db.execute(
            select(ProductDB).where(ProductDB.id == product_id)
        )
        product = product_result.scalar_one_or_none()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
        products.append(product)

    # Create new conversation
    new_conversation = ConversationDB(
        customer_id=data.customer_id,
        strategy_id=data.strategy_id,
        stage=ConversationStage.PREPARATION.value,
        current_phase=CallPhase.OPENING.value,
    )

    # Add products
    new_conversation.products = products

    # Generate default checklist from data file
    checklist_data = get_default_checklist()
    default_checklist = [
        ConversationChecklistDB(text=item["text"], is_completed=item["is_completed"])
        for item in checklist_data
    ]
    new_conversation.checklist = default_checklist

    db.add(new_conversation)
    await db.flush()
    await db.refresh(new_conversation)

    # Reload with all relationships
    query = select(ConversationDB).where(ConversationDB.id == new_conversation.id).options(
        selectinload(ConversationDB.messages),
        selectinload(ConversationDB.checklist),
        selectinload(ConversationDB.score_cards),
        selectinload(ConversationDB.critical_moments),
        selectinload(ConversationDB.ai_suggestions),
        selectinload(ConversationDB.products),
    )
    result = await db.execute(query)
    new_conversation = result.scalar_one()

    return db_to_conversation(new_conversation)


@router.post("/{conversation_id}/start", response_model=Conversation)
async def start_call(
    conversation_id: int,
    db: AsyncSession = Depends(get_db),
) -> Conversation:
    """Transition from preparation to ongoing call."""
    query = select(ConversationDB).where(ConversationDB.id == conversation_id).options(
        selectinload(ConversationDB.messages),
        selectinload(ConversationDB.checklist),
        selectinload(ConversationDB.score_cards),
        selectinload(ConversationDB.critical_moments),
        selectinload(ConversationDB.ai_suggestions),
        selectinload(ConversationDB.products),
    )
    result = await db.execute(query)
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if conversation.stage != ConversationStage.PREPARATION.value:
        raise HTTPException(status_code=400, detail="Call already started or completed")

    conversation.stage = ConversationStage.ONGOING.value
    conversation.current_phase = CallPhase.OPENING.value
    conversation.started_at = datetime.now()

    await db.flush()
    await db.refresh(conversation)

    return db_to_conversation(conversation)


@router.post("/{conversation_id}/end", response_model=Conversation)
async def end_call(
    conversation_id: int,
    db: AsyncSession = Depends(get_db),
) -> Conversation:
    """End the call and transition to analyze stage."""
    query = select(ConversationDB).where(ConversationDB.id == conversation_id).options(
        selectinload(ConversationDB.messages),
        selectinload(ConversationDB.checklist),
        selectinload(ConversationDB.score_cards),
        selectinload(ConversationDB.critical_moments),
        selectinload(ConversationDB.ai_suggestions),
        selectinload(ConversationDB.products),
    )
    result = await db.execute(query)
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if conversation.stage != ConversationStage.ONGOING.value:
        raise HTTPException(status_code=400, detail="Call not in progress")

    conversation.stage = ConversationStage.ANALYZE.value
    conversation.ended_at = datetime.now()

    # Calculate duration
    if conversation.started_at:
        duration = (conversation.ended_at - conversation.started_at).total_seconds()
        conversation.duration_seconds = int(duration)

    await db.flush()
    await db.refresh(conversation)

    return db_to_conversation(conversation)


@router.post("/{conversation_id}/messages", response_model=Message)
async def add_message(
    conversation_id: int,
    role: MessageRole,
    content: str,
    db: AsyncSession = Depends(get_db),
) -> Message:
    """Add a message to the conversation."""
    query = select(ConversationDB).where(ConversationDB.id == conversation_id)
    result = await db.execute(query)
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    message = ConversationMessageDB(
        conversation_id=conversation_id,
        role=role.value,
        content=content,
        timestamp=datetime.now(),
    )

    db.add(message)
    await db.flush()
    await db.refresh(message)

    return Message(
        id=message.id,
        role=MessageRole(message.role),
        content=message.content,
        emotion_detected=message.emotion_detected,
        is_highlighted=message.is_highlighted,
        timestamp=message.timestamp,
    )


@router.post("/{conversation_id}/cue", response_model=CueResponse)
async def get_sub1s_cue(
    conversation_id: int,
    request: CueRequest,
    db: AsyncSession = Depends(get_db),
) -> CueResponse:
    """
    Get a Sub-1s Cue suggestion based on customer message.
    This simulates AI-powered real-time script recommendations.
    """
    query = select(ConversationDB).where(ConversationDB.id == conversation_id)
    result = await db.execute(query)
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    message_lower = request.customer_message.lower()

    # Load keywords and cues from data files
    keywords = get_keywords()
    objection_cues = get_objection_cues()

    # Determine cue type based on keywords
    if any(kw in message_lower for kw in keywords["objection"]):
        cue_data = objection_cues[0]  # Objection
    elif any(kw in message_lower for kw in keywords["price"]):
        cue_data = objection_cues[1]  # Price
    elif any(kw in message_lower for kw in keywords["time"]):
        cue_data = objection_cues[2]  # Time
    else:
        # Default to general objection handling
        cue_data = objection_cues[0]

    response = random.choice(cue_data["responses"])

    return CueResponse(
        cue_type=cue_data["cue_type"],
        trigger_reason=cue_data["trigger_reason"],
        suggested_response=response,
        confidence=random.uniform(75, 95),
        auto_play_seconds=3,
    )


@router.patch("/{conversation_id}/checklist/{item_id}")
async def toggle_checklist_item(
    conversation_id: int,
    item_id: int,
    is_completed: bool,
    db: AsyncSession = Depends(get_db),
) -> ChecklistItem:
    """Toggle a checklist item's completion status."""
    query = select(ConversationChecklistDB).where(
        ConversationChecklistDB.conversation_id == conversation_id,
        ConversationChecklistDB.id == item_id,
    )
    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(status_code=404, detail="Checklist item not found")

    item.is_completed = is_completed
    await db.flush()
    await db.refresh(item)

    return ChecklistItem(
        id=item.id,
        text=item.text,
        is_completed=item.is_completed,
    )


@router.patch("/{conversation_id}/phase")
async def update_phase(
    conversation_id: int,
    phase: CallPhase,
    db: AsyncSession = Depends(get_db),
) -> Conversation:
    """Update the current call phase."""
    query = select(ConversationDB).where(ConversationDB.id == conversation_id).options(
        selectinload(ConversationDB.messages),
        selectinload(ConversationDB.checklist),
        selectinload(ConversationDB.score_cards),
        selectinload(ConversationDB.critical_moments),
        selectinload(ConversationDB.ai_suggestions),
        selectinload(ConversationDB.products),
    )
    result = await db.execute(query)
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conversation.current_phase = phase.value
    await db.flush()
    await db.refresh(conversation)

    return db_to_conversation(conversation)
