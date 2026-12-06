from app.analytics.metrics import calculate_campaign_metrics


def test_campaign_metrics():
    result = calculate_campaign_metrics(
        spend=1000,
        impressions=50000,
        clicks=2000,
        conversions=100,
        revenue=3000,
    )

    assert result["ctr"] == 4
    assert result["cpc"] == 0.5
    assert result["cpm"] == 20
    assert result["cpa"] == 10
    assert result["roas"] == 3
    assert result["conversion_rate"] == 5


def test_zero_values():
    result = calculate_campaign_metrics(
        spend=0,
        impressions=0,
        clicks=0,
        conversions=0,
        revenue=0,
    )

    assert result["ctr"] is None
    assert result["cpc"] is None
    assert result["cpm"] is None
    assert result["cpa"] is None
    assert result["roas"] is None
    assert result["conversion_rate"] is None