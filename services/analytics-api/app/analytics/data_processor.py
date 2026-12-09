
from typing import Any

import numpy as np
import pandas as pd


REQUIRED_COLUMNS = [
    "campaign_id",
    "recorded_on",
    "channel",
    "currency_code",
    "spend",
    "impressions",
    "clicks",
    "conversions",
    "revenue",
]

NUMERIC_COLUMNS = [
    "spend",
    "impressions",
    "clicks",
    "conversions",
    "revenue",
]


def _calculate_metrics(
    spend: float,
    impressions: int,
    clicks: int,
    conversions: int,
    revenue: float,
) -> dict[str, float | None]:
    """Calculate marketing metrics safely using NumPy."""

    def divide(numerator: float, denominator: float) -> float | None:
        result = np.divide(
            numerator,
            denominator,
        ) if denominator != 0 else np.nan

        return None if np.isnan(result) else float(result)

    return {
        "ctr": (
            divide(clicks * 100, impressions)
        ),
        "cpc": divide(spend, clicks),
        "cpm": divide(spend * 1000, impressions),
        "cpa": divide(spend, conversions),
        "roas": divide(revenue, spend),
        "conversion_rate": divide(conversions * 100, clicks),
    }


def _aggregate(
    dataframe: pd.DataFrame,
    group_columns: list[str],
) -> list[dict[str, Any]]:
    grouped = (
        dataframe.groupby(group_columns, dropna=False)
        [NUMERIC_COLUMNS]
        .sum()
        .reset_index()
    )

    results = []

    for record in grouped.to_dict(orient="records"):
        metrics = _calculate_metrics(
            spend=float(record["spend"]),
            impressions=int(record["impressions"]),
            clicks=int(record["clicks"]),
            conversions=int(record["conversions"]),
            revenue=float(record["revenue"]),
        )

        item = {
            key: (
                value.isoformat()
                if isinstance(value, (pd.Timestamp, ))
                else value
            )
            for key, value in record.items()
        }

        item["metrics"] = metrics
        results.append(item)

    return results


def analyze_performance_records(
    records: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    Analyze campaign performance records.

    Currency values are always aggregated separately.
    """

    if not records:
        return {
            "status": "empty",
            "row_count": 0,
            "by_currency": [],
            "by_campaign": [],
            "by_channel": [],
            "daily": [],
        }

    dataframe = pd.DataFrame(records)

    missing_columns = [
        column
        for column in REQUIRED_COLUMNS
        if column not in dataframe.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    dataframe = dataframe[REQUIRED_COLUMNS].copy()

    for column in NUMERIC_COLUMNS:
        dataframe[column] = pd.to_numeric(
            dataframe[column],
            errors="raise",
        )

        values = dataframe[column].to_numpy(dtype=float)

        if not np.isfinite(values).all():
            raise ValueError(
                f"Column '{column}' contains invalid numeric values."
            )

        if (values < 0).any():
            raise ValueError(
                f"Column '{column}' cannot contain negative values."
            )

    for column in ["impressions", "clicks", "conversions"]:
        values = dataframe[column].to_numpy(dtype=float)

        if not np.equal(values, np.floor(values)).all():
            raise ValueError(
                f"Column '{column}' must contain whole numbers."
            )

    if (dataframe["clicks"] > dataframe["impressions"]).any():
        raise ValueError("Clicks cannot exceed impressions.")

    if (dataframe["conversions"] > dataframe["clicks"]).any():
        raise ValueError("Conversions cannot exceed clicks.")

    for column in ["campaign_id", "channel", "currency_code"]:
        dataframe[column] = dataframe[column].astype("string").str.strip()

        if dataframe[column].isna().any() or (
            dataframe[column] == ""
        ).any():
            raise ValueError(
                f"Column '{column}' cannot be empty."
            )

    dataframe["channel"] = dataframe["channel"].str.lower()
    dataframe["currency_code"] = (
        dataframe["currency_code"].str.upper()
    )

    dataframe["recorded_on"] = pd.to_datetime(
        dataframe["recorded_on"],
        errors="raise",
        utc=True,
    ).dt.strftime("%Y-%m-%d")

    return {
        "status": "success",
        "row_count": len(dataframe),
        "by_currency": _aggregate(
            dataframe,
            ["currency_code"],
        ),
        "by_campaign": _aggregate(
            dataframe,
            ["campaign_id", "currency_code"],
        ),
        "by_channel": _aggregate(
            dataframe,
            ["channel", "currency_code"],
        ),
        "daily": _aggregate(
            dataframe,
            ["recorded_on", "currency_code"],
        ),
    }
