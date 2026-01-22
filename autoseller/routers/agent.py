"""Agent API endpoints for AI sales assistant"""

import json
import random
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

router = APIRouter(prefix="/agent", tags=["agent"])


def detect_intent(message: str) -> DetectedIntent:
    """Detect customer intent from message"""
    message_lower = message.lower()

    # Objection keywords
    objection_keywords = ["expensive", "too much", "can't afford", "not sure", "don't know",
                          "think about", "busy", "no time", "not interested", "waste"]
    if any(kw in message_lower for kw in objection_keywords):
        return DetectedIntent.OBJECTION

    # Interest keywords
    interest_keywords = ["interested", "tell me more", "sounds good", "like that",
                         "how does", "what about", "want to know", "curious"]
    if any(kw in message_lower for kw in interest_keywords):
        return DetectedIntent.INTEREST

    # Closing keywords
    closing_keywords = ["buy", "purchase", "sign up", "deal", "take it", "let's do",
                        "ready", "proceed", "go ahead"]
    if any(kw in message_lower for kw in closing_keywords):
        return DetectedIntent.CLOSING

    # Question keywords
    question_keywords = ["?", "how", "what", "when", "where", "why", "which", "can you"]
    if any(kw in message_lower for kw in question_keywords):
        return DetectedIntent.QUESTION

    # Greeting keywords
    greeting_keywords = ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"]
    if any(kw in message_lower for kw in greeting_keywords):
        return DetectedIntent.GREETING

    return DetectedIntent.NEUTRAL


def get_emotion_match(customer_emotion: str | None, intent: DetectedIntent) -> EmotionMatch:
    """Determine appropriate emotional response style"""
    if intent == DetectedIntent.OBJECTION:
        return EmotionMatch.EMPATHETIC
    if intent == DetectedIntent.CLOSING:
        return EmotionMatch.ENTHUSIASTIC

    if customer_emotion == "positive":
        return EmotionMatch.ENTHUSIASTIC
    elif customer_emotion == "negative":
        return EmotionMatch.EMPATHETIC

    return EmotionMatch.PROFESSIONAL


def get_recommended_action(intent: DetectedIntent, temperature: str | None) -> RecommendedAction:
    """Determine recommended next action"""
    if intent == DetectedIntent.CLOSING:
        return RecommendedAction.CLOSE
    if intent == DetectedIntent.OBJECTION:
        if temperature == "cold":
            return RecommendedAction.SCHEDULE_CALLBACK
        return RecommendedAction.CONTINUE
    if intent == DetectedIntent.QUESTION:
        return RecommendedAction.PROVIDE_INFO
    if temperature == "hot":
        return RecommendedAction.CLOSE
    return RecommendedAction.CONTINUE


def find_rag_triggers(message: str, products: list) -> tuple[list[str], str | None]:
    """Find matching RAG triggers from products"""
    message_lower = message.lower()
    triggers_used = []
    best_response = None

    for product in products:
        for trigger in product.rag_triggers:
            keywords = json.loads(trigger.keywords_json) if trigger.keywords_json else []
            if any(kw.lower() in message_lower for kw in keywords):
                triggers_used.extend(keywords)
                if not best_response:
                    best_response = trigger.response

    return triggers_used, best_response


def generate_response_based_on_context(
    message: str,
    intent: DetectedIntent,
    customer: CustomerDB | None,
    products: list[ProductDB],
    strategy: StrategyDB | None,
    persona: PersonaDB | None,
    triggers_used: list[str],
    rag_response: str | None,
) -> tuple[str, str]:
    """Generate response based on context following greatest-seller skill logic"""

    # If RAG trigger matched, use that response
    if rag_response:
        return rag_response, f"RAG trigger matched: {', '.join(triggers_used)}"

    # Build response based on customer temperature and intent
    temperature = customer.temperature if customer else "warm"
    emotion = customer.emotion if customer else "neutral"
    vibe_summary = customer.vibe_summary if customer else ""

    # Check sensitive points
    sensitive_points = []
    if customer:
        sensitive_points = [sp.point for sp in customer.sensitive_points]

    # Persona-based response templates
    persona_style = "professional"
    if persona:
        if "Friend" in persona.name:
            persona_style = "casual"
        elif "Mentor" in persona.name:
            persona_style = "educational"
        elif "Efficiency" in persona.name:
            persona_style = "direct"

    # Generate response based on intent
    responses = {
        DetectedIntent.OBJECTION: {
            "professional": "I understand your concern. Let me address that directly with some data that might help.",
            "casual": "I totally get it! Let me share something that might change your mind.",
            "educational": "That's a common concern, and I'd love to walk you through why it's actually not an issue.",
            "direct": "Fair point. Here's the quick answer:",
        },
        DetectedIntent.INTEREST: {
            "professional": "Excellent. Here are the key features that will benefit you:",
            "casual": "Awesome! You're going to love this part:",
            "educational": "Great question! Let me explain the full picture:",
            "direct": "Here's what you need to know:",
        },
        DetectedIntent.QUESTION: {
            "professional": "That's an important consideration. Here's the information you need:",
            "casual": "Great question! So here's the deal:",
            "educational": "I'm glad you asked! Let me break this down for you:",
            "direct": "Quick answer:",
        },
        DetectedIntent.CLOSING: {
            "professional": "Excellent decision. Let's proceed with the next steps.",
            "casual": "Amazing! Let's get you set up right away.",
            "educational": "Perfect choice! Here's what happens next:",
            "direct": "Great. Here's how we finalize:",
        },
        DetectedIntent.GREETING: {
            "professional": "Hello! Thank you for your time today. How can I assist you?",
            "casual": "Hey there! Great to connect with you. What brings you here today?",
            "educational": "Hello! I'm here to help you find the best solution. What are you looking for?",
            "direct": "Hi! What can I help you with today?",
        },
        DetectedIntent.NEUTRAL: {
            "professional": "I appreciate you sharing that. How can I best assist you today?",
            "casual": "Thanks for letting me know! What would be most helpful for you?",
            "educational": "I see. Let me understand your needs better - what's most important to you?",
            "direct": "Got it. What's your main goal here?",
        },
    }

    base_response = responses.get(intent, responses[DetectedIntent.NEUTRAL]).get(
        persona_style, responses[DetectedIntent.NEUTRAL]["professional"]
    )

    # Add product-specific information if available
    if products and intent in [DetectedIntent.INTEREST, DetectedIntent.QUESTION, DetectedIntent.OBJECTION]:
        product = products[0]
        if product.vibe_scripts:
            # Select appropriate vibe script
            for script in product.vibe_scripts:
                if persona_style == "casual" and script.vibe_type == "energetic":
                    base_response += f" {script.script}"
                    break
                elif persona_style == "professional" and script.vibe_type == "professional":
                    base_response += f" {script.script}"
                    break
                elif script.vibe_type == "empathetic":
                    base_response += f" {script.script}"
                    break

    # Add temperature-based urgency for hot leads
    if temperature == "hot" and intent != DetectedIntent.OBJECTION:
        base_response += " Would you like to move forward with this today?"

    # Build reasoning
    reasoning_parts = [
        f"Customer temperature: {temperature}",
        f"Customer emotion: {emotion}",
        f"Detected intent: {intent.value}",
        f"Persona style: {persona_style}",
    ]
    if sensitive_points:
        reasoning_parts.append(f"Avoiding sensitive points: {', '.join(sensitive_points)}")

    return base_response, " | ".join(reasoning_parts)


