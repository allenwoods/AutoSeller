# LLM Agent Integration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the rule-based agent with a real LLM (Claude) using the Anthropic Python SDK for intelligent sales response generation.

**Architecture:** The existing `/agent/chat` endpoint will be enhanced to call Claude API instead of using keyword-based templates. Customer, product, and strategy context will be formatted into a system prompt. The response will be parsed to maintain the existing `AgentChatResponse` schema.

**Tech Stack:** Anthropic Python SDK (`anthropic`), AsyncAnthropic client, FastAPI async endpoints

---

## Task 1: Add Anthropic SDK Dependency

**Files:**
- Modify: `pyproject.toml:7-15`

**Step 1: Add anthropic dependency**

Edit `pyproject.toml` to add the anthropic SDK:

```toml
dependencies = [
    "fastapi>=0.104.0",
    "uvicorn[standard]>=0.24.0",
    "pydantic>=2.5.0",
    "pydantic-settings>=2.1.0",
    "sqlalchemy>=2.0.0",
    "aiosqlite>=0.19.0",
    "greenlet>=3.0.0",
    "anthropic>=0.40.0",
]
```

**Step 2: Install dependencies**

Run: `cd /Users/allenwoods/Sync/2-engineering/AutoSeller && uv sync`
Expected: Dependencies installed successfully

**Step 3: Commit**

```bash
git add pyproject.toml uv.lock
git commit -m "feat: add anthropic SDK dependency for LLM agent"
```

---

## Task 2: Create LLM Service Module

**Files:**
- Create: `autoseller/services/__init__.py`
- Create: `autoseller/services/llm.py`

**Step 1: Create services package**

Create `autoseller/services/__init__.py`:

```python
"""Services package for external integrations"""

from autoseller.services.llm import LLMService, get_llm_service

__all__ = ["LLMService", "get_llm_service"]
```

**Step 2: Create LLM service**

Create `autoseller/services/llm.py`:

```python
"""LLM Service for Claude API integration"""

import os
from anthropic import AsyncAnthropic
from pydantic import BaseModel


class LLMService:
    """Service for interacting with Claude API"""

    def __init__(self):
        self.client = AsyncAnthropic()
        self.model = os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-20250514")

    async def generate_sales_response(
        self,
        customer_message: str,
        system_prompt: str,
        max_tokens: int = 500,
    ) -> str:
        """Generate a sales response using Claude"""
        response = await self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            system=system_prompt,
            messages=[
                {"role": "user", "content": customer_message}
            ],
        )
        return response.content[0].text


# Singleton instance
_llm_service: LLMService | None = None


def get_llm_service() -> LLMService:
    """Get or create LLM service singleton"""
    global _llm_service
    if _llm_service is None:
        _llm_service = LLMService()
    return _llm_service
```

**Step 3: Verify syntax**

Run: `cd /Users/allenwoods/Sync/2-engineering/AutoSeller && uv run python -c "from autoseller.services.llm import LLMService; print('OK')"`
Expected: `OK`

**Step 4: Commit**

```bash
git add autoseller/services/
git commit -m "feat: add LLM service module for Claude API"
```

---

## Task 3: Create Prompt Builder Module

**Files:**
- Create: `autoseller/services/prompts.py`

**Step 1: Create prompt builder**

Create `autoseller/services/prompts.py`:

