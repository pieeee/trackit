import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import models  # noqa: F401  -- register tables on Base.metadata
from db import Base, get_db
from main import app


@pytest.fixture
def engine():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    yield engine
    Base.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture
def client(engine):
    TestSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_get_db():
        session = TestSession()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def mcp_session(engine, monkeypatch):
    """Bind mcp_server's session_scope to the test in-memory engine."""
    import mcp_server._session as session_mod

    TestSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    monkeypatch.setattr(session_mod, "SessionLocal", TestSession)
    yield


@pytest.fixture
def project(client):
    return client.post(
        "/api/projects", json={"name": "Trackit", "prefix": "TRK"}
    ).json()


@pytest.fixture
def other_project(client):
    return client.post(
        "/api/projects", json={"name": "Other", "prefix": "OTH"}
    ).json()


@pytest.fixture
def tag(client, project):
    return client.post(
        "/api/project-tags",
        json={"project_id": project["id"], "tag": "bug"},
    ).json()
