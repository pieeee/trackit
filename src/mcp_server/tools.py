from typing import Any

from api.project_tags import service as project_tags_service
from api.project_tags.schema import (
    ProjectTagCreate,
    ProjectTagRead,
    ProjectTagUpdate,
)
from api.projects import service as projects_service
from api.projects.schema import ProjectCreate, ProjectRead, ProjectUpdate
from api.tickets import service as tickets_service
from api.tickets.schema import TicketCreate, TicketRead, TicketUpdate
from mcp_server._errors import translate_http_errors
from mcp_server._session import session_scope
from mcp_server.app import app
from models.enums import Priority, Status


def _strip_none(d: dict[str, Any]) -> dict[str, Any]:
    return {k: v for k, v in d.items() if v is not None}


# === Projects ===


@app.tool()
def list_projects(skip: int = 0, limit: int = 100) -> list[dict]:
    """List all projects (excludes soft-deleted)."""
    with session_scope() as db, translate_http_errors():
        projects = projects_service.list_all(db, skip=skip, limit=limit)
        return [
            ProjectRead.model_validate(p).model_dump(mode="json")
            for p in projects
        ]


@app.tool()
def get_project(project_id: int) -> dict:
    """Get a single project by ID."""
    with session_scope() as db, translate_http_errors():
        project = projects_service.get(db, project_id)
        if project is None:
            raise ValueError(f"Project {project_id} not found")
        return ProjectRead.model_validate(project).model_dump(mode="json")


@app.tool()
def create_project(
    name: str, prefix: str, description: str | None = None
) -> dict:
    """Create a new project. `prefix` must be globally unique (e.g. 'TRK')."""
    with session_scope() as db, translate_http_errors():
        project = projects_service.create(
            db,
            ProjectCreate(name=name, prefix=prefix, description=description),
        )
        return ProjectRead.model_validate(project).model_dump(mode="json")


@app.tool()
def update_project(
    project_id: int,
    name: str | None = None,
    prefix: str | None = None,
    description: str | None = None,
) -> dict:
    """Update a project. Only the fields you pass are changed; pass None to leave a field alone."""
    with session_scope() as db, translate_http_errors():
        fields = _strip_none(
            {"name": name, "prefix": prefix, "description": description}
        )
        project = projects_service.update(
            db, project_id, ProjectUpdate(**fields)
        )
        if project is None:
            raise ValueError(f"Project {project_id} not found")
        return ProjectRead.model_validate(project).model_dump(mode="json")


@app.tool()
def delete_project(project_id: int) -> dict:
    """Soft-delete a project. Cascades to all of its tickets and tags."""
    with session_scope() as db, translate_http_errors():
        if not projects_service.delete(db, project_id):
            raise ValueError(f"Project {project_id} not found")
        return {"deleted": True, "project_id": project_id}


# === Project tags ===


@app.tool()
def list_project_tags(
    project_id: int | None = None, skip: int = 0, limit: int = 100
) -> list[dict]:
    """List tags. Pass project_id to filter to one project."""
    with session_scope() as db, translate_http_errors():
        tags = project_tags_service.list_all(
            db, project_id=project_id, skip=skip, limit=limit
        )
        return [
            ProjectTagRead.model_validate(t).model_dump(mode="json")
            for t in tags
        ]


@app.tool()
def get_project_tag(tag_id: int) -> dict:
    """Get a single project tag by ID."""
    with session_scope() as db, translate_http_errors():
        tag = project_tags_service.get(db, tag_id)
        if tag is None:
            raise ValueError(f"Tag {tag_id} not found")
        return ProjectTagRead.model_validate(tag).model_dump(mode="json")


@app.tool()
def create_project_tag(project_id: int, tag: str) -> dict:
    """Create a tag scoped to a project. The same tag string may exist in multiple projects."""
    with session_scope() as db, translate_http_errors():
        created = project_tags_service.create(
            db, ProjectTagCreate(project_id=project_id, tag=tag)
        )
        return ProjectTagRead.model_validate(created).model_dump(mode="json")


@app.tool()
def update_project_tag(tag_id: int, tag: str) -> dict:
    """Rename a tag."""
    with session_scope() as db, translate_http_errors():
        updated = project_tags_service.update(
            db, tag_id, ProjectTagUpdate(tag=tag)
        )
        if updated is None:
            raise ValueError(f"Tag {tag_id} not found")
        return ProjectTagRead.model_validate(updated).model_dump(mode="json")


