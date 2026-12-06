def calculate_campaign_metrics(
    spend: float,
    impressions: int,
    clicks: int,
    conversions: int,
    revenue: float,
) -> dict:

    ctr = (
        (clicks / impressions) * 100
        if impressions > 0 else None
    )

    cpc = (
        spend / clicks
        if clicks > 0 else None
    )

    cpm = (
        (spend / impressions) * 1000
        if impressions > 0 else None
    )

    cpa = (
        spend / conversions
        if conversions > 0 else None
    )

    roas = (
        revenue / spend
        if spend > 0 else None
    )

    conversion_rate = (
        (conversions / clicks) * 100
        if clicks > 0 else None
    )

    return {
        "ctr": ctr,
        "cpc": cpc,
        "cpm": cpm,
        "cpa": cpa,
        "roas": roas,
        "conversion_rate": conversion_rate,
    }