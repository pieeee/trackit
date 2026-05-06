def test_create_project_minimal(client):
    r = client.post("/api/projects", json={"name": "Trackit", "prefix": "TRK"})
    assert r.status_code == 201
    data = r.json()
    assert data["name"] == "Trackit"
    assert data["prefix"] == "TRK"
    assert data["description"] is None
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data


def test_create_project_with_description(client):
    r = client.post(
        "/api/projects",
        json={"name": "X", "description": "desc", "prefix": "X"},
    )
    assert r.status_code == 201
    assert r.json()["description"] == "desc"


def test_create_project_missing_required_field(client):
    r = client.post("/api/projects", json={"prefix": "X"})
    assert r.status_code == 422


def test_list_projects_empty(client):
    r = client.get("/api/projects")
    assert r.status_code == 200
    assert r.json() == []


def test_list_projects_returns_all(client):
    client.post("/api/projects", json={"name": "A", "prefix": "A"})
    client.post("/api/projects", json={"name": "B", "prefix": "B"})
    r = client.get("/api/projects")
    assert r.status_code == 200
    assert len(r.json()) == 2


def test_list_projects_pagination(client):
    for i in range(5):
        client.post("/api/projects", json={"name": f"P{i}", "prefix": f"P{i}"})
    r = client.get("/api/projects", params={"skip": 2, "limit": 2})
    assert len(r.json()) == 2


def test_get_project(client, project):
    r = client.get(f"/api/projects/{project['id']}")
    assert r.status_code == 200
    assert r.json()["id"] == project["id"]


def test_get_project_not_found(client):
    assert client.get("/api/projects/9999").status_code == 404


def test_patch_project_partial_update(client, project):
    r = client.patch(
        f"/api/projects/{project['id']}", json={"name": "renamed"}
    )
    assert r.status_code == 200
    data = r.json()
    assert data["name"] == "renamed"
    assert data["prefix"] == project["prefix"]


def test_patch_project_unknown_field_ignored(client, project):
    r = client.patch(
        f"/api/projects/{project['id']}",
        json={"name": "renamed", "junk": "ignored"},
    )
    assert r.status_code == 200
    assert "junk" not in r.json()


def test_patch_project_not_found(client):
    assert client.patch("/api/projects/9999", json={"name": "x"}).status_code == 404


def test_delete_project_soft_deletes(client, project):
    assert client.delete(f"/api/projects/{project['id']}").status_code == 204
    assert client.get(f"/api/projects/{project['id']}").status_code == 404
    assert client.get("/api/projects").json() == []


def test_delete_project_idempotent_returns_404(client, project):
    client.delete(f"/api/projects/{project['id']}")
    assert client.delete(f"/api/projects/{project['id']}").status_code == 404


def test_delete_project_not_found(client):
    assert client.delete("/api/projects/9999").status_code == 404


def test_create_project_duplicate_prefix_returns_409(client):
    client.post("/api/projects", json={"name": "A", "prefix": "DUP"})
    r = client.post("/api/projects", json={"name": "B", "prefix": "DUP"})
    assert r.status_code == 409
    assert "DUP" in r.json()["detail"]


def test_patch_project_to_existing_prefix_returns_409(client):
    client.post("/api/projects", json={"name": "A", "prefix": "AAA"})
    p2 = client.post(
        "/api/projects", json={"name": "B", "prefix": "BBB"}
    ).json()
    r = client.patch(f"/api/projects/{p2['id']}", json={"prefix": "AAA"})
    assert r.status_code == 409


def test_patch_project_to_same_prefix_is_noop(client, project):
    r = client.patch(
        f"/api/projects/{project['id']}", json={"prefix": project["prefix"]}
    )
    assert r.status_code == 200
    assert r.json()["prefix"] == project["prefix"]


def test_delete_project_cascades_to_tickets(client, project):
    t = client.post(
        "/api/tickets",
        json={"title": "child", "project_id": project["id"]},
    ).json()
    client.delete(f"/api/projects/{project['id']}")
    assert client.get(f"/api/tickets/{t['id']}").status_code == 404
    assert client.get("/api/tickets").json() == []


def test_delete_project_cascades_to_tags(client, project, tag):
    client.delete(f"/api/projects/{project['id']}")
    assert client.get(f"/api/project-tags/{tag['id']}").status_code == 404
    assert client.get("/api/project-tags").json() == []


def test_delete_project_does_not_touch_other_projects_children(
    client, project, other_project
):
    keep = client.post(
        "/api/tickets",
        json={"title": "keep", "project_id": other_project["id"]},
    ).json()
    client.delete(f"/api/projects/{project['id']}")
    assert client.get(f"/api/tickets/{keep['id']}").status_code == 200
