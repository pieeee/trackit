from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from models import Project, ProjectTag

from .schema import ProjectTagCreate, ProjectTagUpdate


def _project_exists(db: Session, project_id: int) -> bool:
    stmt = select(Project.id).where(
        Project.id == project_id, Project.deleted_at.is_(None)
    )
    return db.scalar(stmt) is not None


def create(db: Session, data: ProjectTagCreate) -> ProjectTag:
    if not _project_exists(db, data.project_id):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, f"Project {data.project_id} not found"
        )
    tag = ProjectTag(**data.model_dump())
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return tag


def get(db: Session, tag_id: int) -> ProjectTag | None:
    stmt = select(ProjectTag).where(
        ProjectTag.id == tag_id, ProjectTag.deleted_at.is_(None)
    )
    return db.scalar(stmt)


def list_all(
    db: Session,
    project_id: int | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[ProjectTag]:
    stmt = select(ProjectTag).where(ProjectTag.deleted_at.is_(None))
    if project_id is not None:
        stmt = stmt.where(ProjectTag.project_id == project_id)
    stmt = stmt.order_by(ProjectTag.id).offset(skip).limit(limit)
    return list(db.scalars(stmt))


def update(db: Session, tag_id: int, data: ProjectTagUpdate) -> ProjectTag | None:
    tag = get(db, tag_id)
    if tag is None:
        return None
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(tag, key, value)
    db.commit()
    db.refresh(tag)
    return tag


def delete(db: Session, tag_id: int) -> bool:
    tag = get(db, tag_id)
    if tag is None:
        return False
    tag.deleted_at = datetime.now()
    db.commit()
    return True