```python
"""Prompt builder for sales agent context"""

from autoseller.db.models import CustomerDB, ProductDB, StrategyDB, PersonaDB


def build_system_prompt(
    customer: CustomerDB | None,
    products: list[ProductDB],
    strategy: StrategyDB | None,
    persona: PersonaDB | None,
) -> str:
    """Build a system prompt with all available context"""

    sections = []

    # Base role
    sections.append("""You are an expert AI sales assistant for AutoSeller.
Your job is to generate the optimal response to help close sales.
Be concise, persuasive, and match the customer's emotional state.
Respond with ONLY the suggested response text - no explanations or meta-commentary.""")

    # Customer context
    if customer:
        customer_info = f"""
## Customer Profile
- Name: {customer.name}
- Temperature: {customer.temperature} (hot=ready to buy, warm=interested, cold=needs nurturing)
- Emotion: {customer.emotion} (match this tone)
- Vibe Summary: {customer.vibe_summary or 'No notes'}
- Deal Value: ${customer.deal_value or 0:,.0f}
- Close Probability: {customer.close_probability or 0}%"""

        if customer.preferences:
            prefs = [p.preference for p in customer.preferences]
            customer_info += f"\n- Preferences: {', '.join(prefs)}"

        if customer.sensitive_points:
            points = [sp.point for sp in customer.sensitive_points]
            customer_info += f"\n- AVOID these topics: {', '.join(points)}"

        sections.append(customer_info)

    # Product context
    if products:
        product_info = "\n## Products Being Sold"
        for p in products:
            product_info += f"""
### {p.name}
- Price: ${p.price:,.2f}
- Category: {p.category}
- Description: {p.description or 'N/A'}"""

            if p.pain_points:
                pains = [pp.point for pp in p.pain_points]
                product_info += f"\n- Pain points it solves: {', '.join(pains)}"

            if p.vibe_scripts:
                for vs in p.vibe_scripts[:1]:  # Use first vibe script
                    product_info += f"\n- Vibe script ({vs.vibe_type}): {vs.script}"

            if p.rag_triggers:
                for rt in p.rag_triggers:
                    if rt.response:
                        product_info += f"\n- If customer mentions keywords, consider: {rt.response}"

        sections.append(product_info)

    # Strategy context
    if strategy:
        strategy_info = f"""
## Sales Strategy: {strategy.name}
- Description: {strategy.description or 'N/A'}
- Voice Type: {strategy.voice_type or 'professional'}
- Tone: {strategy.tone or 'confident'}
- Persona: {strategy.persona_name or 'Professional Seller'}"""
        sections.append(strategy_info)

    # Persona style
    if persona:
        persona_info = f"""
## Your Persona: {persona.name}
{persona.description or ''}
Style preview: {persona.preview or ''}"""
        sections.append(persona_info)

    # Response guidelines
    sections.append("""
## Response Guidelines
1. Keep response under 2-3 sentences for quick delivery
2. Match the customer's emotional state (empathetic for objections, enthusiastic for interest)
3. If customer shows objection, acknowledge and pivot to value
4. If customer shows interest, provide specific next step
5. For hot leads, include a soft close
6. Never be pushy or salesy - be helpful and genuine""")

    return "\n".join(sections)


def extract_intent_from_message(message: str) -> tuple[str, float]:
    """Quick intent extraction for reasoning (can be enhanced with LLM later)"""
    message_lower = message.lower()

    objection_keywords = ["expensive", "too much", "can't afford", "not sure", "think about", "busy", "waste"]
    interest_keywords = ["interested", "tell me more", "sounds good", "like that", "curious"]
    closing_keywords = ["buy", "purchase", "sign up", "deal", "take it", "ready", "proceed"]
    question_keywords = ["?", "how", "what", "when", "where", "why", "which"]

    if any(kw in message_lower for kw in objection_keywords):
        return "objection", 0.8
    if any(kw in message_lower for kw in closing_keywords):
        return "closing", 0.9
    if any(kw in message_lower for kw in interest_keywords):
        return "interest", 0.85
    if any(kw in message_lower for kw in question_keywords):
        return "question", 0.7

    return "neutral", 0.6
```

**Step 2: Update services __init__.py**

Update `autoseller/services/__init__.py`:

```python
"""Services package for external integrations"""

from autoseller.services.llm import LLMService, get_llm_service
from autoseller.services.prompts import build_system_prompt, extract_intent_from_message

__all__ = [
    "LLMService",
    "get_llm_service",
    "build_system_prompt",
    "extract_intent_from_message",
]
```

