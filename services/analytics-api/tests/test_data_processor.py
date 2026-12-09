
import pytest

from app.analytics.data_processor import analyze_performance_records


@pytest.fixture
def sample_records():
    return [
        {
            "campaign_id": "campaign-1",
            "recorded_on": "2026-12-01",
            "channel": "Google Ads",
            "currency_code": "USD",
            "spend": 100,
            "impressions": 10000,
            "clicks": 500,
            "conversions": 25,
            "revenue": 300,
        },
        {
            "campaign_id": "campaign-1",
            "recorded_on": "2026-12-02",
            "channel": "Google Ads",
            "currency_code": "USD",
            "spend": 100,
            "impressions": 10000,
            "clicks": 500,
            "conversions": 25,
            "revenue": 400,
        },
        {
            "campaign_id": "campaign-2",
            "recorded_on": "2026-12-01",
            "channel": "Instagram",
            "currency_code": "EUR",
            "spend": 50,
            "impressions": 5000,
            "clicks": 200,
            "conversions": 10,
            "revenue": 150,
        },
    ]


def test_empty_records():
    result = analyze_performance_records([])

    assert result["status"] == "empty"
    assert result["row_count"] == 0
    assert result["by_currency"] == []


def test_campaign_aggregation(sample_records):
    result = analyze_performance_records(sample_records)

    assert result["status"] == "success"
    assert result["row_count"] == 3

    campaign = next(
        item for item in result["by_campaign"]
        if item["campaign_id"] == "campaign-1"
    )

    assert campaign["spend"] == 200
    assert campaign["impressions"] == 20000
    assert campaign["clicks"] == 1000
    assert campaign["conversions"] == 50
    assert campaign["revenue"] == 700

    assert campaign["metrics"]["ctr"] == 5
    assert campaign["metrics"]["cpc"] == 0.2
    assert campaign["metrics"]["roas"] == 3.5


def test_currency_separation(sample_records):
    result = analyze_performance_records(sample_records)

    currencies = {
        item["currency_code"]: item
        for item in result["by_currency"]
    }

    assert set(currencies.keys()) == {"USD", "EUR"}

    assert currencies["USD"]["spend"] == 200
    assert currencies["EUR"]["spend"] == 50

    assert currencies["USD"]["revenue"] == 700
    assert currencies["EUR"]["revenue"] == 150


def test_channel_normalization(sample_records):
    result = analyze_performance_records(sample_records)

    channels = {
        item["channel"]
        for item in result["by_channel"]
    }

    assert channels == {"google ads", "instagram"}


def test_daily_aggregation(sample_records):
    result = analyze_performance_records(sample_records)

    assert len(result["daily"]) == 3


def test_negative_spend_is_rejected(sample_records):
    sample_records[0]["spend"] = -10

    with pytest.raises(ValueError):
        analyze_performance_records(sample_records)


def test_clicks_cannot_exceed_impressions(sample_records):
    sample_records[0]["clicks"] = 11000

    with pytest.raises(ValueError):
        analyze_performance_records(sample_records)


def test_missing_required_column(sample_records):
    del sample_records[0]["revenue"]

    with pytest.raises(ValueError):
        analyze_performance_records(sample_records)


def test_fractional_clicks_are_rejected(sample_records):
    sample_records[0]["clicks"] = 10.5

    with pytest.raises(ValueError):
        analyze_performance_records(sample_records)
