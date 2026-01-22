"""Seed database with initial data"""

import json
from datetime import datetime, timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from autoseller.db.models import (
    CustomerDB,
    CustomerPreferenceDB,
    CustomerSensitivePointDB,
    CustomerHistoryDB,
    ProductDB,
    ProductPainPointDB,
    ProductVibeScriptDB,
    ProductRAGTriggerDB,
    ProductCompetitorDB,
    StrategyDB,
    StrategyDecisionNodeDB,
    StrategyABTestDB,
    StrategyTargetProfileDB,
    ConversationDB,
    ConversationMessageDB,
    ConversationChecklistDB,
    ConversationScoreCardDB,
    ConversationCriticalMomentDB,
    ConversationAISuggestionDB,
    PersonaDB,
    SettingDB,
)


def days_ago(days: int) -> datetime:
    return datetime.now() - timedelta(days=days)


async def seed_personas(session: AsyncSession):
    """Seed persona data"""
    personas = [
        PersonaDB(
            id="professional",
            icon="💼",
            name="Professional Consultant",
            description="Data-driven, objective, formal",
            preview="Per our analysis, we remain available to assist with your requirements. Please advise on the next steps to proceed with the integration.",
            is_active=True,
        ),
        PersonaDB(
            id="friend",
            icon="☕",
            name="Friend & Neighbor",
            description="Sincere, casual, and warm",
            preview="Hey! Just wanted to check in and see how things are going on your end. Let me know if there's anything I can help with!",
            is_active=True,
        ),
        PersonaDB(
            id="mentor",
            icon="🎓",
            name="Patient Mentor",
            description="Detailed, calm, educational",
            preview="Let me walk you through this step by step. First, we'll look at the core features, then explore how they address your specific needs.",
            is_active=True,
        ),
        PersonaDB(
            id="efficiency",
            icon="⚡",
            name="Efficiency Expert",
            description="Brief, direct, action-oriented",
            preview="Here's the deal: 3 benefits, 1 solution. Ready to move forward?",
            is_active=True,
        ),
    ]
    session.add_all(personas)


