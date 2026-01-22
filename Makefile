.PHONY: help install install-backend install-frontend dev dev-backend dev-frontend build build-backend build-frontend test test-backend test-frontend lint lint-backend lint-frontend clean clean-backend clean-frontend

# Default target
help:
	@echo "AutoSeller Makefile Commands:"
	@echo ""
	@echo "Installation:"
	@echo "  make install              - Install all dependencies (backend + frontend)"
	@echo "  make install-backend      - Install backend dependencies only"
	@echo "  make install-frontend     - Install frontend dependencies only"
	@echo ""
	@echo "Development:"
	@echo "  make dev                  - Start both backend and frontend dev servers"
	@echo "  make dev-backend          - Start backend dev server only"
	@echo "  make dev-frontend         - Start frontend dev server only"
	@echo ""
	@echo "Build:"
	@echo "  make build                - Build both backend and frontend"
	@echo "  make build-backend        - Build backend only"
	@echo "  make build-frontend       - Build frontend only"
	@echo ""
	@echo "Testing:"
	@echo "  make test                 - Run all tests"
	@echo "  make test-backend         - Run backend tests only"
	@echo "  make test-frontend        - Run frontend tests only"
	@echo ""
	@echo "Linting:"
	@echo "  make lint                 - Lint all code"
	@echo "  make lint-backend         - Lint backend code only"
	@echo "  make lint-frontend        - Lint frontend code only"
	@echo ""
	@echo "Clean:"
	@echo "  make clean                - Clean all build artifacts and dependencies"
	@echo "  make clean-backend        - Clean backend artifacts only"
	@echo "  make clean-frontend       - Clean frontend artifacts only"

# Installation
install: install-backend install-frontend

install-backend:
	@echo "Installing backend dependencies..."
	cd autoseller && uv sync

install-frontend:
	@echo "Installing frontend dependencies..."
	cd autoseller_web && npm install

# Development
dev:
	@echo "Starting both backend and frontend dev servers..."
	@echo "Backend will run on http://localhost:18001"
	@echo "Frontend will run on http://localhost:5173"
	@make -j2 dev-backend dev-frontend

dev-backend:
	@echo "Starting backend dev server..."
	cd autoseller && uv run uvicorn main:app --reload --host 0.0.0.0 --port 18001

dev-frontend:
	@echo "Starting frontend dev server..."
	cd autoseller_web && npm run dev

# Build
build: build-backend build-frontend

build-backend:
	@echo "Building backend..."
	cd autoseller && uv build

build-frontend:
	@echo "Building frontend..."
	cd autoseller_web && npm run build

# Testing
test: test-backend test-frontend

test-backend:
	@echo "Running backend tests..."
	cd autoseller && uv run pytest

test-frontend:
	@echo "Running frontend tests..."
	@echo "Frontend tests not configured yet"

# Linting
lint: lint-backend lint-frontend

lint-backend:
	@echo "Linting backend code..."
	cd autoseller && uv run ruff check . && uv run black --check . && uv run mypy .

lint-frontend:
	@echo "Linting frontend code..."
	cd autoseller_web && npm run lint

# Clean
clean: clean-backend clean-frontend

clean-backend:
	@echo "Cleaning backend artifacts..."
	cd autoseller && rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache dist *.egg-info
	@echo "To remove virtual environment, run: cd autoseller && rm -rf .venv"

clean-frontend:
	@echo "Cleaning frontend artifacts..."
	cd autoseller_web && rm -rf node_modules dist .vite
	@echo "Frontend dependencies and build artifacts removed"
