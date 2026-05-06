from datetime import datetime

from pydantic import BaseModel, ConfigDict

from models.enums import Priority, Status


class TagRef(BaseModel):
    id: int
    tag: str

    model_config = ConfigDict(from_attributes=True)


class TicketRef(BaseModel):
    id: int
    title: str

    model_config = ConfigDict(from_attributes=True)


class TicketCreate(BaseModel):
    title: str
    description: str | None = None
    status: Status = Status.TODO
    priority: Priority = Priority.MEDIUM
    project_id: int
    tag_ids: list[int] = []
    blocker_ids: list[int] = []


class TicketUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: Status | None = None
    priority: Priority | None = None
    tag_ids: list[int] | None = None
    blocker_ids: list[int] | None = None


class TicketRead(BaseModel):
    id: int
    title: str
    description: str | None
    status: Status
    priority: Priority
    project_id: int
    tags: list[TagRef]
    blockers: list[TicketRef]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