**Step 3: Verify syntax**

Run: `cd /Users/allenwoods/Sync/2-engineering/AutoSeller && uv run python -c "from autoseller.services.prompts import build_system_prompt; print('OK')"`
Expected: `OK`

**Step 4: Commit**

```bash
git add autoseller/services/
git commit -m "feat: add prompt builder for sales context"
```

---

## Task 4: Update Agent Router to Use LLM

**Files:**
- Modify: `autoseller/routers/agent.py`

**Step 1: Update imports and add LLM integration**

Replace the entire `autoseller/routers/agent.py` file:

```python
"""Agent API endpoints for AI sales assistant"""

import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from autoseller.db import get_db
from autoseller.db.models import (
    CustomerDB,
    ProductDB,
    StrategyDB,
    PersonaDB,
)
from autoseller.models.agent import (
    AgentChatRequest,
    AgentChatResponse,
    IntentAnalysisRequest,
    IntentAnalysisResponse,
    DetectedIntent,
    RecommendedAction,
    EmotionMatch,
)
from autoseller.services import (
    get_llm_service,
    build_system_prompt,
    extract_intent_from_message,
)

router = APIRouter(prefix="/agent", tags=["agent"])

# Feature flag for LLM mode
USE_LLM = os.getenv("USE_LLM_AGENT", "true").lower() == "true"


def get_emotion_match(customer_emotion: str | None, intent: str) -> EmotionMatch:
    """Determine appropriate emotional response style"""
    if intent == "objection":
        return EmotionMatch.EMPATHETIC
    if intent == "closing":
        return EmotionMatch.ENTHUSIASTIC
    if customer_emotion == "positive":
        return EmotionMatch.ENTHUSIASTIC
    elif customer_emotion == "negative":
        return EmotionMatch.EMPATHETIC
    return EmotionMatch.PROFESSIONAL


def get_recommended_action(intent: str, temperature: str | None) -> RecommendedAction:
    """Determine recommended next action"""
    if intent == "closing":
        return RecommendedAction.CLOSE
    if intent == "objection":
        if temperature == "cold":
            return RecommendedAction.SCHEDULE_CALLBACK
        return RecommendedAction.CONTINUE
    if intent == "question":
        return RecommendedAction.PROVIDE_INFO
    if temperature == "hot":
        return RecommendedAction.CLOSE
    return RecommendedAction.CONTINUE


def map_intent_string_to_enum(intent: str) -> DetectedIntent:
    """Map intent string to enum"""
    mapping = {
        "objection": DetectedIntent.OBJECTION,
        "interest": DetectedIntent.INTEREST,
        "question": DetectedIntent.QUESTION,
        "closing": DetectedIntent.CLOSING,
        "greeting": DetectedIntent.GREETING,
        "neutral": DetectedIntent.NEUTRAL,
    }
    return mapping.get(intent, DetectedIntent.NEUTRAL)


@router.post("/chat", response_model=AgentChatResponse)
async def agent_chat(
    request: AgentChatRequest,
    db: AsyncSession = Depends(get_db),
) -> AgentChatResponse:
    """
    AI Sales Agent chat endpoint.
    Generates optimal responses using Claude LLM with full context.
    """
    # Load customer if provided
    customer = None
    if request.customer_id:
        query = select(CustomerDB).where(CustomerDB.id == request.customer_id).options(
            selectinload(CustomerDB.preferences),
            selectinload(CustomerDB.sensitive_points),
            selectinload(CustomerDB.history),
        )
        result = await db.execute(query)
        customer = result.scalar_one_or_none()

    # Load products if provided
    products = []
    if request.product_ids:
        for pid in request.product_ids:
            query = select(ProductDB).where(ProductDB.id == pid).options(
                selectinload(ProductDB.pain_points),
                selectinload(ProductDB.vibe_scripts),
                selectinload(ProductDB.rag_triggers),
                selectinload(ProductDB.competitors),
            )
            result = await db.execute(query)
            product = result.scalar_one_or_none()
            if product:
                products.append(product)

    # Load strategy if provided
    strategy = None
    if request.strategy_id:
        query = select(StrategyDB).where(StrategyDB.id == request.strategy_id)
        result = await db.execute(query)
        strategy = result.scalar_one_or_none()

    # Load persona if strategy has one
    persona = None
    if strategy and strategy.persona_name:
        query = select(PersonaDB)
        result = await db.execute(query)
        personas = result.scalars().all()
        for p in personas:
            if strategy.persona_name.lower() in p.name.lower():
                persona = p
                break
        if not persona and personas:
            persona = personas[0]

    # Extract intent for metadata
    intent_str, base_confidence = extract_intent_from_message(request.message)
    detected_intent = map_intent_string_to_enum(intent_str)

    # Get emotion match
    customer_emotion = customer.emotion if customer else None
    emotion_match = get_emotion_match(customer_emotion, intent_str)

    # Get recommended action
    customer_temp = customer.temperature if customer else None
    recommended_action = get_recommended_action(intent_str, customer_temp)

    # Build reasoning parts
    reasoning_parts = [
        f"Customer: {customer.name if customer else 'Unknown'}",
        f"Temperature: {customer_temp or 'N/A'}",
        f"Intent: {intent_str}",
        f"Mode: {'LLM' if USE_LLM else 'Rule-based'}",
    ]

    # Generate response
    if USE_LLM:
        try:
            # Build context-rich system prompt
            system_prompt = build_system_prompt(customer, products, strategy, persona)

            # Call LLM
            llm_service = get_llm_service()
            suggested_response = await llm_service.generate_sales_response(
                customer_message=request.message,
                system_prompt=system_prompt,
            )

            # Higher confidence when using LLM with context
            confidence = 0.75
            if customer:
                confidence += 0.1
            if products:
                confidence += 0.1
            if strategy:
                confidence += 0.05
            confidence = min(confidence, 0.98)

            reasoning_parts.append("LLM generated with full context")

        except Exception as e:
            # Fallback to simple response on error
            suggested_response = "I understand your concern. Let me help you with that."
            confidence = 0.5
            reasoning_parts.append(f"LLM error, using fallback: {str(e)[:50]}")
    else:
        # Fallback rule-based response
        suggested_response = _get_fallback_response(intent_str, customer_temp)
        confidence = base_confidence
        reasoning_parts.append("Rule-based fallback")

    return AgentChatResponse(
        suggested_response=suggested_response,
        confidence=confidence,
        reasoning=" | ".join(reasoning_parts),
        detected_intent=detected_intent,
        recommended_next_action=recommended_action,
        emotion_match=emotion_match,
        triggers_used=[],
    )


def _get_fallback_response(intent: str, temperature: str | None) -> str:
    """Simple fallback responses when LLM is unavailable"""
    responses = {
        "objection": "I understand your concern. Let me address that directly - what specifically would help you feel more confident?",
        "interest": "That's great to hear! Let me share some specific details that I think you'll find valuable.",
        "question": "Great question! Here's what you need to know.",
        "closing": "Excellent! Let's move forward. What's the best way to proceed?",
        "greeting": "Hello! Thanks for connecting. How can I help you today?",
        "neutral": "I appreciate you sharing that. How can I best assist you?",
    }
    response = responses.get(intent, responses["neutral"])
    if temperature == "hot":
        response += " Would you like to move forward today?"
    return response


@router.post("/analyze-intent", response_model=IntentAnalysisResponse)
async def analyze_intent(
    request: IntentAnalysisRequest,
    db: AsyncSession = Depends(get_db),
) -> IntentAnalysisResponse:
    """
    Analyze sales intent (What do you want to sell?).
    Returns recommended products, strategies, and customers.
    """
    intent_lower = request.intent.lower()

    # Find matching products
    query = select(ProductDB).options(
        selectinload(ProductDB.pain_points),
        selectinload(ProductDB.vibe_scripts),
    )
    result = await db.execute(query)
    all_products = result.scalars().all()

    recommended_products = []
    for product in all_products:
        if (product.name.lower() in intent_lower or
            intent_lower in product.name.lower() or
            (product.description and intent_lower in product.description.lower())):
            recommended_products.append(product.id)
        if product.category:
            category_keywords = product.category.lower().split()
            if any(kw in intent_lower for kw in category_keywords):
                if product.id not in recommended_products:
                    recommended_products.append(product.id)

    if not recommended_products:
        sorted_products = sorted(all_products, key=lambda p: p.turn_rate or 0, reverse=True)
        recommended_products = [p.id for p in sorted_products[:3]]

    # Find matching strategies
    query = select(StrategyDB).where(StrategyDB.is_active == True)
    result = await db.execute(query)
    all_strategies = result.scalars().all()

    recommended_strategies = []
    for strategy in all_strategies:
        if (strategy.name.lower() in intent_lower or
            (strategy.description and intent_lower in strategy.description.lower())):
            recommended_strategies.append(strategy.id)

    if not recommended_strategies and all_strategies:
        sorted_strategies = sorted(all_strategies, key=lambda s: s.turn_rate or 0, reverse=True)
        recommended_strategies = [s.id for s in sorted_strategies[:2]]

    # Find hot/warm customers
    query = select(CustomerDB).where(CustomerDB.temperature.in_(["hot", "warm"]))
    result = await db.execute(query)
    hot_customers = result.scalars().all()

    recommended_customers = [c.id for c in sorted(
        hot_customers,
        key=lambda c: (c.temperature == "hot", c.deal_value or 0),
        reverse=True
    )[:5]]

    # Generate insights
    key_insights = [
        f"Found {len(recommended_products)} matching products",
        f"{len(hot_customers)} hot/warm leads available",
        "LLM agent ready for intelligent conversations",
    ]

    if recommended_products:
        product_names = [p.name for p in all_products if p.id in recommended_products[:2]]
        suggested_approach = f"Start with {', '.join(product_names)}. Focus on hot leads first."
    else:
        suggested_approach = "Explore your product catalog and identify the best fit."

    return IntentAnalysisResponse(
        summary=f"Analyzed intent: '{request.intent}'",
        recommended_products=recommended_products[:5],
        recommended_strategies=recommended_strategies[:3],
        recommended_customers=recommended_customers,
        key_insights=key_insights,
        suggested_approach=suggested_approach,
    )


@router.get("/health")
async def agent_health():
    """Health check for agent service"""
    return {
        "status": "healthy",
        "service": "greatest-seller-agent",
        "llm_enabled": USE_LLM,
    }
```

