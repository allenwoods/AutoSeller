"""Configuration and demo data API endpoints"""

from fastapi import APIRouter
from pydantic import BaseModel

from autoseller.data import (
    get_automation_levels,
    get_simulated_responses,
    get_demo_messages,
    get_menu_items,
)

router = APIRouter(prefix="/config", tags=["config"])


class AutomationLevelConfig(BaseModel):
    """Automation level configuration"""
    level: str  # L2, L3, L4
    name: str
    description: str


class DemoMessage(BaseModel):
    """Demo message for simulation mode"""
    role: str  # agent, customer
    content: str
    emotion: str | None = None


class MenuItem(BaseModel):
    """Menu item configuration"""
    icon: str
    label: str
    path: str
    description: str


@router.get("/automation-levels", response_model=list[AutomationLevelConfig])
async def api_get_automation_levels() -> list[AutomationLevelConfig]:
    """Get automation level configurations."""
    data = get_automation_levels()
    return [AutomationLevelConfig(**item) for item in data]


@router.get("/simulated-responses", response_model=list[str])
async def api_get_simulated_responses() -> list[str]:
    """Get simulated customer responses for demo mode."""
    return get_simulated_responses()


@router.get("/demo-messages", response_model=list[DemoMessage])
async def api_get_demo_messages() -> list[DemoMessage]:
    """Get initial demo conversation messages."""
    data = get_demo_messages()
    return [DemoMessage(**item) for item in data]


@router.get("/menu-items", response_model=list[MenuItem])
async def api_get_menu_items() -> list[MenuItem]:
    """Get menu items for the More page."""
    data = get_menu_items()
    return [MenuItem(**item) for item in data]
