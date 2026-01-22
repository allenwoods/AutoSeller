"""Product API endpoints"""

import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from autoseller.db import get_db
from autoseller.db.models import ProductDB
from autoseller.models.product import (
    Product,
    ProductCreate,
    RAGTrigger,
    VibeScript,
    Competitor,
    Trend,
    Status,
    Frequency,
)

router = APIRouter(prefix="/products", tags=["products"])


def db_to_product(p: ProductDB) -> Product:
    """Convert database model to Pydantic model"""
    return Product(
        id=p.id,
        name=p.name,
        description=p.description,
        price=p.price,
        original_price=p.original_price,
        revenue=p.revenue,
        reach_out_count=p.reach_out_count,
        turn_rate=p.turn_rate,
        trend=Trend(p.trend) if p.trend else Trend.STABLE,
        status=Status(p.status) if p.status else Status.GOOD,
        pain_points=[pp.pain_point for pp in p.pain_points],
        category=p.category,
        stock=p.stock,
        image_url=p.image_url,
        vibe_scripts=[
            VibeScript(
                vibe_type=vs.vibe_type,
                script=vs.script,
                energy_level=vs.energy_level,
            )
            for vs in p.vibe_scripts
        ],
        rag_triggers=[
            RAGTrigger(
                id=rt.id,
                keywords=json.loads(rt.keywords_json),
                frequency=Frequency(rt.frequency) if rt.frequency else Frequency.MEDIUM,
                response=rt.response,
            )
            for rt in p.rag_triggers
        ],
        competitors=[
            Competitor(
                name=c.name,
                price=c.price,
                strengths=json.loads(c.strengths_json) if c.strengths_json else [],
                weaknesses=json.loads(c.weaknesses_json) if c.weaknesses_json else [],
            )
            for c in p.competitors
        ],
        created_at=p.created_at,
        updated_at=p.updated_at,
    )


@router.get("", response_model=list[Product])
async def list_products(
    category: str | None = None,
    search: str | None = Query(None, min_length=1),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
) -> list[Product]:
    """
    List all products with optional filtering.

    - **category**: Filter by category
    - **search**: Search by name (case-insensitive)
    - **limit**: Max results (default 50)
    - **offset**: Pagination offset
    """
    query = select(ProductDB).options(
        selectinload(ProductDB.pain_points),
        selectinload(ProductDB.vibe_scripts),
        selectinload(ProductDB.rag_triggers),
        selectinload(ProductDB.competitors),
    )

    # Filter by category
    if category:
        query = query.where(ProductDB.category == category)

    # Search by name
    if search:
        query = query.where(ProductDB.name.ilike(f"%{search}%"))

    # Sort by revenue (highest first)
    query = query.order_by(ProductDB.revenue.desc())

    # Pagination
    query = query.offset(offset).limit(limit)

    result = await db.execute(query)
    products = result.scalars().all()

    return [db_to_product(p) for p in products]


@router.get("/{product_id}", response_model=Product)
async def get_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
) -> Product:
    """Get a specific product by ID."""
    query = select(ProductDB).where(ProductDB.id == product_id).options(
        selectinload(ProductDB.pain_points),
        selectinload(ProductDB.vibe_scripts),
        selectinload(ProductDB.rag_triggers),
        selectinload(ProductDB.competitors),
    )
    result = await db.execute(query)
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return db_to_product(product)


@router.post("", response_model=Product, status_code=201)
async def create_product(
    product: ProductCreate,
    db: AsyncSession = Depends(get_db),
) -> Product:
    """Create a new product."""
    new_product = ProductDB(
        name=product.name,
        description=product.description,
        price=product.price,
        original_price=product.original_price,
        revenue=product.revenue or 0,
        reach_out_count=product.reach_out_count or 0,
        turn_rate=product.turn_rate or 0,
        trend=product.trend.value if product.trend else "stable",
        status=product.status.value if product.status else "good",
        category=product.category,
        stock=product.stock,
        image_url=product.image_url,
    )

    db.add(new_product)
    await db.flush()
    await db.refresh(new_product)

    return db_to_product(new_product)


@router.get("/{product_id}/rag-triggers", response_model=list[RAGTrigger])
async def get_rag_triggers(
    product_id: int,
    db: AsyncSession = Depends(get_db),
) -> list[RAGTrigger]:
    """Get RAG triggers for a product (for Sub-1s Cues)."""
    query = select(ProductDB).where(ProductDB.id == product_id).options(
        selectinload(ProductDB.rag_triggers),
    )
    result = await db.execute(query)
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return [
        RAGTrigger(
            id=rt.id,
            keywords=json.loads(rt.keywords_json),
            frequency=Frequency(rt.frequency) if rt.frequency else Frequency.MEDIUM,
            response=rt.response,
        )
        for rt in product.rag_triggers
    ]


@router.post("/match-trigger")
async def match_trigger(
    product_id: int,
    customer_message: str = Query(..., min_length=1),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """
    Match a customer message against product RAG triggers.
    Returns the best matching trigger response if found.
    """
    query = select(ProductDB).where(ProductDB.id == product_id).options(
        selectinload(ProductDB.rag_triggers),
    )
    result = await db.execute(query)
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    message_lower = customer_message.lower()

    # Find matching triggers
    for trigger in product.rag_triggers:
        keywords = json.loads(trigger.keywords_json)
        for keyword in keywords:
            if keyword.lower() in message_lower:
                return {
                    "matched": True,
                    "trigger_id": trigger.id,
                    "keywords_matched": [keyword],
                    "response": trigger.response,
                    "frequency": trigger.frequency,
                }

    return {"matched": False, "message": "No matching trigger found"}