**Step 2: Verify the module loads**

Run: `cd /Users/allenwoods/Sync/2-engineering/AutoSeller && uv run python -c "from autoseller.routers.agent import router; print('OK')"`
Expected: `OK`

**Step 3: Commit**

```bash
git add autoseller/routers/agent.py
git commit -m "feat: integrate Claude LLM into agent chat endpoint"
```

---

## Task 5: Add Environment Variable Configuration

**Files:**
- Create: `autoseller/.env.example`
- Modify: `CLAUDE.md` (add setup instructions)

**Step 1: Create .env.example**

Create `autoseller/.env.example`:

```bash
# Anthropic API Configuration
ANTHROPIC_API_KEY=sk-ant-your-api-key-here

# Model selection (optional, defaults to claude-sonnet-4-20250514)
ANTHROPIC_MODEL=claude-sonnet-4-20250514

# Feature flags
USE_LLM_AGENT=true
```

**Step 2: Add to .gitignore if not present**

Run: `cd /Users/allenwoods/Sync/2-engineering/AutoSeller && grep -q "^.env$" .gitignore || echo ".env" >> .gitignore`

**Step 3: Commit**

```bash
git add autoseller/.env.example .gitignore
git commit -m "docs: add environment variable configuration for LLM"
```

---

## Task 6: Test LLM Integration