async def seed_products(session: AsyncSession) -> list[ProductDB]:
    """Seed product data"""
    products = []

    # Product 1: Smart Watch X
    p1 = ProductDB(
        name="Smart Watch X",
        description="Premium smartwatch with health monitoring and productivity features",
        price=299.00,
        original_price=399.00,
        revenue=125000,
        reach_out_count=450,
        turn_rate=32,
        trend="up",
        status="good",
        category="Electronics",
        stock=145,
        image_url="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop",
        created_at=days_ago(60),
        updated_at=days_ago(2),
    )
    p1.pain_points = [
        ProductPainPointDB(pain_point="battery life concerns"),
        ProductPainPointDB(pain_point="compatibility questions"),
    ]
    p1.vibe_scripts = [
        ProductVibeScriptDB(
            vibe_type="energetic",
            script="Listen, if you want to crush that PR and track every metric that matters, this is THE watch. It's like having a personal trainer on your wrist 24/7!",
            energy_level="HIGH ENERGY",
        ),
        ProductVibeScriptDB(
            vibe_type="professional",
            script="Based on biomechanical analysis and user studies, the Smart Watch X delivers 40% more accurate health metrics than competitors, with enterprise-grade data security.",
            energy_level="DATA DRIVEN",
        ),
    ]
    p1.rag_triggers = [
        ProductRAGTriggerDB(
            keywords_json=json.dumps(["too expensive", "budget", "price", "cost"]),
            frequency="high",
            response="I hear you. The durability means you're buying one pair instead of two cheap ones this year. Plus, with the current 25% off, you're getting pro-level tech at mid-range prices.",
        ),
        ProductRAGTriggerDB(
            keywords_json=json.dumps(["battery", "charge", "how long"]),
            frequency="medium",
            response="Great question! The Smart Watch X lasts 5 full days on a single charge - that's 2x longer than most competitors. Most users only charge it once a week.",
        ),
    ]
    p1.competitors = [
        ProductCompetitorDB(
            name="Apple Watch",
            price=399,
            strengths_json=json.dumps(["Brand recognition", "iOS integration"]),
            weaknesses_json=json.dumps(["Higher price", "Shorter battery"]),
        ),
    ]
    products.append(p1)

    # Product 2: Pro Headphones
    p2 = ProductDB(
        name="Pro Headphones",
        description="Noise-canceling wireless headphones with premium audio",
        price=249.00,
        original_price=299.00,
        revenue=89000,
        reach_out_count=320,
        turn_rate=28,
        trend="stable",
        status="good",
        category="Electronics",
        stock=200,
        image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop",
        created_at=days_ago(45),
        updated_at=days_ago(5),
    )
    p2.pain_points = [
        ProductPainPointDB(pain_point="comfort for long use"),
        ProductPainPointDB(pain_point="audio quality concerns"),
    ]
    p2.vibe_scripts = [
        ProductVibeScriptDB(
            vibe_type="professional",
            script="These headphones use adaptive noise cancellation that adjusts to your environment in real-time. Perfect for focused work in any setting.",
            energy_level="FOCUSED",
        ),
    ]
    p2.rag_triggers = [
        ProductRAGTriggerDB(
            keywords_json=json.dumps(["comfort", "long use", "all day"]),
            frequency="medium",
            response="The memory foam ear cushions are designed for all-day comfort. We have users who wear them 8+ hours daily with zero fatigue.",
        ),
    ]
    products.append(p2)

    # Product 3: Care+ Plan
    p3 = ProductDB(
        name="Care+ Plan",
        description="Extended warranty and priority support plan",
        price=49.00,
        revenue=35000,
        reach_out_count=180,
        turn_rate=45,
        trend="up",
        status="good",
        category="Services",
        image_url="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=300&h=300&fit=crop",
        created_at=days_ago(30),
        updated_at=days_ago(10),
    )
    p3.pain_points = [
        ProductPainPointDB(pain_point="value perception"),
    ]
    p3.vibe_scripts = [
        ProductVibeScriptDB(
            vibe_type="empathetic",
            script="Think of Care+ as peace of mind. If anything happens, you're covered. One less thing to worry about.",
            energy_level="REASSURING",
        ),
    ]
    p3.rag_triggers = [
        ProductRAGTriggerDB(
            keywords_json=json.dumps(["worth it", "need it", "necessary"]),
            frequency="high",
            response="Most customers who skip Care+ end up wishing they had it when something unexpected happens. For less than $5/month, you get complete coverage and priority support.",
        ),
    ]
    products.append(p3)

    session.add_all(products)
    return products


