import { NextResponse } from 'next/server';
import { scrapeZerodhaUpcomingIPOs } from '@/lib/services/zerodha-ipo';
import { ZerodhaUpcomingIPOResponse } from '@/types/zerodha-ipo';

export async function GET(): Promise<NextResponse<ZerodhaUpcomingIPOResponse>> {
  try {
    const data = await scrapeZerodhaUpcomingIPOs();
    return NextResponse.json(
      { success: true, data, lastSyncedAt: new Date().toISOString() },
      { headers: { 'Cache-Control': 's-maxage=900, stale-while-revalidate=60' } }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        data: [],
        lastSyncedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unable to load upcoming IPOs from Zerodha',
      },
      { status: 502 }
    );
  }
}
