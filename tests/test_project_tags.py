def test_create_tag(client, project):
    r = client.post(
        "/api/project-tags",
        json={"project_id": project["id"], "tag": "bug"},
    )
    assert r.status_code == 201
    data = r.json()
    assert data["tag"] == "bug"
    assert data["project_id"] == project["id"]
    assert "created_at" in data


def test_create_tag_missing_field(client, project):
    r = client.post("/api/project-tags", json={"project_id": project["id"]})
    assert r.status_code == 422


def test_create_tag_for_unknown_project(client):
    r = client.post(
        "/api/project-tags", json={"project_id": 9999, "tag": "bug"}
    )
    assert r.status_code == 400
    assert "9999" in r.json()["detail"]


def test_create_tag_for_soft_deleted_project(client, project):
    client.delete(f"/api/projects/{project['id']}")
    r = client.post(
        "/api/project-tags",
        json={"project_id": project["id"], "tag": "bug"},
    )
    assert r.status_code == 400


def test_same_tag_string_in_two_projects_allowed(
    client, project, other_project
):
    r1 = client.post(
        "/api/project-tags",
        json={"project_id": project["id"], "tag": "bug"},
    )
    r2 = client.post(
        "/api/project-tags",
        json={"project_id": other_project["id"], "tag": "bug"},
    )
    assert r1.status_code == 201
    assert r2.status_code == 201
    assert r1.json()["id"] != r2.json()["id"]


def test_duplicate_tag_in_same_project_allowed(client, project):
    """No unique constraint — duplicate tags within a project are accepted."""
    r1 = client.post(
        "/api/project-tags",
        json={"project_id": project["id"], "tag": "bug"},
    )
    r2 = client.post(
        "/api/project-tags",
        json={"project_id": project["id"], "tag": "bug"},
    )
    assert r1.status_code == 201
    assert r2.status_code == 201


def test_list_tags(client, project):
    client.post(
        "/api/project-tags", json={"project_id": project["id"], "tag": "a"}
    )
    client.post(
        "/api/project-tags", json={"project_id": project["id"], "tag": "b"}
    )
    r = client.get("/api/project-tags")
    assert r.status_code == 200
    assert len(r.json()) == 2


def test_list_tags_filter_by_project(client, project, other_project):
    client.post(
        "/api/project-tags", json={"project_id": project["id"], "tag": "a"}
    )
    client.post(
        "/api/project-tags",
        json={"project_id": other_project["id"], "tag": "b"},
    )
    r = client.get("/api/project-tags", params={"project_id": project["id"]})
    assert len(r.json()) == 1
    assert r.json()[0]["tag"] == "a"


def test_get_tag(client, tag):
    r = client.get(f"/api/project-tags/{tag['id']}")
    assert r.status_code == 200
    assert r.json()["id"] == tag["id"]


def test_get_tag_not_found(client):
    assert client.get("/api/project-tags/9999").status_code == 404


def test_patch_tag(client, tag):
    r = client.patch(
        f"/api/project-tags/{tag['id']}", json={"tag": "feature"}
    )
    assert r.status_code == 200
    assert r.json()["tag"] == "feature"


def test_patch_tag_omitted_field_unchanged(client, tag):
    r = client.patch(f"/api/project-tags/{tag['id']}", json={})
    assert r.status_code == 200
    assert r.json()["tag"] == tag["tag"]


def test_patch_tag_not_found(client):
    assert client.patch("/api/project-tags/9999", json={"tag": "x"}).status_code == 404


def test_delete_tag_soft_deletes(client, tag):
    assert client.delete(f"/api/project-tags/{tag['id']}").status_code == 204
    assert client.get(f"/api/project-tags/{tag['id']}").status_code == 404
    assert client.get("/api/project-tags").json() == []


def test_delete_tag_not_found(client):
    assert client.delete("/api/project-tags/9999").status_code == 404
