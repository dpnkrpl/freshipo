import { NextRequest, NextResponse } from 'next/server';
import { scrapeGMPData } from '@/lib/services/scraper';
import { GMPResponseData, DataSource } from '@/types/ipo';

export async function GET(request: NextRequest): Promise<NextResponse<GMPResponseData>> {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category')?.toUpperCase() || 'ALL'; // ALL | MAINBOARD | SME
  const status = searchParams.get('status')?.toLowerCase() || 'all'; // all | open | upcoming | closed | listed
  const search = searchParams.get('search')?.trim().toLowerCase() || '';
  const forceSync = searchParams.get('forceSync') === 'true';
  const sourceParam = searchParams.get('source')?.toLowerCase();
  const source: DataSource = sourceParam === 'ipowatch' ? 'ipowatch' : 'investorgain';

  const gmpData = await scrapeGMPData(source, forceSync);

  let mainboard = gmpData.mainboard;
  let sme = gmpData.sme;

  // Filter by status if specified
  if (status !== 'all') {
    mainboard = mainboard.filter((i) => i.status.toLowerCase() === status);
    sme = sme.filter((i) => i.status.toLowerCase() === status);
  }

  // Filter by search query if specified
  if (search) {
    mainboard = mainboard.filter(
      (i) =>
        i.name.toLowerCase().includes(search) ||
        i.priceBand.toLowerCase().includes(search) ||
        i.dates.toLowerCase().includes(search)
    );
    sme = sme.filter(
      (i) =>
        i.name.toLowerCase().includes(search) ||
        i.priceBand.toLowerCase().includes(search) ||
        i.dates.toLowerCase().includes(search)
    );
  }

  // Filter by category if specified
  if (category === 'MAINBOARD') {
    sme = [];
  } else if (category === 'SME') {
    mainboard = [];
  }

  const response = NextResponse.json(
    {
      success: true,
      isLiveSync: gmpData.isLiveSync,
      lastSyncedAt: gmpData.lastSyncedAt,
      source: gmpData.source,
      notice: gmpData.notice,
      mainboard,
      sme,
    },
    { status: 200 }
  );

  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  if (forceSync) {
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  } else {
    response.headers.set('Cache-Control', 's-maxage=600, stale-while-revalidate=60');
  }

  return response;
}
