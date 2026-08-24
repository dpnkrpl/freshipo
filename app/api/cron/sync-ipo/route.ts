import { NextRequest, NextResponse } from 'next/server';
import { setCachedIPOs } from '@/lib/services/redis-cache';
import { getUnifiedIPOData } from '@/lib/services/scraper';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  // Protect Vercel Cron endpoint when CRON_SECRET is defined in environment
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized cron trigger' },
      { status: 401 }
    );
  }

  try {
    const scraped = await getUnifiedIPOData();
    await setCachedIPOs(scraped.ipos, scraped.isLiveSync);

    return NextResponse.json({
      success: true,
      syncedCount: scraped.ipos.length,
      isLiveSync: scraped.isLiveSync,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown cron error';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
