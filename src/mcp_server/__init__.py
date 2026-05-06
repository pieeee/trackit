from mcp_server.app import app, run
import mcp_server.tools  # noqa: F401  -- register tools on `app`

__all__ = ["app", "run"]
