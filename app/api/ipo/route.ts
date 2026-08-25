import { NextRequest, NextResponse } from 'next/server';
import { getCachedIPOs, setCachedIPOs } from '@/lib/services/redis-cache';
import { getUnifiedIPOData } from '@/lib/services/scraper';
import { CacheApiResponse, IPO, DataSource } from '@/types/ipo';

export async function GET(request: NextRequest): Promise<NextResponse<CacheApiResponse>> {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category')?.toUpperCase() || 'ALL'; // ALL | MAINBOARD | SME
  const status = searchParams.get('status')?.toUpperCase() || 'ALL'; // ALL | UPCOMING | ONGOING | CLOSED | LISTED
  const search = searchParams.get('search')?.trim().toLowerCase() || '';
  const forceSync = searchParams.get('forceSync') === 'true';
  const sourceParam = searchParams.get('source')?.toLowerCase();
  const source: DataSource = sourceParam === 'ipowatch' ? 'ipowatch' : 'investorgain';

  let cached = await getCachedIPOs(source);
  let isLiveSync = cached.isLiveSync;
  let notice: string | undefined = undefined;

  // Trigger sync if forceSync requested or cache is empty
  if (forceSync || !cached.data || cached.data.length === 0) {
    const scraped = await getUnifiedIPOData(source, forceSync);
    await setCachedIPOs(scraped.ipos, scraped.isLiveSync, source);
    cached = {
      data: scraped.ipos,
      lastSyncedAt: new Date().toISOString(),
      isLiveSync: scraped.isLiveSync,
    };
    isLiveSync = scraped.isLiveSync;
    notice = scraped.notice;
  }

  let filtered: IPO[] = cached.data || [];

  if (category !== 'ALL') {
    filtered = filtered.filter((item) => item.category === category);
  }

  if (status !== 'ALL') {
    filtered = filtered.filter((item) => item.status === status);
  }

  if (search) {
    filtered = filtered.filter(
      (item) =>
        item.name.toLowerCase().includes(search) ||
        item.symbol.toLowerCase().includes(search) ||
        item.sector.toLowerCase().includes(search)
    );
  }

  // Add security headers to response
  const response = NextResponse.json(
    {
      success: true,
      data: filtered,
      isLiveSync,
      lastSyncedAt: cached.lastSyncedAt,
      notice: notice || (!isLiveSync ? 'Displaying verified market historical snapshot.' : undefined),
    },
    { status: 200 }
  );

  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Cache-Control', 's-maxage=900, stale-while-revalidate=60');

  return response;
}
