def _new_ticket(client, project, **overrides):
    body = {"title": "ticket", "project_id": project["id"], **overrides}
    return client.post("/api/tickets", json=body).json()


def test_create_ticket_minimal(client, project):
    r = client.post(
        "/api/tickets", json={"title": "t", "project_id": project["id"]}
    )
    assert r.status_code == 201
    data = r.json()
    assert data["title"] == "t"
    assert data["description"] is None
    assert data["status"] == "todo"
    assert data["priority"] == "medium"
    assert data["project_id"] == project["id"]
    assert data["tags"] == []
    assert data["blockers"] == []


def test_create_ticket_full(client, project, tag):
    blocker = _new_ticket(client, project, title="blocker")
    r = client.post(
        "/api/tickets",
        json={
            "title": "main",
            "description": "desc",
            "status": "in-progress",
            "priority": "high",
            "project_id": project["id"],
            "tag_ids": [tag["id"]],
            "blocker_ids": [blocker["id"]],
        },
    )
    assert r.status_code == 201
    data = r.json()
    assert data["status"] == "in-progress"
    assert data["priority"] == "high"
    assert data["tags"] == [{"id": tag["id"], "tag": "bug"}]
    assert data["blockers"] == [{"id": blocker["id"], "title": "blocker"}]


def test_create_ticket_for_unknown_project(client):
    r = client.post("/api/tickets", json={"title": "t", "project_id": 9999})
    assert r.status_code == 400


def test_create_ticket_invalid_status_enum(client, project):
    r = client.post(
        "/api/tickets",
        json={"title": "t", "project_id": project["id"], "status": "wrong"},
    )
    assert r.status_code == 422


def test_create_ticket_invalid_priority_enum(client, project):
    r = client.post(
        "/api/tickets",
        json={"title": "t", "project_id": project["id"], "priority": "huge"},
    )
    assert r.status_code == 422


def test_create_ticket_with_unknown_tag(client, project):
    r = client.post(
        "/api/tickets",
        json={"title": "t", "project_id": project["id"], "tag_ids": [9999]},
    )
    assert r.status_code == 400
    assert "9999" in r.json()["detail"]


def test_create_ticket_with_unknown_blocker(client, project):
    r = client.post(
        "/api/tickets",
        json={
            "title": "t",
            "project_id": project["id"],
            "blocker_ids": [9999],
        },
    )
    assert r.status_code == 400


def test_create_ticket_with_cross_project_tag_rejected(
    client, project, other_project, tag
):
    """`tag` belongs to `project`; creating a ticket in `other_project` with it must 400."""
    r = client.post(
        "/api/tickets",
        json={
            "title": "t",
            "project_id": other_project["id"],
            "tag_ids": [tag["id"]],
        },
    )
    assert r.status_code == 400
    assert "do not belong to project" in r.json()["detail"]


def test_list_tickets_empty(client):
    assert client.get("/api/tickets").json() == []


def test_list_tickets_returns_all(client, project):
    for i in range(3):
        _new_ticket(client, project, title=f"t{i}")
    r = client.get("/api/tickets")
    assert len(r.json()) == 3


def test_list_tickets_filter_by_project(client, project, other_project):
    _new_ticket(client, project, title="a")
    _new_ticket(client, other_project, title="b")
    r = client.get("/api/tickets", params={"project_id": project["id"]})
    assert len(r.json()) == 1
    assert r.json()[0]["title"] == "a"


def test_list_tickets_filter_by_status(client, project):
    _new_ticket(client, project, title="a")
    _new_ticket(client, project, title="b", status="done")
    r = client.get("/api/tickets", params={"status_filter": "done"})
    assert len(r.json()) == 1
    assert r.json()[0]["title"] == "b"


def test_list_tickets_filter_by_priority(client, project):
    _new_ticket(client, project, title="a", priority="high")
    _new_ticket(client, project, title="b")
    r = client.get("/api/tickets", params={"priority": "high"})
    assert len(r.json()) == 1
    assert r.json()[0]["title"] == "a"


def test_list_tickets_combined_filters(client, project, other_project):
    _new_ticket(client, project, title="match", status="done", priority="high")
    _new_ticket(client, project, title="wrong status", priority="high")
    _new_ticket(client, project, title="wrong priority", status="done")
    _new_ticket(client, other_project, title="wrong project", status="done", priority="high")
    r = client.get(
        "/api/tickets",
        params={
            "project_id": project["id"],
            "status_filter": "done",
            "priority": "high",
        },
    )
    assert len(r.json()) == 1
    assert r.json()[0]["title"] == "match"


