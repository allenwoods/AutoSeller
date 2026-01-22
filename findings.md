# AutoSeller MVP - Findings & Research

## Design Document Summary (autoseller-design-document.md)

### Core Concepts
1. **Tiny CRM**: Zero-input, high-context awareness, auto-extract from calls
2. **Vibe Marketing**: Emotion resonance over feature pushing
3. **Sub-1s Cues**: <1 second response time for real-time script recommendations
4. **RLHF Loop**: Each call optimizes strategy

### Target Users
- Independent developers selling SaaS
- One-person company founders doing phone sales
- Super individuals needing AI-assisted sales conversion

### Navigation Structure
```
Tab Bar:
- Home (HomePage) - daily briefing, intent input, dashboard
- Customers (CustomersPage) - list + detail
- Products (ProductsPage) - catalog + detail
- Strategies (StrategiesPage) - strategy cards + detail

Modal (not in tab bar):
- ConversationPage (Preparation → Ongoing → Analyze)
- SettingsPage (via header gear icon)
```

### Key Data Models

**Customer**
- id, name, age, gender
- temperature: 'hot' | 'warm' | 'cold'
- emotion: 'positive' | 'neutral' | 'negative'
- preference: string[]
- history: HistoryEvent[]
- vibeSummary: string
- sensitivePoint: string
- items: number[] (product IDs)

**Product**
- id, name, revenue, reachOut, turnRate
- trend, status, painPoints
- talkTrack: string (Vibe-styled scripts)
- ragTriggers: RAGTrigger[]
- competitors: Competitor[]

**Strategy**
- id, name, sell, cost, turnRate, health
- items: number[]
- decisionTree: DecisionNode[]
- abTest: ABTestResult | null
- automationLevel: 'L2' | 'L3' | 'L4'

**RAGTrigger**
- keywords: string[]
- frequency: 'high' | 'medium' | 'low'
- response: string

### Sub-1s Cues Automation Levels
| Level | Name | Behavior |
|-------|------|----------|
| L2 | Assist | Suggestions appear, auto-dismiss after 3s, manual confirm |
| L3 | Auto-Pilot | Suggestions auto-send after 3s unless canceled (default) |
| L4 | Full AI | Instant auto-send, notification only |

### Color System
- Background (dark): `bg-slate-950`
- Primary (cyan/indigo): varies by prototype, using `#4F46E5` (Indigo-600)
- Warning (amber): `bg-amber-500`
- Success (green): `bg-green-500`
- Danger (red): `bg-red-500`

### Temperature Indicators
- Hot (red): High intent, may close soon
- Warm (yellow): Interested, needs nurturing
- Cold (blue): Needs reactivation

### Emotion Indicators
- Positive: 😊
- Neutral: 😐
- Negative: 😟

## Prototype Analysis

### home_&_dashboard/code.html
- Header with menu, search, avatar
- "What do you want to sell?" intent input area
- Daily Briefing card (gradient purple)
- Dashboard grid: Active Items, Countries, Turn Rate, Positive Rating, Service Calls
- Bottom nav with 5 tabs

### customer_relationship_list_1/code.html
- Search bar with filter pills (All, Hot Leads, Warm, Today's Follow-ups)
- Customer cards with:
  - Avatar with temperature border color
  - Name, gender, age, occupation
  - Preference tags
  - History timeline
- FAB button for add
- Practice Bot modal (bonus feature)

### detailed_customer_profile/code.html
- Profile card with gradient avatar ring
- Relationship Temperature progress bar (85%)
- Vibe Summary card (indigo background)
- Available Items horizontal scroll
- History timeline with colored dots
- Agent Buttons: Daily Tips, FAQ, AutoSeller

### call_preparation_&_setup/code.html
- Customer brief card (avatar, name, opportunity, deal value)
- AI Insight warning card (orange theme)
- Products to Sell horizontal selector
- Current Strategy card
- Agent Autonomy Level (L2/L3/L4 selector)
- Call Checklist with checkboxes
- "Good idea, Call now" CTA button

### live_ai-assisted_sales_call/code.html
- Real-time status bar (timer, strategy name)
- Phase indicator (4-stage progress bar)
- Context cards (history, context loaded)
- Conversation bubbles (user right, customer left)
- Customer frustration highlighting
- Sub-1s Cues Panel:
  - "AI Rebuttal • Objection Detected"
  - Auto-play countdown (3s)
  - Suggested response text
  - Edit/Use This buttons
- Input area with mic button

### conversation_review_&_insights/code.html
- Call summary header
- Score Cards: Script Adherence, Vibe Consistency, Emotion Flow
- Emotion Flow Curve (SVG chart with dark moment marker)
- Critical Alert section
- AI Agent Suggestions (action cards)
- Apply to Strategy CTA
- Replay/Share buttons

## Existing Codebase

### Backend (autoseller/)
- FastAPI app with CORS configured
- Only root `/` and `/health` endpoints
- Need to add all data models and API endpoints

### Frontend (autoseller_web/)
- Basic React + TypeScript + Vite setup
- Simple counter component in App.tsx
- lib/utils.ts with cn() helper
- Tailwind CSS configured
- shadcn/ui ready to use

## Implementation Notes
- Prototypes use cdn.tailwindcss.com, we have proper Tailwind setup
- Prototypes use Material Icons Round - need to add to frontend
- Some prototypes have different primary colors - standardize on Indigo-600
- Dark mode classes present in prototypes - implement toggle
