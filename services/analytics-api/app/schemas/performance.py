
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class PerformanceRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")

    campaign_id: str = Field(min_length=1)
    recorded_on: str = Field(min_length=1)
    channel: str = Field(min_length=1)
    currency_code: str = Field(min_length=1)

    spend: float = Field(ge=0)
    impressions: int = Field(ge=0)
    clicks: int = Field(ge=0)
    conversions: int = Field(ge=0)
    revenue: float = Field(ge=0)


class PerformanceAnalysisRequest(BaseModel):
    records: list[PerformanceRecord] = Field(max_length=10000)


class PerformanceAnalysisResponse(BaseModel):
    status: str
    row_count: int
    by_currency: list[dict[str, Any]]
    by_campaign: list[dict[str, Any]]
    by_channel: list[dict[str, Any]]
    daily: list[dict[str, Any]]
