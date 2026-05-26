.PHONY: dev dev-backend dev-frontend install lint test typegen clean

# Development
dev:
	@echo "Starting backend and frontend..."
	@make -j2 dev-backend dev-frontend

dev-backend:
	cd backend && uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-frontend:
	cd frontend && npm run dev

# Installation
install:
	cd backend && uv sync --all-extras
	cd frontend && npm install

# Linting
lint:
	cd backend && uv run black . && uv run ruff check --fix .
	cd frontend && npm run lint

# Testing
test:
	cd backend && uv run pytest

# Type generation
typegen:
	cd frontend && node scripts/generate-types.mjs

# Cleanup
clean:
	rm -rf backend/.venv backend/__pycache__ backend/app/__pycache__
	rm -rf frontend/node_modules frontend/.next
