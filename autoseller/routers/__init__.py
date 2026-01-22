"""API Routers for AutoSeller"""

from .customers import router as customers_router
from .products import router as products_router
from .strategies import router as strategies_router
from .conversations import router as conversations_router
from .dashboard import router as dashboard_router
from .personas import router as personas_router
from .config import router as config_router
from .agent import router as agent_router

__all__ = [
    "customers_router",
    "products_router",
    "strategies_router",
    "conversations_router",
    "dashboard_router",
    "personas_router",
    "config_router",
    "agent_router",
]