**Step 1: Set up environment**

Run:
```bash
cd /Users/allenwoods/Sync/2-engineering/AutoSeller
export ANTHROPIC_API_KEY="your-api-key"
export USE_LLM_AGENT=true
```

**Step 2: Start backend server**

Run: `cd /Users/allenwoods/Sync/2-engineering/AutoSeller/autoseller && uv run uvicorn main:app --reload --host 0.0.0.0 --port 18001`

**Step 3: Test agent health endpoint**

Run: `curl http://localhost:18001/agent/health`
Expected: `{"status":"healthy","service":"greatest-seller-agent","llm_enabled":true}`

**Step 4: Test agent chat endpoint**

Run:
```bash
curl -X POST http://localhost:18001/agent/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "This seems too expensive for what I need",
    "customer_id": 1,
    "product_ids": [1],
    "strategy_id": 1
  }'
```

Expected: JSON response with `suggested_response` containing an intelligent LLM-generated reply

**Step 5: Test in browser**

Navigate to: `http://localhost:5173/conversation/7/ongoing`
Interact with the chat and verify AI responses are contextual and intelligent

---

## Task 7: Add Fallback and Error Handling Tests

**Files:**
- Create: `autoseller/tests/test_agent_llm.py`

**Step 1: Create test file**

Create `autoseller/tests/test_agent_llm.py`:

