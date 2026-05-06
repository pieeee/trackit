# Trackit

A small project / ticket tracker that exposes the same business logic over **two transports**:

- An **HTTP API** (FastAPI) for humans, scripts, and the included SolidJS web UI.
- An **MCP server** (stdio) so AI coding agents like Claude Code can read and write tickets natively, without bolting on an HTTP client.

## Why

Most tickets I open while pair-programming with an agent never make it back into the tracker — because filing them means context-switching to a browser. Trackit is the experiment in fixing that: one local SQLite file, one set of services, two transports. Open the web UI to plan; let the agent file, update, and close tickets through MCP while it works. Same data, same wire format.

It's also a proper template for the dual-transport pattern — the MCP tools are ~6-line adapters over the FastAPI services, so a new endpoint becomes a new tool almost for free.

## Stack

- **Backend** — Python 3.14, FastAPI, SQLAlchemy 2.0, Alembic, SQLite (WAL).
- **Frontend** — SolidJS + Vite + TailwindCSS v4 (in `client/`).
- **MCP** — `mcp` Python SDK / FastMCP, served over stdio.
- **Tooling** — `uv` for Python deps, `bun` for JS deps.

## Prerequisites

- [uv](https://docs.astral.sh/uv/getting-started/installation/) (Python 3.14 will be installed automatically by `uv sync`).
- [bun](https://bun.sh/) (only if you want to run the web UI).
- A POSIX shell. Tested on Linux.

## Setup

```bash
git clone git@github.com:pieeee/trackit.git
cd trackit

# 1. Python deps + virtualenv (uses .python-version → 3.14)
uv sync

# 2. Create the SQLite DB and apply migrations
make migrate

# 3. Run the HTTP API
make run-dev          # FastAPI on http://localhost:8000  (docs at /docs)
```

For the web UI, in a second terminal:

```bash
make client-install   # bun install
make client-dev       # Vite on http://localhost:5173 (proxies /api → :8000)
```

That's the full local loop. Open http://localhost:5173, create a project, file a few tickets.

### Running tests

```bash
make test             # pytest (uses an in-memory SQLite, no migrations needed)
make client-typecheck # tsc --noEmit
make client-e2e       # Playwright smoke
```

## MCP setup

The MCP server is registered as a script entry point — `uv sync` installs it as `trackit-mcp`. You don't run it by hand; an MCP client launches it as a stdio subprocess.

### Claude Code

Add an entry to your MCP client config (path varies by platform — for Claude Code's CLI it's typically `~/.config/claude-code/mcp_servers.json`, or use `claude mcp add` from the CLI):

```json
{
  "mcpServers": {
    "trackit": {
      "command": "uv",
      "args": [
        "run",
        "--directory",
        "/absolute/path/to/trackit",
        "trackit-mcp"
      ]
    }
  }
}
```

Replace `/absolute/path/to/trackit` with where you cloned the repo. Restart the client. Ask "list my trackit projects" — it should hit your local DB and respond with whatever you created via the web UI. Both the FastAPI dev server and the MCP server can run against `trackit.db` simultaneously (SQLite WAL mode is enabled).

### Other MCP clients

Anything that speaks MCP over stdio works. The command and args are the same — point the client at `uv run --directory <repo> trackit-mcp`.

### Inspecting tools manually

```bash
make mcp-inspect      # opens FastMCP's inspector for the tools
```

This is the easiest way to confirm registration and try tool calls outside an agent.

## Make targets

| Target | What it does |
| --- | --- |
| `make run-dev` | FastAPI on :8000 with `--reload`. |
| `make client-dev` | Vite dev server on :5173. |
| `make test` | pytest. |
| `make migrate` | `alembic upgrade head`. |
| `make revision m="message"` | Autogenerate a new Alembic revision. |
| `make downgrade` | Roll back one migration. |
| `make history` / `make current` | Migration introspection. |
| `make mcp-inspect` | Launch the FastMCP inspector. |
| `make client-build` | Production build of the web UI. |
| `make client-typecheck` | `tsc --noEmit`. |
| `make client-e2e` | Playwright tests. |
| `make client-install` | `bun install` inside `client/`. |

## Layout

```
src/         FastAPI app + SQLAlchemy models + MCP server
client/      SolidJS web UI
alembic/     Migrations
tests/       pytest (HTTP + MCP)
makefile     Common dev tasks
```
