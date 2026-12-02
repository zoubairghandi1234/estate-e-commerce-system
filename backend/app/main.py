from __future__ import annotations

import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.exceptions import AppError

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")

app = FastAPI(
    title="MAROC IMMO API",
    version="1.0.0",
    description="API de la plateforme immobilière MAROC IMMO.",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/api/v1/openapi.json",
)

origins = {
    settings.frontend_url,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5190",
    "http://127.0.0.1:5190",
}
app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")

app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["health"])
@app.get("/api/v1/health", tags=["health"])
def health() -> dict:
    return {"status": "ok", "app": settings.app_name, "env": settings.app_env}
