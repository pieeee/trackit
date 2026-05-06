from sqlalchemy.orm import Mapped, mapped_column, relationship

from db import Base
from models.mixins import SoftDeleteMixin, TimestampMixin


class Project(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    description: Mapped[str | None]
    prefix: Mapped[str] = mapped_column(unique=True)

    tickets: Mapped[list["Ticket"]] = relationship(  # noqa: F821
        back_populates="project", cascade="all, delete-orphan"
    )
    tags: Mapped[list["ProjectTag"]] = relationship(  # noqa: F821
        back_populates="project", cascade="all, delete-orphan"
    )
