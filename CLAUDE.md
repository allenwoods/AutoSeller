# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AutoSeller is an Agent-Native sales management system designed for OPC (One-Person Company) founders. It provides real-time AI assistance during sales calls with features like Sub-1s Cues (sub-second response suggestions), Tiny CRM (zero-input customer management), and RLHF-powered strategy optimization.

## Project Structure

This is a monorepo with two main components:

- **Backend (`autoseller/`)**: FastAPI-based Python API
- **Frontend (`autoseller_web/`)**: React + TypeScript + Tailwind CSS + Vite

## Development Commands

### Python/Backend Commands

**IMPORTANT**: All Python commands must use `uv` as the package manager.

```bash
# Install backend dependencies
cd autoseller && uv sync

# Run backend dev server (http://localhost:18001)
cd autoseller && uv run uvicorn main:app --reload --host 0.0.0.0 --port 18001

# Run backend tests
cd autoseller && uv run pytest

# Run a single test file
cd autoseller && uv run pytest tests/test_specific.py

# Run a specific test
cd autoseller && uv run pytest tests/test_specific.py::test_function_name

# Lint backend code
cd autoseller && uv run ruff check .
cd autoseller && uv run black --check .
cd autoseller && uv run mypy .

# Format backend code
cd autoseller && uv run black .

# Build backend
cd autoseller && uv build
```

### Frontend Commands

```bash
# Install frontend dependencies
cd autoseller_web && npm install

# Run frontend dev server (http://localhost:5173)
cd autoseller_web && npm run dev

# Build frontend for production
cd autoseller_web && npm run build

# Preview production build
cd autoseller_web && npm run preview

# Lint frontend code
cd autoseller_web && npm run lint

# Format frontend code
cd autoseller_web && npm run format
```

### Full-Stack Commands (via Makefile)

```bash
# Install all dependencies
make install

# Run both dev servers in parallel
make dev

# Run all tests
make test

# Lint all code
make lint

# Build everything
make build

# Clean build artifacts
make clean
```

## Architecture

### Backend Architecture

- **Framework**: FastAPI (async Python)
- **Python Version**: 3.12+
- **Package Manager**: uv
- **Entry Point**: `autoseller/main.py`
- **CORS**: Configured for frontend dev servers (ports 5173, 3000)
- **API Structure**:
  - Root endpoint: `GET /` - API info
  - Health check: `GET /health` - Service status

### Frontend Architecture

- **Framework**: React 18 with TypeScript
- **Bundler**: Vite 5
- **Styling**: Tailwind CSS 3 + shadcn/ui components
- **Routing**: React Router DOM 6
- **Component Library**: lucide-react for icons, class-variance-authority for variants
- **State Management**: React hooks (no global state library yet)

### Key Frontend Utilities

- `src/lib/utils.ts`: Contains `cn()` helper for class name merging (clsx + tailwind-merge)

## Design System

The project follows a comprehensive design document at `docs/autoseller-design-document.md` (Chinese). Key concepts:

### Core Philosophy

1. **Tiny CRM**: Zero-input customer management - automatically extracts info from calls
2. **Vibe Marketing**: Emotion-driven communication over feature lists
3. **Sub-1s Cues**: Real-time script suggestions with <1 second response time
4. **RLHF Loop**: Continuous strategy optimization from call feedback

### UI Structure

The app uses a tab-based navigation with 4 main pages:
- **HomePage**: Daily briefing, intent input, smart actions
- **CustomersPage**: Customer list with temperature/emotion indicators
- **ProductsPage**: Product catalog with RAG trigger maps
- **StrategiesPage**: Sales strategy management with A/B testing

Special modals (not in tab bar):
- **ConversationPage**: 3-stage call interface (Preparation → Ongoing → Analyze)
- **SettingsPage**: Automation levels and brand persona

### Automation Levels

- **L2 (Assist)**: Suggestions appear, auto-dismiss after 3s, manual confirmation required
- **L3 (Auto-Pilot)**: Suggestions auto-send after 3s unless canceled (default)
- **L4 (Full AI)**: Instant auto-send, notification only

### Color System (Tailwind)

- Background (dark): `bg-slate-950`
- Primary (cyan): `bg-cyan-500` / `text-cyan-400`
- Warning (amber): `bg-amber-500` / `text-amber-400`
- Success (green): `bg-green-500`
- Danger (red): `bg-red-500`
- Vibe (purple): `bg-purple-500`

Temperature indicators:
- 🔴 Hot: `bg-red-500` (high intent)
- 🟡 Warm: `bg-yellow-500` (nurturing needed)
- 🔵 Cold: `bg-blue-500` (reactivation needed)

### Code Style

**Backend (Python)**:
- Line length: 100 characters (Black + Ruff)
- Type hints: Optional (mypy configured but not strict)
- Import sorting: Ruff (isort-compatible)
- Target: Python 3.12

**Frontend (TypeScript)**:
- ESLint configured with React hooks rules
- Prettier for formatting
- TypeScript strict mode enabled

## Development Workflow

When adding new features:

1. Backend changes: Create new routes in `main.py` or separate modules
2. Frontend changes: Use Vite's hot reload for instant updates
3. Run both servers simultaneously using `make dev`
4. The backend auto-reloads on Python file changes
5. Frontend hot-reloads on save

## Key Data Models (Planned)

Core entities based on design document:

- **Customer**: name, temperature, emotion, preference[], vibeSummary, items[]
- **Product**: name, revenue, turnRate, painPoints[], ragTriggers[], talkTrack
- **Strategy**: name, health, decisionTree[], abTest, automationLevel
- **Conversation**: customerId, strategyId, stage, transcript[], scores
- **RAGTrigger**: keywords[] → response mapping for real-time suggestions

## Testing Strategy

**Backend**:
- pytest with async support (pytest-asyncio)
- httpx for API testing
- Run focused tests with: `uv run pytest path/to/test.py::test_name -v`

**Frontend**:
- Tests not yet configured (placeholder in Makefile)
- Will likely use Vitest when implemented

## Common Patterns

### Backend API Response

```python
# Standard JSON response pattern
@app.get("/endpoint")
async def endpoint():
    return {"key": "value", "status": "success"}
```

### Frontend Component Pattern

```tsx
// Typical component with Tailwind
function Component() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Content */}
    </div>
  )
}
```

### Using cn() utility

```tsx
import { cn } from "@/lib/utils"

// Merge classes with conditional logic
<div className={cn(
  "base-class",
  condition && "conditional-class"
)} />
```

## Important Notes

- The backend uses CORS middleware to allow frontend dev servers
- API base URL in development: `http://localhost:18001`
- Frontend dev server: `http://localhost:5173` (Vite default)
- The design document is in Chinese but contains critical UX specifications
- No database configured yet - start with in-memory or add SQLAlchemy/Prisma as needed
- shadcn/ui components should be added via their CLI: `npx shadcn-ui@latest add [component]`

## MVP Development Priority (Phase 1)

Based on design doc recommendations:

1. **P0**: Customer list + detail pages with temperature/emotion indicators
2. **P0**: Call preparation interface with strategy loading
3. **P0**: Live call interface with real-time transcription + Sub-1s Cues (L3 mode)
4. **P1**: Post-call analysis with scoring cards
5. **P1**: Homepage with daily briefing

Focus on the core call flow: Customer → Preparation → Ongoing Call → Analysis
