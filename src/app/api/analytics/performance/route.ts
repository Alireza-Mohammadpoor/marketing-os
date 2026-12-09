
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 1000;

type WorkspaceRelation = {
  id: string;
};

type PerformanceRecord = {
  campaign_id: string;
  recorded_on: string;
  channel: string;
  currency_code: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
};

export async function GET() {
  try {
    const supabase = await createClient();

    // Validate the current user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    // Resolve the user's active workspace.
    const { data: membership, error: membershipError } =
      await supabase
        .from('workspace_members')
        .select('workspace:workspaces(id)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();

    if (membershipError) {
      console.error(
        '[analytics] Workspace lookup failed:',
        membershipError.message,
      );

      return NextResponse.json(
        { error: 'Could not resolve workspace' },
        { status: 500 },
      );
    }

    const relation = membership?.workspace as
      | WorkspaceRelation
      | WorkspaceRelation[]
      | null;

    const workspace = Array.isArray(relation)
      ? relation[0]
      : relation;

    if (!workspace?.id) {
      return NextResponse.json(
        { error: 'No active workspace' },
        { status: 404 },
      );
    }

    // Read only the current workspace's performance records.
    // Supabase RLS remains active because this client uses user cookies.
    const records: PerformanceRecord[] = [];

    for (let offset = 0; ; offset += PAGE_SIZE) {
      const { data, error } = await supabase
        .from('campaign_performance')
        .select(
          [
            'campaign_id',
            'recorded_on',
            'channel',
            'currency_code',
            'spend',
            'impressions',
            'clicks',
            'conversions',
            'revenue',
          ].join(','),
        )
        .eq('workspace_id', workspace.id)
        .order('recorded_on', { ascending: true })
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) {
        console.error(
          '[analytics] Performance query failed:',
          error.message,
        );

        return NextResponse.json(
          { error: 'Could not load performance records' },
          { status: 500 },
        );
      }

      // records.push(
      //   ...((data ?? []) as PerformanceRecord[]),
      // );
		records.push(
  ...((data ?? []) as unknown as PerformanceRecord[]),
);

      if (!data || data.length < PAGE_SIZE) {
        break;
      }
    }

    const apiUrl = process.env.ANALYTICS_API_URL;
    const apiKey = process.env.ANALYTICS_API_KEY;

    if (!apiUrl || !apiKey) {
      console.error('[analytics] API configuration is missing');

      return NextResponse.json(
        { error: 'Analytics service is not configured' },
        { status: 503 },
      );
    }

    // Send records to the private Python analytics service.
    const analyticsResponse = await fetch(
      `${apiUrl.replace(/\/+$/, '')}/api/v1/analytics/performance`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Analytics-API-Key': apiKey,
        },
        body: JSON.stringify({ records }),
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
      },
    );

    if (!analyticsResponse.ok) {
      const errorBody = await analyticsResponse.text();

      console.error(
        '[analytics] Python API failed:',
        analyticsResponse.status,
        errorBody,
      );

      return NextResponse.json(
        { error: 'Analytics processing failed' },
        { status: 502 },
      );
    }

    const analysis = await analyticsResponse.json();

    return NextResponse.json({
      success: true,
      workspaceId: workspace.id,
      source: 'supabase',
      analysis,
    });
  } catch (error) {
    console.error('[analytics] Unexpected error:', error);

    if (
      error instanceof Error &&
      error.name === 'TimeoutError'
    ) {
      return NextResponse.json(
        { error: 'Analytics service timed out' },
        { status: 504 },
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
