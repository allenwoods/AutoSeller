"""Strategy API endpoints"""

import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from autoseller.db import get_db
from autoseller.db.models import StrategyDB
from autoseller.models.strategy import (
    Strategy,
    StrategyCreate,
    AutomationLevel,
    HealthStatus,
    DecisionNode,
    ABTestResult,
    ABTestVariant,
    TargetProfile,
    Condition,
    NodeType,
)

router = APIRouter(prefix="/strategies", tags=["strategies"])


def db_to_strategy(s: StrategyDB) -> Strategy:
    """Convert database model to Pydantic model"""
    ab_test = None
    if s.ab_test:
        ab_test = ABTestResult(
            variant_a=ABTestVariant(
                name=s.ab_test.variant_a_name,
                description=s.ab_test.variant_a_description,
                conversion_rate=s.ab_test.variant_a_conversion_rate,
                response_rate=s.ab_test.variant_a_response_rate,
                avg_call_duration=s.ab_test.variant_a_avg_call_duration,
                is_winner=s.ab_test.variant_a_is_winner,
            ),
            variant_b=ABTestVariant(
                name=s.ab_test.variant_b_name,
                description=s.ab_test.variant_b_description,
                conversion_rate=s.ab_test.variant_b_conversion_rate,
                response_rate=s.ab_test.variant_b_response_rate,
                avg_call_duration=s.ab_test.variant_b_avg_call_duration,
                is_winner=s.ab_test.variant_b_is_winner,
            ),
            confidence=s.ab_test.confidence,
            started_at=s.ab_test.started_at,
        )

    return Strategy(
        id=s.id,
        name=s.name,
        description=s.description,
        total_sell=s.total_sell,
        total_cost=s.total_cost,
        reach_out_count=s.reach_out_count,
        turn_rate=s.turn_rate,
        health=s.health,
        product_ids=[p.id for p in s.products],
        automation_level=AutomationLevel(s.automation_level) if s.automation_level else AutomationLevel.L3,
        voice_type=s.voice_type,
        tone=s.tone,
        persona_name=s.persona_name,
        is_active=s.is_active,
        decision_tree=[
            DecisionNode(
                id=dn.node_id,
                node_type=NodeType(dn.node_type) if dn.node_type else NodeType.SCRIPT,
                text=dn.text,
                vibe_tags=json.loads(dn.vibe_tags_json) if dn.vibe_tags_json else [],
                duration_hint=dn.duration_hint,
                conditions=[
                    Condition(**cond)
                    for cond in json.loads(dn.conditions_json)
                ] if dn.conditions_json else [],
            )
            for dn in s.decision_nodes
        ],
        ab_test=ab_test,
        target_profiles=[
            TargetProfile(name=tp.name, icon=tp.icon)
            for tp in s.target_profiles
        ],
        created_at=s.created_at,
        updated_at=s.updated_at,
    )


@router.get("", response_model=list[Strategy])
async def list_strategies(
    is_active: bool | None = None,
    automation_level: AutomationLevel | None = None,
    search: str | None = Query(None, min_length=1),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
) -> list[Strategy]:
    """
    List all strategies with optional filtering.

    - **is_active**: Filter by active status
    - **automation_level**: Filter by automation level (L2/L3/L4)
    - **search**: Search by name (case-insensitive)
    """
    query = select(StrategyDB).options(
        selectinload(StrategyDB.decision_nodes),
        selectinload(StrategyDB.ab_test),
        selectinload(StrategyDB.target_profiles),
        selectinload(StrategyDB.products),
    )

    # Filter by active status
    if is_active is not None:
        query = query.where(StrategyDB.is_active == is_active)

    # Filter by automation level
    if automation_level:
        query = query.where(StrategyDB.automation_level == automation_level.value)

    # Search by name
    if search:
        query = query.where(StrategyDB.name.ilike(f"%{search}%"))

    # Sort by health (highest first)
    query = query.order_by(StrategyDB.health.desc())

    # Pagination
    query = query.offset(offset).limit(limit)

    result = await db.execute(query)
    strategies = result.scalars().all()

    return [db_to_strategy(s) for s in strategies]


@router.get("/{strategy_id}", response_model=Strategy)
async def get_strategy(
    strategy_id: int,
    db: AsyncSession = Depends(get_db),
) -> Strategy:
    """Get a specific strategy by ID."""
    query = select(StrategyDB).where(StrategyDB.id == strategy_id).options(
        selectinload(StrategyDB.decision_nodes),
        selectinload(StrategyDB.ab_test),
        selectinload(StrategyDB.target_profiles),
        selectinload(StrategyDB.products),
    )
    result = await db.execute(query)
    strategy = result.scalar_one_or_none()

    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found")

    return db_to_strategy(strategy)


@router.post("", response_model=Strategy, status_code=201)
async def create_strategy(
    strategy: StrategyCreate,
    db: AsyncSession = Depends(get_db),
) -> Strategy:
    """Create a new strategy."""
    new_strategy = StrategyDB(
        name=strategy.name,
        description=strategy.description,
        automation_level=strategy.automation_level.value if strategy.automation_level else "L3",
        voice_type=strategy.voice_type,
        tone=strategy.tone,
        persona_name=strategy.persona_name,
        is_active=strategy.is_active if strategy.is_active is not None else True,
    )

    db.add(new_strategy)
    await db.flush()
    await db.refresh(new_strategy)

    return db_to_strategy(new_strategy)


@router.patch("/{strategy_id}/automation-level", response_model=Strategy)
async def update_automation_level(
    strategy_id: int,
    level: AutomationLevel,
    db: AsyncSession = Depends(get_db),
) -> Strategy:
    """Update a strategy's automation level."""
    query = select(StrategyDB).where(StrategyDB.id == strategy_id).options(
        selectinload(StrategyDB.decision_nodes),
        selectinload(StrategyDB.ab_test),
        selectinload(StrategyDB.target_profiles),
        selectinload(StrategyDB.products),
    )
    result = await db.execute(query)
    strategy = result.scalar_one_or_none()

    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found")

    strategy.automation_level = level.value
    await db.flush()
    await db.refresh(strategy)

    return db_to_strategy(strategy)


@router.get("/{strategy_id}/health-status")
async def get_health_status(
    strategy_id: int,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Get the health status of a strategy."""
    query = select(StrategyDB).where(StrategyDB.id == strategy_id)
    result = await db.execute(query)
    strategy = result.scalar_one_or_none()

    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found")

    # Calculate health status
    if strategy.health >= 70:
        status = HealthStatus.HEALTHY
        color = "green"
    elif strategy.health >= 50:
        status = HealthStatus.REVIEW
        color = "yellow"
    else:
        status = HealthStatus.NEEDS_OPTIMIZATION
        color = "red"

    return {
        "strategy_id": strategy_id,
        "health": strategy.health,
        "status": status,
        "color": color,
    }
