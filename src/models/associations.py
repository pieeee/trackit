from sqlalchemy import Column, ForeignKey, Table

from db import Base

ticket_tags = Table(
    "ticket_tags",
    Base.metadata,
    Column("ticket_id", ForeignKey("tickets.id"), primary_key=True),
    Column("tag_id", ForeignKey("project_tags.id"), primary_key=True),
)

ticket_blockers = Table(
    "ticket_blockers",
    Base.metadata,
    Column("ticket_id", ForeignKey("tickets.id"), primary_key=True),
    Column("blocker_id", ForeignKey("tickets.id"), primary_key=True),
)