async def seed_strategies(session: AsyncSession, products: list[ProductDB]) -> list[StrategyDB]:
    """Seed strategy data"""
    strategies = []

    # Strategy 1: Inbound Lead Nurturing V1
    s1 = StrategyDB(
        name="Inbound Lead Nurturing V1",
        description="Optimized for converting warm inbound leads",
        total_sell=123456,
        total_cost=45678,
        reach_out_count=1234,
        turn_rate=32,
        health=72,
        automation_level="L3",
        voice_type="Female Voice",
        tone="Soft Tone",
        persona_name="Empathetic Listener",
        is_active=True,
        created_at=days_ago(30),
        updated_at=days_ago(1),
    )
    s1.products = [products[0], products[1]]  # Smart Watch X, Pro Headphones
    s1.decision_nodes = [
        StrategyDecisionNodeDB(
            node_id="1",
            node_type="opening",
            text="Auto-Acknowledge receipt and express availability",
            vibe_tags_json=json.dumps(["Professional", "Friendly"]),
            duration_hint="0-1 min",
            conditions_json=json.dumps([
                {"trigger_phrase": "interested", "next_node_id": "2"},
                {"trigger_phrase": "busy", "next_node_id": "3"},
            ]),
        ),
        StrategyDecisionNodeDB(
            node_id="2",
            node_type="question",
            text="Drive to calendar booking for demo",
            vibe_tags_json=json.dumps(["Professional"]),
            duration_hint="Value Prop",
        ),
        StrategyDecisionNodeDB(
            node_id="3",
            node_type="script",
            text="Offer to call back at better time",
            vibe_tags_json=json.dumps(["Empathetic"]),
        ),
    ]
    s1.ab_test = StrategyABTestDB(
        variant_a_name="Variant A",
        variant_a_description="Personalized Video",
        variant_a_conversion_rate=32,
        variant_a_response_rate=74,
        variant_a_avg_call_duration="4m 15s",
        variant_a_is_winner=True,
        variant_b_name="Variant B",
        variant_b_description="Standard Text",
        variant_b_conversion_rate=21,
        variant_b_response_rate=48,
        variant_b_avg_call_duration="1m 45s",
        variant_b_is_winner=False,
        confidence=95,
        started_at=days_ago(14),
    )
    s1.target_profiles = [
        StrategyTargetProfileDB(name="Tech Directors", icon="👔"),
        StrategyTargetProfileDB(name="Product Managers", icon="👤"),
    ]
    strategies.append(s1)

    # Strategy 2: Aggressive Growth
    s2 = StrategyDB(
        name="Aggressive Growth",
        description="High-pressure closing strategy for hot leads",
        total_sell=89000,
        total_cost=32000,
        reach_out_count=800,
        turn_rate=38,
        health=68,
        automation_level="L3",
        voice_type="Female Voice",
        tone="Energetic",
        persona_name="Efficiency Expert",
        is_active=True,
        created_at=days_ago(20),
        updated_at=days_ago(2),
    )
    s2.products = products  # All products
    s2.decision_nodes = [
        StrategyDecisionNodeDB(
            node_id="1",
            node_type="opening",
            text="Quick value proposition - 30 seconds max",
            vibe_tags_json=json.dumps(["Direct", "Energetic"]),
            duration_hint="0-30s",
        ),
    ]
    s2.target_profiles = [
        StrategyTargetProfileDB(name="Busy Executives", icon="⚡"),
    ]
    strategies.append(s2)

    # Strategy 3: Q4 High-End Bundle
    s3 = StrategyDB(
        name="Q4 High-End Bundle",
        description="Multi-channel approach for enterprise clients",
        total_sell=250000,
        total_cost=120000,
        reach_out_count=450,
        turn_rate=45,
        health=85,
        automation_level="L2",
        voice_type="Male Voice",
        tone="Professional",
        persona_name="Professional Consultant",
        is_active=True,
        created_at=days_ago(45),
        updated_at=days_ago(5),
    )
    s3.products = products  # All products
    s3.target_profiles = [
        StrategyTargetProfileDB(name="Enterprise Buyers", icon="🏢"),
    ]
    strategies.append(s3)

    session.add_all(strategies)
    return strategies


