import logging
import sys

from mcp.server.fastmcp import FastMCP

app = FastMCP("trackit")


def run() -> None:
    logging.basicConfig(stream=sys.stderr, level=logging.INFO)
    app.run(transport="stdio")