def test_get_ticket(client, project):
    t = _new_ticket(client, project)
    r = client.get(f"/api/tickets/{t['id']}")
    assert r.status_code == 200
    assert r.json()["id"] == t["id"]


def test_get_ticket_not_found(client):
    assert client.get("/api/tickets/9999").status_code == 404


def test_patch_ticket_scalar_fields(client, project):
    t = _new_ticket(client, project)
    r = client.patch(
        f"/api/tickets/{t['id']}",
        json={"title": "renamed", "status": "done"},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["title"] == "renamed"
    assert data["status"] == "done"
    assert data["priority"] == "medium"  # unchanged


def test_patch_ticket_replace_tags(client, project, tag):
    t = _new_ticket(client, project)
    r = client.patch(
        f"/api/tickets/{t['id']}", json={"tag_ids": [tag["id"]]}
    )
    assert r.status_code == 200
    assert r.json()["tags"] == [{"id": tag["id"], "tag": "bug"}]


def test_patch_ticket_clear_tags_with_empty_list(client, project, tag):
    t = _new_ticket(client, project, tag_ids=[tag["id"]])
    r = client.patch(f"/api/tickets/{t['id']}", json={"tag_ids": []})
    assert r.json()["tags"] == []


def test_patch_ticket_omitting_tags_keeps_them(client, project, tag):
    t = _new_ticket(client, project, tag_ids=[tag["id"]])
    r = client.patch(f"/api/tickets/{t['id']}", json={"title": "renamed"})
    assert r.json()["tags"] == [{"id": tag["id"], "tag": "bug"}]


def test_patch_ticket_cross_project_tag_rejected(
    client, project, other_project
):
    foreign_tag = client.post(
        "/api/project-tags",
        json={"project_id": other_project["id"], "tag": "x"},
    ).json()
    t = _new_ticket(client, project)
    r = client.patch(
        f"/api/tickets/{t['id']}", json={"tag_ids": [foreign_tag["id"]]}
    )
    assert r.status_code == 400


def test_patch_ticket_self_block_rejected(client, project):
    t = _new_ticket(client, project)
    r = client.patch(f"/api/tickets/{t['id']}", json={"blocker_ids": [t["id"]]})
    assert r.status_code == 400
    assert "cannot block itself" in r.json()["detail"]


def test_patch_ticket_replace_blockers(client, project):
    t = _new_ticket(client, project, title="main")
    b1 = _new_ticket(client, project, title="b1")
    b2 = _new_ticket(client, project, title="b2")
    r = client.patch(
        f"/api/tickets/{t['id']}",
        json={"blocker_ids": [b1["id"], b2["id"]]},
    )
    assert r.status_code == 200
    blocker_ids = sorted(b["id"] for b in r.json()["blockers"])
    assert blocker_ids == sorted([b1["id"], b2["id"]])


def test_patch_ticket_clear_blockers(client, project):
    b = _new_ticket(client, project, title="b")
    t = _new_ticket(client, project, blocker_ids=[b["id"]])
    r = client.patch(f"/api/tickets/{t['id']}", json={"blocker_ids": []})
    assert r.json()["blockers"] == []


def test_patch_ticket_not_found(client):
    assert (
        client.patch("/api/tickets/9999", json={"title": "x"}).status_code == 404
    )


def test_delete_ticket_soft_deletes(client, project):
    t = _new_ticket(client, project)
    assert client.delete(f"/api/tickets/{t['id']}").status_code == 204
    assert client.get(f"/api/tickets/{t['id']}").status_code == 404
    assert client.get("/api/tickets").json() == []


def test_delete_ticket_not_found(client):
    assert client.delete("/api/tickets/9999").status_code == 404


def test_soft_deleted_ticket_unavailable_as_blocker(client, project):
    deleted = _new_ticket(client, project, title="ghost")
    client.delete(f"/api/tickets/{deleted['id']}")
    r = client.post(
        "/api/tickets",
        json={
            "title": "main",
            "project_id": project["id"],
            "blocker_ids": [deleted["id"]],
        },
    )
    assert r.status_code == 400


def test_soft_deleted_tag_unavailable_for_assignment(client, project, tag):
    client.delete(f"/api/project-tags/{tag['id']}")
    r = client.post(
        "/api/tickets",
        json={
            "title": "t",
            "project_id": project["id"],
            "tag_ids": [tag["id"]],
        },
    )
    assert r.status_code == 400
