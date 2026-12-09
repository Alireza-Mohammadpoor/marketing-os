
import pytest

from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("ANALYTICS_API_KEY", "test-secret-key")
    return TestClient(app)


@pytest.fixture
def sample_records():
    return [
        {
            "campaign_id": "80b0d85b-26d9-46c4-956f-0fe1d41bdef2",
            "recorded_on": "2026-12-05",
            "channel": "google_ads",
            "currency_code": "USD",
            "spend": 84,
            "impressions": 10000,
            "clicks": 420,
            "conversions": 21,
            "revenue": 3150,
        },
        {
            "campaign_id": "80b0d85b-26d9-46c4-956f-0fe1d41bdef2",
            "recorded_on": "2026-12-06",
            "channel": "google_ads",
            "currency_code": "USD",
            "spend": 102,
            "impressions": 12000,
            "clicks": 510,
            "conversions": 25,
            "revenue": 3750,
        },
        {
            "campaign_id": "80b0d85b-26d9-46c4-956f-0fe1d41bdef2",
            "recorded_on": "2026-12-07",
            "channel": "instagram",
            "currency_code": "USD",
            "spend": 72,
            "impressions": 8000,
            "clicks": 360,
            "conversions": 18,
            "revenue": 2700,
        },
    ]


def test_performance_requires_api_key(sample_records):
    with TestClient(app) as test_client:
        response = test_client.post(
            "/api/v1/analytics/performance",
            json={"records": sample_records},
        )

    assert response.status_code == 503


def test_performance_with_valid_api_key(
    client,
    sample_records,
):
    response = client.post(
        "/api/v1/analytics/performance",
        headers={"X-Analytics-API-Key": "test-secret-key"},
        json={"records": sample_records},
    )

    assert response.status_code == 200

    result = response.json()

    assert result["status"] == "success"
    assert result["row_count"] == 3

    assert len(result["by_currency"]) == 1
    assert len(result["by_campaign"]) == 1
    assert len(result["by_channel"]) == 2
    assert len(result["daily"]) == 3

    campaign = result["by_campaign"][0]

    assert campaign["spend"] == 258
    assert campaign["impressions"] == 30000
    assert campaign["clicks"] == 1290
    assert campaign["conversions"] == 64
    assert campaign["revenue"] == 9600

    assert campaign["metrics"]["ctr"] == pytest.approx(4.3)
    assert campaign["metrics"]["cpc"] == pytest.approx(0.2)
    assert campaign["metrics"]["cpm"] == pytest.approx(8.6)
    assert campaign["metrics"]["roas"] == pytest.approx(9600 / 258)


def test_performance_rejects_invalid_records(
    client,
    sample_records,
):
    sample_records[0]["clicks"] = 15000

    response = client.post(
        "/api/v1/analytics/performance",
        headers={"X-Analytics-API-Key": "test-secret-key"},
        json={"records": sample_records},
    )

    assert response.status_code == 422


def test_performance_handles_empty_records(client):
    response = client.post(
        "/api/v1/analytics/performance",
        headers={"X-Analytics-API-Key": "test-secret-key"},
        json={"records": []},
    )

    assert response.status_code == 200

    result = response.json()

    assert result["status"] == "empty"
    assert result["row_count"] == 0
    assert result["by_currency"] == []
    assert result["by_campaign"] == []
    assert result["by_channel"] == []
    assert result["daily"] == []
