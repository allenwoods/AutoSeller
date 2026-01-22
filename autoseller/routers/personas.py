"""Personas API router"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from autoseller.db import get_db
from autoseller.db.models import PersonaDB
from autoseller.models.persona import Persona

router = APIRouter(prefix="/personas", tags=["personas"])


@router.get("", response_model=list[Persona])
async def get_personas(
    is_active: bool | None = None,
    db: AsyncSession = Depends(get_db),
):
    """Get all personas"""
    query = select(PersonaDB)
    if is_active is not None:
        query = query.where(PersonaDB.is_active == is_active)

    result = await db.execute(query)
    personas = result.scalars().all()

    return [
        Persona(
            id=p.id,
            icon=p.icon,
            name=p.name,
            description=p.description,
            preview=p.preview,
            is_active=p.is_active,
        )
        for p in personas
    ]


@router.get("/{persona_id}", response_model=Persona)
async def get_persona(persona_id: str, db: AsyncSession = Depends(get_db)):
    """Get a specific persona"""
    result = await db.execute(select(PersonaDB).where(PersonaDB.id == persona_id))
    persona = result.scalar_one_or_none()

    if not persona:
        raise HTTPException(status_code=404, detail="Persona not found")

    return Persona(
        id=persona.id,
        icon=persona.icon,
        name=persona.name,
        description=persona.description,
        preview=persona.preview,
        is_active=persona.is_active,
    )