async def seed_customers(session: AsyncSession, products: list[ProductDB]) -> list[CustomerDB]:
    """Seed customer data"""
    customers = []

    # Customer 1: Michael Chen
    c1 = CustomerDB(
        name="Michael Chen",
        age=37,
        gender="male",
        occupation="Tech Entrepreneur",
        company="TechFlow Inc",
        temperature="hot",
        emotion="positive",
        vibe_summary="Loves ROI data and concrete metrics. Avoid small talk about sports. Prefer direct, concise communication style.",
        avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
        deal_value=12450,
        close_probability=85,
        created_at=days_ago(15),
        updated_at=days_ago(1),
    )
    c1.preferences = [
        CustomerPreferenceDB(preference="Direct"),
        CustomerPreferenceDB(preference="Soft Female Voice"),
    ]
    c1.sensitive_points = [
        CustomerSensitivePointDB(point="Price sensitive"),
        CustomerSensitivePointDB(point="Time-conscious"),
    ]
    c1.history = [
        CustomerHistoryDB(
            date=days_ago(10),
            event_type="cold_call",
            description="Initial contact, showed interest in efficiency tools",
            outcome="interested",
            notes="Mentioned budget review in Q1",
        ),
        CustomerHistoryDB(
            date=days_ago(6),
            event_type="demo",
            description="Product demo, asked for product details",
            outcome="objection",
            notes="Found initial pricing steep",
        ),
    ]
    c1.products = [products[0], products[1]]  # Smart Watch X, Pro Headphones
    customers.append(c1)

    # Customer 2: Sarah Jenkins
    c2 = CustomerDB(
        name="Sarah Jenkins",
        age=42,
        gender="female",
        occupation="Consultant",
        company="Jenkins Consulting",
        temperature="warm",
        emotion="neutral",
        vibe_summary="Analytical thinker, appreciates detailed data. Schedule follow-ups for Tuesday mornings.",
        avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
        deal_value=8900,
        close_probability=60,
        created_at=days_ago(12),
        updated_at=days_ago(2),
    )
    c2.preferences = [
        CustomerPreferenceDB(preference="Data Driven"),
        CustomerPreferenceDB(preference="Professional tone"),
    ]
    c2.sensitive_points = [
        CustomerSensitivePointDB(point="Busy schedule"),
    ]
    c2.history = [
        CustomerHistoryDB(
            date=days_ago(8),
            event_type="email",
            description="Intro email sent",
            outcome="opened",
        ),
        CustomerHistoryDB(
            date=days_ago(5),
            event_type="follow_up",
            description="Scheduled follow-up call",
            outcome="pending",
        ),
    ]
    c2.products = [products[0], products[2]]  # Smart Watch X, Care+ Plan
    customers.append(c2)

    # Customer 3: David Ross
    c3 = CustomerDB(
        name="David Ross",
        age=29,
        gender="male",
        occupation="Freelancer",
        temperature="cold",
        emotion="neutral",
        vibe_summary="Prefers written communication. Very budget conscious, looking for value deals.",
        avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop",
        deal_value=2500,
        close_probability=25,
        created_at=days_ago(25),
        updated_at=days_ago(3),
    )
    c3.preferences = [
        CustomerPreferenceDB(preference="Email Only"),
    ]
    c3.sensitive_points = [
        CustomerSensitivePointDB(point="Budget constraints"),
    ]
    c3.history = [
        CustomerHistoryDB(
            date=days_ago(20),
            event_type="cold_call",
            description="Cold call attempt",
            outcome="no_answer",
        ),
    ]
    c3.products = [products[1]]  # Pro Headphones
    customers.append(c3)

    # Customer 4: Emily Clark
    c4 = CustomerDB(
        name="Emily Clark",
        age=31,
        gender="female",
        occupation="Designer",
        company="Creative Studio",
        temperature="hot",
        emotion="positive",
        vibe_summary="Fast decision maker, responds well to visual demos. Ready to buy.",
        avatar_url="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
        deal_value=15000,
        close_probability=90,
        created_at=days_ago(5),
        updated_at=days_ago(1),
    )
    c4.preferences = [
        CustomerPreferenceDB(preference="Visual"),
        CustomerPreferenceDB(preference="Quick Decisions"),
    ]
    c4.history = [
        CustomerHistoryDB(
            date=days_ago(1),
            event_type="demo",
            description="Requested demo ASAP",
            outcome="interested",
            notes="Very enthusiastic, wants to proceed quickly",
        ),
    ]
    c4.products = products  # All products
    customers.append(c4)

    # Customer 5: James Wilson
    c5 = CustomerDB(
        name="James Wilson",
        age=45,
        gender="male",
        occupation="CEO",
        company="TechFlow",
        temperature="hot",
        emotion="neutral",
        vibe_summary="Busy executive, values time. Previous call with male voice failed. Try female voice.",
        avatar_url="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop",
        deal_value=24500,
        close_probability=42,
        created_at=days_ago(7),
        updated_at=days_ago(1),
    )
    c5.preferences = [
        CustomerPreferenceDB(preference="Enterprise solutions"),
        CustomerPreferenceDB(preference="ROI focused"),
    ]
    c5.sensitive_points = [
        CustomerSensitivePointDB(point="Time is money"),
        CustomerSensitivePointDB(point="Hung up on male voice before"),
    ]
    c5.history = [
        CustomerHistoryDB(
            date=days_ago(3),
            event_type="cold_call",
            description="Called with male voice",
            outcome="hung_up",
            notes="Hung up immediately",
        ),
    ]
    c5.products = [products[0], products[1]]  # Smart Watch X, Pro Headphones
    customers.append(c5)

    session.add_all(customers)
    return customers


