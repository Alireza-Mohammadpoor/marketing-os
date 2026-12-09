# from fastapi import APIRouter

# from app.analytics.metrics import calculate_campaign_metrics
# from app.schemas.metrics import (
#     CampaignMetricsRequest,
#     CampaignMetricsResponse,
# )

# router = APIRouter(
#     prefix="/analytics",
#     tags=["Analytics"],
# )


# @router.post(
#     "/metrics",
#     response_model=CampaignMetricsResponse,
# )
# async def calculate_metrics(
#     data: CampaignMetricsRequest,
# ):
#     return calculate_campaign_metrics(
#         spend=data.spend,
#         impressions=data.impressions,
#         clicks=data.clicks,
#         conversions=data.conversions,
#         revenue=data.revenue,
#     )






from fastapi import APIRouter, Depends, HTTPException

from app.analytics.metrics import calculate_campaign_metrics
from app.analytics.data_processor import analyze_performance_records
from app.api.dependencies import verify_analytics_api_key
from app.schemas.metrics import (
    CampaignMetricsRequest,
    CampaignMetricsResponse,
)
from app.schemas.performance import (
    PerformanceAnalysisRequest,
    PerformanceAnalysisResponse,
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


@router.post(
    "/performance",
    response_model=PerformanceAnalysisResponse,
    dependencies=[Depends(verify_analytics_api_key)],
)
async def analyze_performance(
    data: PerformanceAnalysisRequest,
):
    try:
        records = [
            record.model_dump()
            for record in data.records
        ]

        return analyze_performance_records(records)

    except (ValueError, TypeError) as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error
