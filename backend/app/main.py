"""FastAPI application entry point."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine
from app.routers import auth, metrics, todos

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Backend for the Todo mobile app.",
)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(todos.router)
app.include_router(metrics.router)


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}


# ---------------------------------------------------------------------------
# Optional single-origin web hosting.
#
# When the Expo web build exists we serve it from this same process, so the API
# and the app share one origin. That makes a single forwarded port enough to
# share the app with other people, and sidesteps CORS entirely.
# Build it with:  cd mobile && npx expo export --platform web
# ---------------------------------------------------------------------------

WEB_DIR = Path(__file__).resolve().parent.parent.parent / "mobile" / "dist"
WEB_BUILD_AVAILABLE = (WEB_DIR / "index.html").is_file()

if WEB_BUILD_AVAILABLE:
    for sub in ("_expo", "assets"):
        directory = WEB_DIR / sub
        if directory.is_dir():
            app.mount(f"/{sub}", StaticFiles(directory=directory), name=f"static-{sub}")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_web_app(full_path: str) -> FileResponse:
        """Serve a built file when it exists, otherwise the SPA entry point.

        expo-router does its own client-side routing, so unknown paths must fall
        through to index.html rather than 404.
        """
        if full_path:
            candidate = (WEB_DIR / full_path).resolve()
            # Guard against path traversal escaping the build directory.
            if candidate.is_file() and candidate.is_relative_to(WEB_DIR.resolve()):
                return FileResponse(candidate)

        return FileResponse(WEB_DIR / "index.html")

else:

    @app.get("/", tags=["health"])
    def root() -> dict[str, str]:
        return {"status": "ok", "service": settings.app_name, "docs": "/docs"}
