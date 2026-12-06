from fastapi import FastAPI

from app.api.routes.analytics import router as analytics_router

app = FastAPI(
    title="Marketing OS Analytics API",
    description="Analytics and intelligence engine for Marketing OS",
    version="1.0.0",
)


@app.get("/")
async def root():
    return {
        "status": "online",
        "service": "Marketing OS Analytics API",
        "version": "1.0.0",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}


app.include_router(
    analytics_router,
    prefix="/api/v1",
)