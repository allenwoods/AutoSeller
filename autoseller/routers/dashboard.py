"""Dashboard and briefing API endpoints"""

import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from autoseller.db import get_db
from autoseller.db.models import CustomerDB, ProductDB, StrategyDB, SettingDB, ConversationDB

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/briefing")
async def get_daily_briefing(db: AsyncSession = Depends(get_db)) -> dict:
    """
    Get the daily briefing for the homepage.
    Contains AI-generated insights and recommendations.
    """
    # Count customers by temperature
    hot_result = await db.execute(
        select(func.count()).select_from(CustomerDB).where(CustomerDB.temperature == "hot")
    )
    hot_leads = hot_result.scalar() or 0

    warm_result = await db.execute(
        select(func.count()).select_from(CustomerDB).where(CustomerDB.temperature == "warm")
    )
    warm_leads = warm_result.scalar() or 0

    total_result = await db.execute(select(func.count()).select_from(CustomerDB))
    total_customers = total_result.scalar() or 0

    # Get daily briefing from settings
    setting_result = await db.execute(
        select(SettingDB).where(SettingDB.key == "daily_briefing")
    )
    setting = setting_result.scalar_one_or_none()

    briefing_data = {}
    if setting:
        briefing_data = json.loads(setting.value_json)

    return {
        **briefing_data,
        "hot_leads_count": hot_leads,
        "warm_leads_count": warm_leads,
        "total_customers": total_customers,
    }


@router.get("/stats")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)) -> dict:
    """
    Get dashboard statistics for the homepage.
    """
    # Get stats from settings
    setting_result = await db.execute(
        select(SettingDB).where(SettingDB.key == "dashboard_stats")
    )
    setting = setting_result.scalar_one_or_none()

    stats_data = {}
    if setting:
        stats_data = json.loads(setting.value_json)

    # Get real counts
    products_result = await db.execute(select(func.count()).select_from(ProductDB))
    total_products = products_result.scalar() or 0

    strategies_result = await db.execute(
        select(func.count()).select_from(StrategyDB).where(StrategyDB.is_active == True)
    )
    active_strategies = strategies_result.scalar() or 0

    return {
        **stats_data,
        "total_products": total_products,
        "active_strategies": active_strategies,
    }


@router.get("/actions")
async def get_smart_actions(db: AsyncSession = Depends(get_db)) -> list[dict]:
    """
    Get AI-recommended smart actions for the homepage.
    """
    actions = []

    # Find hot leads to follow up with
    hot_result = await db.execute(
        select(CustomerDB)
        .where(CustomerDB.temperature == "hot")
        .order_by(CustomerDB.close_probability.desc())
        .limit(1)
    )
    top_hot = hot_result.scalar_one_or_none()

    if top_hot:
        actions.append({
            "id": 1,
            "icon": "phone",
            "title": f"Follow up with {top_hot.name.split()[0]}",
            "subtitle": "High intent",
            "type": "call",
            "customer_id": top_hot.id,
        })

    # Find warm leads needing quotes
    warm_result = await db.execute(
        select(CustomerDB)
        .where(CustomerDB.temperature == "warm")
        .limit(1)
    )
    warm_customer = warm_result.scalar_one_or_none()

    if warm_customer:
        actions.append({
            "id": 2,
            "icon": "mail",
            "title": "Send quote",
            "subtitle": f"to {warm_customer.name.split()[0]}",
            "type": "email",
            "customer_id": warm_customer.id,
        })

    # Add review action - count yesterday's calls
    yesterday = datetime.now().date() - timedelta(days=1)
    yesterday_start = datetime.combine(yesterday, datetime.min.time())
    yesterday_end = datetime.combine(yesterday, datetime.max.time())

    yesterday_calls_result = await db.execute(
        select(func.count()).select_from(ConversationDB).where(
            and_(
                ConversationDB.started_at >= yesterday_start,
                ConversationDB.started_at <= yesterday_end,
                ConversationDB.stage.in_(["ongoing", "analyze"])
            )
        )
    )
    yesterday_calls = yesterday_calls_result.scalar() or 0

    actions.append({
        "id": 3,
        "icon": "replay",
        "title": "Review yesterday",
        "subtitle": f"{yesterday_calls} calls" if yesterday_calls > 0 else "No calls",
        "type": "review",
    })

    # Add data action - calculate this week's metrics
    week_start = datetime.now().date() - timedelta(days=datetime.now().weekday())
    week_start_dt = datetime.combine(week_start, datetime.min.time())

    # Count this week's calls
    this_week_calls_result = await db.execute(
        select(func.count()).select_from(ConversationDB).where(
            and_(
                ConversationDB.started_at >= week_start_dt,
                ConversationDB.stage.in_(["ongoing", "analyze"])
            )
        )
    )
    this_week_calls = this_week_calls_result.scalar() or 0

    # Count last week's calls for comparison
    last_week_start = week_start - timedelta(days=7)
    last_week_end = week_start - timedelta(days=1)
    last_week_start_dt = datetime.combine(last_week_start, datetime.min.time())
    last_week_end_dt = datetime.combine(last_week_end, datetime.max.time())

    last_week_calls_result = await db.execute(
        select(func.count()).select_from(ConversationDB).where(
            and_(
                ConversationDB.started_at >= last_week_start_dt,
                ConversationDB.started_at <= last_week_end_dt,
                ConversationDB.stage.in_(["ongoing", "analyze"])
            )
        )
    )
    last_week_calls = last_week_calls_result.scalar() or 0

    # Calculate change percentage
    if last_week_calls > 0:
        change_pct = ((this_week_calls - last_week_calls) / last_week_calls) * 100
        change_str = f"↑ {change_pct:.0f}%" if change_pct >= 0 else f"↓ {abs(change_pct):.0f}%"
    else:
        change_str = f"{this_week_calls} calls"

    actions.append({
        "id": 4,
        "icon": "bar_chart",
        "title": "This week's data",
        "subtitle": change_str,
        "type": "analytics",
    })

    return actions


@router.get("/today-followups")
async def get_today_followups(db: AsyncSession = Depends(get_db)) -> list[dict]:
    """
    Get list of customers requiring follow-up today.
    """
    # Get all warm and hot leads
    result = await db.execute(
        select(CustomerDB)
        .where(CustomerDB.temperature.in_(["hot", "warm"]))
        .options(selectinload(CustomerDB.history))
        .order_by(
            CustomerDB.temperature.desc(),
            CustomerDB.deal_value.desc()
        )
    )
    customers = result.scalars().all()

    followups = []
    for customer in customers:
        last_contact = None
        if customer.history:
            last_contact = max(h.date for h in customer.history).isoformat()

        followups.append({
            "customer_id": customer.id,
            "name": customer.name,
            "temperature": customer.temperature,
            "emotion": customer.emotion,
            "last_contact": last_contact,
            "deal_value": customer.deal_value,
        })

    return followups
