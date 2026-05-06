from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from models import Project, ProjectTag, Ticket
from models.enums import Priority, Status

from .schema import TicketCreate, TicketUpdate


def _project_exists(db: Session, project_id: int) -> bool:
    stmt = select(Project.id).where(
        Project.id == project_id, Project.deleted_at.is_(None)
    )
    return db.scalar(stmt) is not None


def _resolve_tags(
    db: Session, tag_ids: list[int], project_id: int
) -> list[ProjectTag]:
    if not tag_ids:
        return []
    tags = list(
        db.scalars(
            select(ProjectTag).where(
                ProjectTag.id.in_(tag_ids), ProjectTag.deleted_at.is_(None)
            )
        )
    )
    missing = set(tag_ids) - {t.id for t in tags}
    if missing:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, f"Tags not found: {sorted(missing)}"
        )
    cross_project = [t.id for t in tags if t.project_id != project_id]
    if cross_project:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Tags {cross_project} do not belong to project {project_id}",
        )
    return tags


def _resolve_blockers(
    db: Session, blocker_ids: list[int], self_id: int | None
) -> list[Ticket]:
    if not blocker_ids:
        return []
    if self_id is not None and self_id in blocker_ids:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, "A ticket cannot block itself"
        )
    blockers = list(
        db.scalars(
            select(Ticket).where(
                Ticket.id.in_(blocker_ids), Ticket.deleted_at.is_(None)
            )
        )
    )
    missing = set(blocker_ids) - {t.id for t in blockers}
    if missing:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Blocker tickets not found: {sorted(missing)}",
        )
    return blockers


def _with_relations(stmt):
    return stmt.options(
        selectinload(Ticket.tags), selectinload(Ticket.blockers)
    )


def create(db: Session, data: TicketCreate) -> Ticket:
    if not _project_exists(db, data.project_id):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, f"Project {data.project_id} not found"
        )
    tags = _resolve_tags(db, data.tag_ids, data.project_id)
    blockers = _resolve_blockers(db, data.blocker_ids, self_id=None)

    ticket = Ticket(
        title=data.title,
        description=data.description,
        status=data.status,
        priority=data.priority,
        project_id=data.project_id,
        tags=tags,
        blockers=blockers,
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


def get(db: Session, ticket_id: int) -> Ticket | None:
    stmt = _with_relations(
        select(Ticket).where(
            Ticket.id == ticket_id, Ticket.deleted_at.is_(None)
        )
    )
    return db.scalar(stmt)


def list_all(
    db: Session,
    project_id: int | None = None,
    status_: Status | None = None,
    priority: Priority | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Ticket]:
    stmt = _with_relations(select(Ticket).where(Ticket.deleted_at.is_(None)))
    if project_id is not None:
        stmt = stmt.where(Ticket.project_id == project_id)
    if status_ is not None:
        stmt = stmt.where(Ticket.status == status_)
    if priority is not None:
        stmt = stmt.where(Ticket.priority == priority)
    stmt = stmt.order_by(Ticket.id).offset(skip).limit(limit)
    return list(db.scalars(stmt))


def update(db: Session, ticket_id: int, data: TicketUpdate) -> Ticket | None:
    ticket = get(db, ticket_id)
    if ticket is None:
        return None

    fields = data.model_dump(exclude_unset=True)
    tag_ids = fields.pop("tag_ids", None)
    blocker_ids = fields.pop("blocker_ids", None)

    for key, value in fields.items():
        setattr(ticket, key, value)

    if tag_ids is not None:
        ticket.tags = _resolve_tags(db, tag_ids, ticket.project_id)
    if blocker_ids is not None:
        ticket.blockers = _resolve_blockers(db, blocker_ids, self_id=ticket.id)

    db.commit()
    db.refresh(ticket)
    return ticket


def delete(db: Session, ticket_id: int) -> bool:
    ticket = get(db, ticket_id)
    if ticket is None:
        return False
    ticket.deleted_at = datetime.now()
    db.commit()
    return True
