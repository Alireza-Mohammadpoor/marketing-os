from fastapi import APIRouter

from app.analytics.metrics import calculate_campaign_metrics
from app.schemas.metrics import (
    CampaignMetricsRequest,
    CampaignMetricsResponse,
)

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)


@router.post(
    "/metrics",
    response_model=CampaignMetricsResponse,
)
async def calculate_metrics(
    data: CampaignMetricsRequest,
):
    return calculate_campaign_metrics(
        spend=data.spend,
        impressions=data.impressions,
        clicks=data.clicks,
        conversions=data.conversions,
        revenue=data.revenue,
    )