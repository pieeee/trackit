from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ProjectTagCreate(BaseModel):
    project_id: int
    tag: str


class ProjectTagUpdate(BaseModel):
    tag: str | None = None


class ProjectTagRead(BaseModel):
    id: int
    project_id: int
    tag: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
