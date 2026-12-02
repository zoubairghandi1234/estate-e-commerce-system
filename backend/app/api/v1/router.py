from fastapi import APIRouter

from app.api.v1 import admin, auth, dashboards, engagement, images, platform, properties, taxonomy

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(properties.router)
api_router.include_router(images.router)
api_router.include_router(engagement.router)
api_router.include_router(taxonomy.router)
api_router.include_router(platform.router)
api_router.include_router(admin.router)
api_router.include_router(dashboards.router)
