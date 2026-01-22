"""FastAPI application entry point for AutoSeller"""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from autoseller.routers import (
    customers_router,
    products_router,
    strategies_router,
    conversations_router,
    dashboard_router,
    personas_router,
    config_router,
    agent_router,
)
from autoseller.db import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager - initialize database on startup"""
    from pathlib import Path

    # Initialize database tables
    await init_db()

    # Check if database needs seeding (first run)
    # Use project root directory for database file
    project_root = Path(__file__).parent.parent
    db_path = project_root / "autoseller.db"
    if not db_path.exists() or db_path.stat().st_size < 1000:
        from autoseller.db.seed import run_seed
        await run_seed()

    yield

app = FastAPI(
    title="AutoSeller API",
    description="Agent-Native Sales Management System API",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default port
        "http://localhost:3000",  # Alternative dev port
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(customers_router)
app.include_router(products_router)
app.include_router(strategies_router)
app.include_router(conversations_router)
app.include_router(dashboard_router)
app.include_router(personas_router)
app.include_router(config_router)
app.include_router(agent_router)


@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "name": "AutoSeller API",
        "version": "0.1.0",
        "description": "Agent-Native Sales Management System",
        "docs": "/docs",
        "endpoints": {
            "customers": "/customers",
            "products": "/products",
            "strategies": "/strategies",
            "conversations": "/conversations",
            "dashboard": "/dashboard",
            "agent": "/agent",
        },
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy", "service": "autoseller-api"}
