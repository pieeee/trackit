from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy import update as sa_update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from models import Project, ProjectTag, Ticket

from .schema import ProjectCreate, ProjectUpdate


def _commit_or_conflict(db: Session, msg: str) -> None:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, msg)


def create(db: Session, data: ProjectCreate) -> Project:
    project = Project(**data.model_dump())
    db.add(project)
    _commit_or_conflict(
        db, f"Project with prefix '{data.prefix}' already exists"
    )
    db.refresh(project)
    return project


def get(db: Session, project_id: int) -> Project | None:
    stmt = select(Project).where(
        Project.id == project_id, Project.deleted_at.is_(None)
    )
    return db.scalar(stmt)


def list_all(db: Session, skip: int = 0, limit: int = 100) -> list[Project]:
    stmt = (
        select(Project)
        .where(Project.deleted_at.is_(None))
        .order_by(Project.id)
        .offset(skip)
        .limit(limit)
    )
    return list(db.scalars(stmt))


def update(db: Session, project_id: int, data: ProjectUpdate) -> Project | None:
    project = get(db, project_id)
    if project is None:
        return None
    fields = data.model_dump(exclude_unset=True)
    for key, value in fields.items():
        setattr(project, key, value)
    new_prefix = fields.get("prefix", project.prefix)
    _commit_or_conflict(
        db, f"Project with prefix '{new_prefix}' already exists"
    )
    db.refresh(project)
    return project


def delete(db: Session, project_id: int) -> bool:
    project = get(db, project_id)
    if project is None:
        return False
    now = datetime.now()
    project.deleted_at = now
    db.execute(
        sa_update(Ticket)
        .where(
            Ticket.project_id == project_id, Ticket.deleted_at.is_(None)
        )
        .values(deleted_at=now, updated_at=now)
    )
    db.execute(
        sa_update(ProjectTag)
        .where(
            ProjectTag.project_id == project_id,
            ProjectTag.deleted_at.is_(None),
        )
        .values(deleted_at=now, updated_at=now)
    )
    db.commit()
    return True
