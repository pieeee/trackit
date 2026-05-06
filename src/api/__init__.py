from fastapi import APIRouter

from api.project_tags.route import router as project_tags_router
from api.projects.route import router as projects_router
from api.tickets.route import router as tickets_router

api_router = APIRouter(prefix="/api")
api_router.include_router(projects_router)
api_router.include_router(project_tags_router)
api_router.include_router(tickets_router)
