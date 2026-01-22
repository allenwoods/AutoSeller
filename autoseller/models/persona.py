"""Persona Pydantic models"""

from pydantic import BaseModel


class Persona(BaseModel):
    """Persona model for API responses"""
    id: str
    icon: str
    name: str
    description: str
    preview: str
    is_active: bool = True

    class Config:
        from_attributes = True
