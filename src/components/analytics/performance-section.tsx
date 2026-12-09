'use client';

import { useEffect, useState } from 'react';

type Metrics = {
  ctr: number | null;
  cpc: number | null;
  cpm: number | null;
  cpa: number | null;
  roas: number | null;
  conversion_rate: number | null;
};

type Aggregate = {
  currency_code: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  metrics: Metrics;
  campaign_id?: string;
  channel?: string;
  recorded_on?: string;
};

type Analysis = {
  status: string;
  row_count: number;
  by_currency: Aggregate[];
  by_campaign: Aggregate[];
  by_channel: Aggregate[];
  daily: Aggregate[];
};

type ApiResponse = {
  success: boolean;
  analysis?: Analysis;
  error?: string;
  message?: string;
};

function money(value: number | null | undefined, currency: string) {
  if (value == null || !Number.isFinite(value)) return '—';

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function number(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(value);
}

function percentage(value: number | null | undefined) {
  return value == null ? '—' : `${value.toFixed(2)}%`;
}

function MetricCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tracking-tight">{value}</dd>
    </div>
  );
}

export function PerformanceSection() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/analytics/performance', {
          method: 'GET',
          cache: 'no-store',
        });

        const result = (await response.json()) as ApiResponse;

        if (!response.ok || !result.success || !result.analysis) {
          throw new Error(
            result.message || result.error || `Request failed (${response.status})`,
          );
        }

        if (active) setAnalysis(result.analysis);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load campaign performance.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="mb-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Campaign Performance</h2>
          <p className="text-xs text-muted-foreground">
            Python analytics engine · All recorded dates
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
          className="rounded-md border px-3 py-2 text-sm transition hover:bg-muted disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh data'}
        </button>
      </div>

      {loading && (
        <div className="rounded-lg border p-5 text-sm text-muted-foreground">
          Loading campaign performance...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 p-4 text-sm"
        >
          <p className="font-medium">Could not load performance data.</p>
          <p className="mt-1 text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            className="mt-3 rounded-md border px-3 py-1.5 hover:bg-muted"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && analysis?.status === 'empty' && (
        <div className="rounded-lg border p-5 text-sm text-muted-foreground">
          No campaign performance records found for this workspace.
        </div>
      )}

      {!loading && !error && analysis?.status === 'success' && (
        <>
          <p className="text-xs text-muted-foreground">
            {number(analysis.row_count)} performance records loaded from your workspace.
            Currency groups are displayed separately.
          </p>

          {analysis.by_currency.map((group) => {
            const currency = group.currency_code;

            const daily = analysis.daily
              .filter((item) => item.currency_code === currency)
              .sort((a, b) =>
                (a.recorded_on ?? '').localeCompare(b.recorded_on ?? ''),
              );

            const channels = analysis.by_channel.filter(
              (item) => item.currency_code === currency,
            );

            const campaigns = analysis.by_campaign.filter(
              (item) => item.currency_code === currency,
            );

            const maxSpend = Math.max(1, ...daily.map((item) => item.spend));
            const maxRevenue = Math.max(1, ...daily.map((item) => item.revenue));

            return (
              <div key={currency} className="space-y-4">
                <h3 className="text-sm font-semibold">
                  Performance overview · {currency}
                </h3>

                <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <MetricCard label="Total Spend" value={money(group.spend, currency)} />
                  <MetricCard label="Total Revenue" value={money(group.revenue, currency)} />
                  <MetricCard
                    label="ROAS"
                    value={group.metrics.roas == null ? '—' : `${group.metrics.roas.toFixed(2)}x`}
                  />
                  <MetricCard label="CTR" value={percentage(group.metrics.ctr)} />
                  <MetricCard label="CPC" value={money(group.metrics.cpc, currency)} />
                  <MetricCard label="CPA" value={money(group.metrics.cpa, currency)} />
                  <MetricCard label="Conversions" value={number(group.conversions)} />
                  <MetricCard label="Impressions" value={number(group.impressions)} />
                </dl>

                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="rounded-lg border p-4">
                    <h3 className="mb-1 text-sm font-medium">Daily performance</h3>
                    <p className="mb-4 text-xs text-muted-foreground">
                      Spend and revenue trends. Each series uses its own scale.
                    </p>

                    <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-sm bg-primary" />
                        Spend
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-sm bg-muted-foreground" />
                        Revenue
                      </span>
                    </div>

                    {daily.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No daily records.</p>
                    ) : (
                      <div className="space-y-4">
                        {daily.map((item) => (
                          <div key={item.recorded_on}>
                            <p className="mb-1 text-xs text-muted-foreground">
                              {item.recorded_on}
                            </p>
                            <div className="space-y-1">
                              <div className="h-2 overflow-hidden rounded bg-muted">
                                <div
                                  className="h-full rounded bg-primary"
                                  style={{
                                    width: `${(item.spend / maxSpend) * 100}%`,
                                  }}
                                />
                              </div>
                              <div className="h-2 overflow-hidden rounded bg-muted">
                                <div
                                  className="h-full rounded bg-muted-foreground"
                                  style={{
                                    width: `${(item.revenue / maxRevenue) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Spend: {money(item.spend, currency)} · Revenue:{' '}
                              {money(item.revenue, currency)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="rounded-lg border p-4">
                    <h3 className="mb-3 text-sm font-medium">Channel performance</h3>

                    {channels.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No channel records.</p>
                    ) : (
                      <div className="space-y-3">
                        {channels.map((item) => (
                          <div
                            key={`${item.channel}-${currency}`}
                            className="rounded-md bg-muted/40 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-medium capitalize">
                                {(item.channel ?? 'Unknown').replaceAll('_', ' ')}
                              </span>
                              <span className="text-sm font-semibold">
                                {item.metrics.roas == null
                                  ? 'ROAS —'
                                  : `${item.metrics.roas.toFixed(2)}x ROAS`}
                              </span>
                            </div>
                            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                              <span>Spend: {money(item.spend, currency)}</span>
                              <span>Revenue: {money(item.revenue, currency)}</span>
                              <span>Clicks: {number(item.clicks)}</span>
                              <span>Conversions: {number(item.conversions)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                <section className="rounded-lg border p-4">
                  <h3 className="mb-3 text-sm font-medium">Campaign breakdown</h3>

                  {campaigns.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No campaign records.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b text-xs text-muted-foreground">
                          <tr>
                            <th className="py-2 pr-3 font-medium">Campaign ID</th>
                            <th className="py-2 pr-3 font-medium">Spend</th>
                            <th className="py-2 pr-3 font-medium">Revenue</th>
                            <th className="py-2 pr-3 font-medium">Conversions</th>
                            <th className="py-2 font-medium">ROAS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {campaigns.map((item) => (
                            <tr
                              key={`${item.campaign_id}-${currency}`}
                              className="border-b last:border-0"
                            >
                              <td className="py-2 pr-3 font-mono text-xs">
                                {item.campaign_id?.slice(0, 8) ?? '—'}
                              </td>
                              <td className="py-2 pr-3">{money(item.spend, currency)}</td>
                              <td className="py-2 pr-3">{money(item.revenue, currency)}</td>
                              <td className="py-2 pr-3">{number(item.conversions)}</td>
                              <td className="py-2">
                                {item.metrics.roas == null
                                  ? '—'
                                  : `${item.metrics.roas.toFixed(2)}x`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            );
          })}
        </>
      )}
    </section>
  );
}