# Task Plan: Desktop-First Responsive Layout

## Goal
Convert the AutoSeller UI from mobile-first (max-w-md constrained) to desktop-first with responsive mobile adaptation.

## Current Phase
Phase 1: Layout Infrastructure

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| Desktop: Sidebar navigation | Standard desktop pattern, better space utilization |
| Mobile: Bottom TabBar (existing) | Keep familiar mobile navigation pattern |
| Breakpoint: md (768px) | Standard tablet/desktop breakpoint |
| Max content width: 7xl (1280px) | Prevent excessive line lengths on large screens |
| Desktop sidebar: 240px (w-60) | Standard sidebar width, not too wide |

## Phases

### Phase 1: Layout Infrastructure
- [x] Analyze current components
- [ ] Create Sidebar component for desktop
- [ ] Update Layout.tsx with responsive structure
- [ ] Update TabBar to hide on desktop (md:hidden)
- [ ] Update Header for wider content
- **Status:** in_progress

### Phase 2: Page Updates
- [ ] HomePage: Multi-column grid on desktop
- [ ] CustomersPage: Wider list, better filters
- [ ] ProductsPage: Grid layout improvements
- [ ] StrategiesPage: Grid layout improvements
- **Status:** pending

### Phase 3: Detail Pages
- [ ] CustomerDetailPage: Two-column layout on desktop
- [ ] ProductDetailPage: Two-column layout
- [ ] StrategyDetailPage: Two-column layout
- [ ] Conversation pages: Wider content area
- **Status:** pending

### Phase 4: Testing & Polish
- [ ] Test mobile layout (< 768px)
- [ ] Test tablet layout (768px - 1024px)
- [ ] Test desktop layout (> 1024px)
- [ ] Fix any responsive issues
- **Status:** pending

## Key Changes

### Layout Structure (Desktop)
```
+------------------+--------------------------------+
|    Sidebar       |          Content               |
|    (fixed)       |          (scrollable)          |
|                  |                                |
|  - Logo          |   +------------------------+   |
|  - Navigation    |   |  Header (optional)     |   |
|  - User menu     |   +------------------------+   |
|                  |   |  Page Content          |   |
|                  |   |  (max-w-7xl mx-auto)   |   |
|                  |   +------------------------+   |
+------------------+--------------------------------+
```

### Layout Structure (Mobile)
```
+--------------------------------+
|        Header (optional)       |
+--------------------------------+
|                                |
|        Page Content            |
|        (full width)            |
|                                |
+--------------------------------+
|        TabBar (fixed)          |
+--------------------------------+
```

## Responsive Breakpoints
- `sm`: 640px - Small tablets
- `md`: 768px - Tablets / Small laptops (sidebar appears)
- `lg`: 1024px - Laptops
- `xl`: 1280px - Desktops
- `2xl`: 1536px - Large screens
