import asyncio

import pytest

from mcp_server import app
from mcp_server.tools import (
    create_project,
    create_project_tag,
    create_ticket,
    delete_project,
    get_project,
    list_projects,
    list_tickets,
    set_ticket_blockers,
    set_ticket_tags,
    update_ticket,
)


EXPECTED_TOOLS = {
    "list_projects",
    "get_project",
    "create_project",
    "update_project",
    "delete_project",
    "list_project_tags",
    "get_project_tag",
    "create_project_tag",
    "update_project_tag",
    "delete_project_tag",
    "list_tickets",
    "get_ticket",
    "create_ticket",
    "update_ticket",
    "set_ticket_tags",
    "set_ticket_blockers",
    "delete_ticket",
}


def test_seventeen_tools_registered():
    tools = asyncio.run(app.list_tools())
    assert {t.name for t in tools} == EXPECTED_TOOLS


def test_create_then_list_project(mcp_session):
    p = create_project(name="Trackit", prefix="TRK")
    assert p["prefix"] == "TRK"
    assert p["name"] == "Trackit"

    rows = list_projects()
    assert len(rows) == 1
    assert rows[0]["id"] == p["id"]


def test_create_ticket_with_tag(mcp_session):
    p = create_project(name="P", prefix="P")
    tag = create_project_tag(project_id=p["id"], tag="bug")
    ticket = create_ticket(
        title="t", project_id=p["id"], tag_ids=[tag["id"]]
    )
    assert ticket["status"] == "todo"
    assert ticket["priority"] == "medium"
    assert ticket["tags"] == [{"id": tag["id"], "tag": "bug"}]


def test_create_ticket_with_cross_project_tag_raises(mcp_session):
    p1 = create_project(name="P1", prefix="P1")
    p2 = create_project(name="P2", prefix="P2")
    foreign = create_project_tag(project_id=p1["id"], tag="bug")
    with pytest.raises(ValueError, match="do not belong to project"):
        create_ticket(
            title="t", project_id=p2["id"], tag_ids=[foreign["id"]]
        )


def test_get_project_not_found_raises(mcp_session):
    with pytest.raises(ValueError, match="Project 9999 not found"):
        get_project(project_id=9999)


def test_set_ticket_tags_and_clear(mcp_session):
    p = create_project(name="P", prefix="P")
    tag = create_project_tag(project_id=p["id"], tag="bug")
    t = create_ticket(title="t", project_id=p["id"])

    after_set = set_ticket_tags(ticket_id=t["id"], tag_ids=[tag["id"]])
    assert after_set["tags"] == [{"id": tag["id"], "tag": "bug"}]

    after_clear = set_ticket_tags(ticket_id=t["id"], tag_ids=[])
    assert after_clear["tags"] == []


def test_update_ticket_does_not_touch_tags(mcp_session):
    p = create_project(name="P", prefix="P")
    tag = create_project_tag(project_id=p["id"], tag="bug")
    t = create_ticket(title="t", project_id=p["id"], tag_ids=[tag["id"]])

    after = update_ticket(ticket_id=t["id"], status="done")
    assert after["status"] == "done"
    assert after["tags"] == [{"id": tag["id"], "tag": "bug"}]


def test_set_ticket_blockers_self_block_raises(mcp_session):
    p = create_project(name="P", prefix="P")
    t = create_ticket(title="t", project_id=p["id"])
    with pytest.raises(ValueError, match="cannot block itself"):
        set_ticket_blockers(ticket_id=t["id"], blocker_ids=[t["id"]])


def test_delete_project_cascades_to_tickets(mcp_session):
    p = create_project(name="P", prefix="P")
    create_ticket(title="t", project_id=p["id"])
    delete_project(project_id=p["id"])
    assert list_tickets(project_id=p["id"]) == []
