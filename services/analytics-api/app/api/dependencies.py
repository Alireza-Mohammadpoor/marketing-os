
import os
import secrets

from fastapi import HTTPException, Security
from fastapi.security import APIKeyHeader


api_key_header = APIKeyHeader(
    name="X-Analytics-API-Key",
    auto_error=False,
)


async def verify_analytics_api_key(
    api_key: str | None = Security(api_key_header),
):
    expected_key = os.getenv("ANALYTICS_API_KEY")

    if not expected_key:
        raise HTTPException(
            status_code=503,
            detail="Analytics API authentication is not configured.",
        )

    if not api_key or not secrets.compare_digest(
        api_key,
        expected_key,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing API key.",
        )

    return True
