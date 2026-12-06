from pydantic import BaseModel, Field


class CampaignMetricsRequest(BaseModel):
    spend: float = Field(ge=0)
    impressions: int = Field(ge=0)
    clicks: int = Field(ge=0)
    conversions: int = Field(ge=0)
    revenue: float = Field(ge=0)


class CampaignMetricsResponse(BaseModel):
    ctr: float | None
    cpc: float | None
    cpm: float | None
    cpa: float | None
    roas: float | None
    conversion_rate: float | None