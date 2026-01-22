"""Customer API endpoints"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from autoseller.db import get_db
from autoseller.db.models import (
    CustomerDB,
    CustomerPreferenceDB,
    CustomerSensitivePointDB,
    CustomerHistoryDB,
)
from autoseller.models.customer import (
    Customer,
    CustomerCreate,
    CustomerUpdate,
    Temperature,
    HistoryEvent,
)

router = APIRouter(prefix="/customers", tags=["customers"])


def db_to_customer(c: CustomerDB) -> Customer:
    """Convert database model to Pydantic model"""
    return Customer(
        id=c.id,
        name=c.name,
        age=c.age,
        gender=c.gender,
        occupation=c.occupation,
        company=c.company,
        temperature=Temperature(c.temperature) if c.temperature else Temperature.WARM,
        emotion=c.emotion,
        preferences=[p.preference for p in c.preferences],
        vibe_summary=c.vibe_summary,
        sensitive_points=[sp.point for sp in c.sensitive_points],
        product_ids=[p.id for p in c.products],
        avatar_url=c.avatar_url,
        deal_value=c.deal_value,
        close_probability=c.close_probability,
        history=[
            HistoryEvent(
                id=h.id,
                date=h.date,
                event_type=h.event_type,
                description=h.description,
                outcome=h.outcome,
                notes=h.notes,
            )
            for h in c.history
        ],
        created_at=c.created_at,
        updated_at=c.updated_at,
    )


@router.get("", response_model=list[Customer])
async def list_customers(
    temperature: Temperature | None = None,
    search: str | None = Query(None, min_length=1),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
) -> list[Customer]:
    """
    List all customers with optional filtering.

    - **temperature**: Filter by customer temperature (hot/warm/cold)
    - **search**: Search by name (case-insensitive)
    - **limit**: Max results (default 50)
    - **offset**: Pagination offset
    """
    query = select(CustomerDB).options(
        selectinload(CustomerDB.preferences),
        selectinload(CustomerDB.sensitive_points),
        selectinload(CustomerDB.history),
        selectinload(CustomerDB.products),
    )

    # Filter by temperature
    if temperature:
        query = query.where(CustomerDB.temperature == temperature.value)

    # Search by name
    if search:
        query = query.where(CustomerDB.name.ilike(f"%{search}%"))

    # Order by temperature priority and close probability
    query = query.order_by(
        # Custom order: hot=1, warm=2, cold=3
        CustomerDB.temperature.desc(),
        CustomerDB.close_probability.desc(),
    )

    # Pagination
    query = query.offset(offset).limit(limit)

    result = await db.execute(query)
    customers = result.scalars().all()

    return [db_to_customer(c) for c in customers]


@router.get("/{customer_id}", response_model=Customer)
async def get_customer(
    customer_id: int,
    db: AsyncSession = Depends(get_db),
) -> Customer:
    """Get a specific customer by ID."""
    query = select(CustomerDB).where(CustomerDB.id == customer_id).options(
        selectinload(CustomerDB.preferences),
        selectinload(CustomerDB.sensitive_points),
        selectinload(CustomerDB.history),
        selectinload(CustomerDB.products),
    )
    result = await db.execute(query)
    customer = result.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    return db_to_customer(customer)


@router.post("", response_model=Customer, status_code=201)
async def create_customer(
    customer: CustomerCreate,
    db: AsyncSession = Depends(get_db),
) -> Customer:
    """Create a new customer."""
    new_customer = CustomerDB(
        name=customer.name,
        age=customer.age,
        gender=customer.gender.value if customer.gender else None,
        occupation=customer.occupation,
        company=customer.company,
        temperature=customer.temperature.value if customer.temperature else "warm",
        emotion=customer.emotion.value if customer.emotion else "neutral",
        vibe_summary=customer.vibe_summary,
        avatar_url=customer.avatar_url,
        deal_value=customer.deal_value or 0,
        close_probability=customer.close_probability or 0,
    )

    # Add preferences
    for pref in customer.preferences or []:
        new_customer.preferences.append(CustomerPreferenceDB(preference=pref))

    # Add sensitive points
    for point in customer.sensitive_points or []:
        new_customer.sensitive_points.append(CustomerSensitivePointDB(point=point))

    db.add(new_customer)
    await db.flush()
    await db.refresh(new_customer)

    return db_to_customer(new_customer)


@router.patch("/{customer_id}", response_model=Customer)
async def update_customer(
    customer_id: int,
    updates: CustomerUpdate,
    db: AsyncSession = Depends(get_db),
) -> Customer:
    """Update a customer's information."""
    query = select(CustomerDB).where(CustomerDB.id == customer_id).options(
        selectinload(CustomerDB.preferences),
        selectinload(CustomerDB.sensitive_points),
        selectinload(CustomerDB.history),
        selectinload(CustomerDB.products),
    )
    result = await db.execute(query)
    customer = result.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    update_data = updates.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field == "temperature" and value:
            customer.temperature = value.value
        elif field == "emotion" and value:
            customer.emotion = value.value
        elif field == "gender" and value:
            customer.gender = value.value
        elif field not in ["preferences", "sensitive_points", "product_ids"]:
            setattr(customer, field, value)

    await db.flush()
    await db.refresh(customer)

    return db_to_customer(customer)


@router.delete("/{customer_id}", status_code=204)
async def delete_customer(
    customer_id: int,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete a customer."""
    query = select(CustomerDB).where(CustomerDB.id == customer_id)
    result = await db.execute(query)
    customer = result.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    await db.delete(customer)


@router.get("/{customer_id}/history", response_model=list[HistoryEvent])
async def get_customer_history(
    customer_id: int,
    db: AsyncSession = Depends(get_db),
) -> list[HistoryEvent]:
    """Get a customer's interaction history."""
    query = select(CustomerDB).where(CustomerDB.id == customer_id).options(
        selectinload(CustomerDB.history),
    )
    result = await db.execute(query)
    customer = result.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    return [
        HistoryEvent(
            id=h.id,
            date=h.date,
            event_type=h.event_type,
            description=h.description,
            outcome=h.outcome,
            notes=h.notes,
        )
        for h in customer.history
    ]


@router.post("/{customer_id}/history", response_model=HistoryEvent, status_code=201)
async def add_history_event(
    customer_id: int,
    event: HistoryEvent,
    db: AsyncSession = Depends(get_db),
) -> HistoryEvent:
    """Add a new history event for a customer."""
    query = select(CustomerDB).where(CustomerDB.id == customer_id)
    result = await db.execute(query)
    customer = result.scalar_one_or_none()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    new_event = CustomerHistoryDB(
        customer_id=customer_id,
        date=event.date,
        event_type=event.event_type,
        description=event.description,
        outcome=event.outcome,
        notes=event.notes,
    )
    db.add(new_event)
    await db.flush()
    await db.refresh(new_event)

    return HistoryEvent(
        id=new_event.id,
        date=new_event.date,
        event_type=new_event.event_type,
        description=new_event.description,
        outcome=new_event.outcome,
        notes=new_event.notes,
    )