@router.post("/chat", response_model=AgentChatResponse)
async def agent_chat(
    request: AgentChatRequest,
    db: AsyncSession = Depends(get_db),
) -> AgentChatResponse:
    """
    AI Sales Agent chat endpoint.
    Generates optimal responses based on customer profile, products, and strategy.
    This implements the greatest-seller skill logic.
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
        # Try to find matching persona
        query = select(PersonaDB)
        result = await db.execute(query)
        personas = result.scalars().all()
        for p in personas:
            if strategy.persona_name.lower() in p.name.lower():
                persona = p
                break
        if not persona and personas:
            persona = personas[0]  # Default to first persona

    # Detect intent
    intent = detect_intent(request.message)

    # Find RAG triggers
    triggers_used, rag_response = find_rag_triggers(request.message, products)

    # Get emotion match
    customer_emotion = customer.emotion if customer else None
    emotion_match = get_emotion_match(customer_emotion, intent)

    # Get recommended action
    customer_temp = customer.temperature if customer else None
    recommended_action = get_recommended_action(intent, customer_temp)

    # Generate response
    suggested_response, reasoning = generate_response_based_on_context(
        request.message,
        intent,
        customer,
        products,
        strategy,
        persona,
        triggers_used,
        rag_response,
    )

    # Calculate confidence based on context availability
    confidence = 0.5
    if customer:
        confidence += 0.15
    if products:
        confidence += 0.15
    if strategy:
        confidence += 0.1
    if rag_response:
        confidence += 0.1
    confidence = min(confidence, 0.95)

    return AgentChatResponse(
        suggested_response=suggested_response,
        confidence=confidence,
        reasoning=reasoning,
        detected_intent=intent,
        recommended_next_action=recommended_action,
        emotion_match=emotion_match,
        triggers_used=triggers_used,
    )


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
        # Match by name or description
        if (product.name.lower() in intent_lower or
            intent_lower in product.name.lower() or
            (product.description and intent_lower in product.description.lower())):
            recommended_products.append(product.id)
        # Match by category keywords
        if product.category:
            category_keywords = product.category.lower().split()
            if any(kw in intent_lower for kw in category_keywords):
                if product.id not in recommended_products:
                    recommended_products.append(product.id)

    # If no specific match, recommend top products by turn rate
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

    # Default to highest performing strategy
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
    key_insights = []
    if "electronics" in intent_lower or "tech" in intent_lower:
        key_insights.append("Focus on tech-savvy customers with high engagement")
    if "budget" in intent_lower or "affordable" in intent_lower:
        key_insights.append("Emphasize value proposition and payment options")
    if "premium" in intent_lower or "high-end" in intent_lower:
        key_insights.append("Target hot leads with high deal values")

    # Default insights
    if not key_insights:
        key_insights = [
            f"Found {len(recommended_products)} matching products",
            f"{len(hot_customers)} hot/warm leads available",
            "Consider starting with highest conversion strategies",
        ]

    # Generate approach
    if recommended_products:
        product_names = [p.name for p in all_products if p.id in recommended_products[:2]]
        suggested_approach = f"Start with {', '.join(product_names)}. Focus on hot leads first, then nurture warm prospects."
    else:
        suggested_approach = "Explore your product catalog and identify the best fit for your target customers."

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
    return {"status": "healthy", "service": "greatest-seller-agent"}
