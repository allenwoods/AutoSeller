"""Data loader module for loading configuration from JSON files"""

import json
from pathlib import Path
from functools import lru_cache
from typing import Any


DATA_DIR = Path(__file__).parent


@lru_cache(maxsize=1)
def load_config_data() -> dict[str, Any]:
    """Load configuration data from config.json"""
    config_path = DATA_DIR / "config.json"
    with open(config_path, "r", encoding="utf-8") as f:
        return json.load(f)


@lru_cache(maxsize=1)
def load_conversation_cues_data() -> dict[str, Any]:
    """Load conversation cues data from conversation_cues.json"""
    cues_path = DATA_DIR / "conversation_cues.json"
    with open(cues_path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_automation_levels() -> list[dict[str, str]]:
    """Get automation levels configuration"""
    return load_config_data()["automation_levels"]


def get_simulated_responses() -> list[str]:
    """Get simulated customer responses for demo mode"""
    return load_config_data()["simulated_customer_responses"]


def get_demo_messages() -> list[dict[str, Any]]:
    """Get initial demo conversation messages"""
    return load_config_data()["demo_messages"]


def get_menu_items() -> list[dict[str, str]]:
    """Get menu items for the More page"""
    return load_config_data()["menu_items"]


def get_objection_cues() -> list[dict[str, Any]]:
    """Get objection cues with responses"""
    return load_conversation_cues_data()["objection_cues"]


def get_keywords() -> dict[str, list[str]]:
    """Get keyword lists for cue detection"""
    return load_conversation_cues_data()["keywords"]


def get_default_checklist() -> list[dict[str, Any]]:
    """Get default checklist items for new conversations"""
    return load_conversation_cues_data()["default_checklist"]
