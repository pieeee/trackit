from sqlalchemy import Enum as SAEnum, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from db import Base
from models.associations import ticket_blockers, ticket_tags
from models.enums import Priority, Status
from models.mixins import SoftDeleteMixin, TimestampMixin


class Ticket(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "tickets"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    description: Mapped[str | None]
    status: Mapped[Status] = mapped_column(
        SAEnum(Status, values_callable=lambda x: [e.value for e in x]),
        default=Status.TODO,
        index=True,
    )
    priority: Mapped[Priority] = mapped_column(
        SAEnum(Priority, values_callable=lambda x: [e.value for e in x]),
        default=Priority.MEDIUM,
        index=True,
    )
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), index=True)

    project: Mapped["Project"] = relationship(back_populates="tickets")  # noqa: F821
    tags: Mapped[list["ProjectTag"]] = relationship(  # noqa: F821
        secondary=ticket_tags, back_populates="tickets"
    )
    blockers: Mapped[list["Ticket"]] = relationship(
        "Ticket",
        secondary=ticket_blockers,
        primaryjoin=id == ticket_blockers.c.ticket_id,
        secondaryjoin=id == ticket_blockers.c.blocker_id,
        backref="blocking",
    )
