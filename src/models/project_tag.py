from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from db import Base
from models.associations import ticket_tags
from models.mixins import SoftDeleteMixin, TimestampMixin


class ProjectTag(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "project_tags"

    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), index=True)
    tag: Mapped[str]

    project: Mapped["Project"] = relationship(back_populates="tags")  # noqa: F821
    tickets: Mapped[list["Ticket"]] = relationship(  # noqa: F821
        secondary=ticket_tags, back_populates="tags"
    )