async def seed_conversations(
    session: AsyncSession,
    customers: list[CustomerDB],
    strategies: list[StrategyDB],
    products: list[ProductDB],
):
    """Seed conversation data"""
    # Conversation 1: James Wilson
    conv = ConversationDB(
        customer_id=5,  # James Wilson (will be set after flush)
        strategy_id=2,  # Aggressive Growth (will be set after flush)
        stage="analyze",
        current_phase="closing",
        duration_seconds=842,
        started_at=days_ago(0),
        ended_at=days_ago(0),
        created_at=days_ago(0),
    )
    conv.products = [products[0], products[1]]
    conv.messages = [
        ConversationMessageDB(
            role="agent",
            content="Hello, this is Sarah calling from AutoSeller. How are you today?",
            timestamp=days_ago(0),
        ),
        ConversationMessageDB(
            role="customer",
            content="I'm fine, but I'm in a meeting.",
            timestamp=days_ago(0),
        ),
        ConversationMessageDB(
            role="agent",
            content="I understand. I just need 30 seconds to show you how we can automate your sales process.",
            timestamp=days_ago(0),
        ),
        ConversationMessageDB(
            role="customer",
            content="Look, I'm busy. Don't waste my time.",
            emotion_detected="frustrated",
            is_highlighted=True,
            timestamp=days_ago(0),
        ),
    ]
    conv.checklist = [
        ConversationChecklistDB(text="Review purchase history", is_completed=True),
        ConversationChecklistDB(text="Prepare 15% discount quote", is_completed=False),
        ConversationChecklistDB(text="Check Competitor Analysis", is_completed=False),
    ]
    conv.score_cards = [
        ConversationScoreCardDB(
            category="Script",
            score=52,
            label="Adherence",
            icon="warning",
            color="amber",
        ),
        ConversationScoreCardDB(
            category="Vibe",
            score=38,
            label="Consistency",
            icon="mood_bad",
            color="orange",
        ),
        ConversationScoreCardDB(
            category="Emotion",
            score=25,
            label="Flow",
            icon="trending_down",
            color="red",
        ),
    ]
    conv.critical_moments = [
        ConversationCriticalMomentDB(
            timestamp="04:12",
            event_type="dark_moment",
            quote="Don't waste my time",
            description="Customer expressed high frustration signals indicating loss of trust.",
            severity="high",
        ),
    ]
    conv.ai_suggestions = [
        ConversationAISuggestionDB(
            title="Switch to Strategy Beta",
            description="Recommended for impatient leads to increase closing probability.",
            icon="sync_alt",
            action_type="switch_strategy",
        ),
        ConversationAISuggestionDB(
            title="Reduce Speech Rate",
            description="Detected 200wpm. Target 140wpm for better clarity.",
            icon="speed",
            action_type="reduce_speed",
        ),
    ]

    session.add(conv)


async def seed_settings(session: AsyncSession):
    """Seed system settings"""
    settings = [
        SettingDB(
            key="daily_briefing",
            value_json=json.dumps({
                "hot_leads_count": 3,
                "segment": "Electronics",
                "recommended_strategy": "Soft Female Voice",
                "communication_tip": "Be Direct",
                "yesterday_review": "Speech rate was a bit fast, consider slowing down",
                "new_insight": "Mentioning 'no-code' increases conversion by 40%",
            }),
        ),
        SettingDB(
            key="dashboard_stats",
            value_json=json.dumps({
                "active_items": 4,
                "countries": 37,
                "turn_rate": 30,
                "turn_rate_change": 2.4,
                "positive_rating": 80,
                "service_calls": 10,
                "service_calls_change": -12,
            }),
        ),
        SettingDB(
            key="selected_persona",
            value_json=json.dumps("professional"),
        ),
    ]
    session.add_all(settings)


async def seed_all(session: AsyncSession):
    """Run all seed functions"""
    print("Seeding personas...")
    await seed_personas(session)

    print("Seeding products...")
    products = await seed_products(session)

    print("Seeding strategies...")
    strategies = await seed_strategies(session, products)

    print("Seeding customers...")
    customers = await seed_customers(session, products)

    # Flush to get IDs
    await session.flush()

    print("Seeding conversations...")
    await seed_conversations(session, customers, strategies, products)

    print("Seeding settings...")
    await seed_settings(session)

    await session.commit()
    print("Database seeding complete!")


async def run_seed():
    """Main entry point for seeding"""
    from autoseller.db.database import async_session_maker

    # Seed data
    async with async_session_maker() as session:
        await seed_all(session)


if __name__ == "__main__":
    import asyncio
    asyncio.run(run_seed())
