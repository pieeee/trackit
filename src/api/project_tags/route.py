from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from db import get_db

from . import service
from .schema import ProjectTagCreate, ProjectTagRead, ProjectTagUpdate

router = APIRouter(prefix="/project-tags", tags=["project-tags"])


@router.post("", response_model=ProjectTagRead, status_code=status.HTTP_201_CREATED)
def create_tag(data: ProjectTagCreate, db: Session = Depends(get_db)):
    return service.create(db, data)


@router.get("", response_model=list[ProjectTagRead])
def list_tags(
    project_id: int | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return service.list_all(db, project_id=project_id, skip=skip, limit=limit)


@router.get("/{tag_id}", response_model=ProjectTagRead)
def get_tag(tag_id: int, db: Session = Depends(get_db)):
    tag = service.get(db, tag_id)
    if tag is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Tag not found")
    return tag


@router.patch("/{tag_id}", response_model=ProjectTagRead)
def update_tag(tag_id: int, data: ProjectTagUpdate, db: Session = Depends(get_db)):
    tag = service.update(db, tag_id, data)
    if tag is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Tag not found")
    return tag


@router.delete("/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tag_id: int, db: Session = Depends(get_db)):
    if not service.delete(db, tag_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Tag not found")
