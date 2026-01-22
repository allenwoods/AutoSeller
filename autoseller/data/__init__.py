"""Data module - provides data loading from external JSON files"""

from .loader import (
    get_automation_levels,
    get_simulated_responses,
    get_demo_messages,
    get_menu_items,
    get_objection_cues,
    get_keywords,
    get_default_checklist,
)

__all__ = [
    "get_automation_levels",
    "get_simulated_responses",
    "get_demo_messages",
    "get_menu_items",
    "get_objection_cues",
    "get_keywords",
    "get_default_checklist",
]
