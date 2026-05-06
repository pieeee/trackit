.PHONY: run-dev migrate revision downgrade history current test mcp-inspect \
        client-dev client-build client-typecheck client-install client-e2e

run-dev:
	uv run uvicorn --app-dir src main:app --reload --port 8000

test:
	uv run pytest

# --- Frontend (client/) ---
client-install:
	cd client && bun install

client-dev:
	cd client && bun run dev

client-build:
	cd client && bun run build

client-typecheck:
	cd client && bun run typecheck

client-e2e:
	cd client && bun run test:e2e

mcp-inspect:
	uv run mcp dev src/mcp_server/app.py

migrate:
	uv run alembic upgrade head

revision:
	uv run alembic revision --autogenerate -m "$(m)"

downgrade:
	uv run alembic downgrade -1

history:
	uv run alembic history

current:
	uv run alembic current