@app.tool()
def delete_project_tag(tag_id: int) -> dict:
    """Soft-delete a tag."""
    with session_scope() as db, translate_http_errors():
        if not project_tags_service.delete(db, tag_id):
            raise ValueError(f"Tag {tag_id} not found")
        return {"deleted": True, "tag_id": tag_id}


# === Tickets ===


@app.tool()
def list_tickets(
    project_id: int | None = None,
    status: Status | None = None,
    priority: Priority | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[dict]:
    """List tickets. Filter by project_id, status, and/or priority."""
    with session_scope() as db, translate_http_errors():
        tickets = tickets_service.list_all(
            db,
            project_id=project_id,
            status_=status,
            priority=priority,
            skip=skip,
            limit=limit,
        )
        return [
            TicketRead.model_validate(t).model_dump(mode="json")
            for t in tickets
        ]


@app.tool()
def get_ticket(ticket_id: int) -> dict:
    """Get a single ticket with its tags and blockers."""
    with session_scope() as db, translate_http_errors():
        ticket = tickets_service.get(db, ticket_id)
        if ticket is None:
            raise ValueError(f"Ticket {ticket_id} not found")
        return TicketRead.model_validate(ticket).model_dump(mode="json")


@app.tool()
def create_ticket(
    title: str,
    project_id: int,
    description: str | None = None,
    status: Status = Status.TODO,
    priority: Priority = Priority.MEDIUM,
    tag_ids: list[int] | None = None,
    blocker_ids: list[int] | None = None,
) -> dict:
    """Create a ticket in a project.

    Tags must belong to the same project — use list_project_tags(project_id=...)
    to find valid tag IDs. Blockers must be live tickets (passing a soft-deleted
    ticket id will fail).
    """
    with session_scope() as db, translate_http_errors():
        ticket = tickets_service.create(
            db,
            TicketCreate(
                title=title,
                project_id=project_id,
                description=description,
                status=status,
                priority=priority,
                tag_ids=tag_ids or [],
                blocker_ids=blocker_ids or [],
            ),
        )
        return TicketRead.model_validate(ticket).model_dump(mode="json")


@app.tool()
def update_ticket(
    ticket_id: int,
    title: str | None = None,
    description: str | None = None,
    status: Status | None = None,
    priority: Priority | None = None,
) -> dict:
    """Update scalar fields on a ticket.

    For tags use set_ticket_tags; for blockers use set_ticket_blockers.
    Only the fields you pass are changed; passing None leaves a field alone.
    """
    with session_scope() as db, translate_http_errors():
        fields = _strip_none(
            {
                "title": title,
                "description": description,
                "status": status,
                "priority": priority,
            }
        )
        ticket = tickets_service.update(
            db, ticket_id, TicketUpdate(**fields)
        )
        if ticket is None:
            raise ValueError(f"Ticket {ticket_id} not found")
        return TicketRead.model_validate(ticket).model_dump(mode="json")


@app.tool()
def set_ticket_tags(ticket_id: int, tag_ids: list[int]) -> dict:
    """Replace the ticket's tag set with the given tag IDs. Pass [] to clear all tags.

    Tags must belong to the ticket's own project.
    """
    with session_scope() as db, translate_http_errors():
        ticket = tickets_service.update(
            db, ticket_id, TicketUpdate(tag_ids=tag_ids)
        )
        if ticket is None:
            raise ValueError(f"Ticket {ticket_id} not found")
        return TicketRead.model_validate(ticket).model_dump(mode="json")


@app.tool()
def set_ticket_blockers(ticket_id: int, blocker_ids: list[int]) -> dict:
    """Replace the ticket's blockers with the given ticket IDs. Pass [] to clear.

    A ticket cannot block itself.
    """
    with session_scope() as db, translate_http_errors():
        ticket = tickets_service.update(
            db, ticket_id, TicketUpdate(blocker_ids=blocker_ids)
        )
        if ticket is None:
            raise ValueError(f"Ticket {ticket_id} not found")
        return TicketRead.model_validate(ticket).model_dump(mode="json")


@app.tool()
def delete_ticket(ticket_id: int) -> dict:
    """Soft-delete a ticket."""
    with session_scope() as db, translate_http_errors():
        if not tickets_service.delete(db, ticket_id):
            raise ValueError(f"Ticket {ticket_id} not found")
        return {"deleted": True, "ticket_id": ticket_id}