```python
"""Tests for LLM-powered agent"""

import pytest
from unittest.mock import AsyncMock, patch
from httpx import AsyncClient

from autoseller.main import app


@pytest.mark.asyncio
async def test_agent_health():
    """Test agent health endpoint"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/agent/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "llm_enabled" in data


@pytest.mark.asyncio
async def test_agent_chat_fallback():
    """Test agent chat with LLM disabled"""
    with patch.dict("os.environ", {"USE_LLM_AGENT": "false"}):
        async with AsyncClient(app=app, base_url="http://test") as client:
            response = await client.post(
                "/agent/chat",
                json={
                    "message": "This is too expensive",
                    "customer_id": None,
                    "product_ids": [],
                }
            )
            assert response.status_code == 200
            data = response.json()
            assert "suggested_response" in data
            assert data["detected_intent"] == "objection"


@pytest.mark.asyncio
async def test_agent_chat_with_context():
    """Test agent chat includes context in reasoning"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post(
            "/agent/chat",
            json={
                "message": "Tell me more about this",
                "customer_id": 1,
                "product_ids": [1],
                "strategy_id": 1,
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "suggested_response" in data
        assert "confidence" in data
        assert data["confidence"] > 0
```

**Step 2: Run tests**

Run: `cd /Users/allenwoods/Sync/2-engineering/AutoSeller && uv run pytest autoseller/tests/test_agent_llm.py -v`
Expected: All tests pass

**Step 3: Commit**

```bash
git add autoseller/tests/
git commit -m "test: add LLM agent integration tests"
```

---

## Verification Checklist

After completing all tasks, verify:

1. **Dependencies installed**: `uv sync` completes without errors
2. **Backend starts**: `uv run uvicorn main:app --reload --port 18001`
3. **Health check**: `curl http://localhost:18001/agent/health` shows `llm_enabled: true`
4. **API works**: POST to `/agent/chat` returns intelligent responses
5. **Frontend works**: Chat in `/conversation/7/ongoing` shows AI cues
6. **Tests pass**: `uv run pytest autoseller/tests/test_agent_llm.py -v`

---

## Environment Setup Summary

Before running:

```bash
# Required
export ANTHROPIC_API_KEY="sk-ant-..."

# Optional (defaults shown)
export ANTHROPIC_MODEL="claude-sonnet-4-20250514"
export USE_LLM_AGENT="true"
```

To disable LLM and use fallback:
```bash
export USE_LLM_AGENT="false"
```
