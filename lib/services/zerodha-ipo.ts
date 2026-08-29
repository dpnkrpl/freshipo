import * as cheerio from 'cheerio';
import { ZerodhaUpcomingIPO } from '@/types/zerodha-ipo';

const ZERODHA_IPO_URL = 'https://zerodha.com/ipo/#tab-upcoming-ipo';

const cleanText = (value: string) => value.replace(/\s+/g, ' ').trim();

/** Fetches the public Upcoming IPOs table published by Zerodha. */
export async function scrapeZerodhaUpcomingIPOs(): Promise<ZerodhaUpcomingIPO[]> {
  const response = await fetch(ZERODHA_IPO_URL, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml',
    },
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    throw new Error(`Zerodha returned ${response.status}`);
  }

  const $ = cheerio.load(await response.text());
  const rows = $('#upcoming-ipo-table tbody tr');

  if (rows.length === 0) {
    throw new Error('Upcoming IPO table was not found on Zerodha');
  }

  return rows
    .map((index, row) => {
      const cells = $(row).find('td');
      const nameCell = cells.eq(1);
      const name = cleanText(nameCell.find('.ipo-name').text());
      const symbol = cleanText(nameCell.find('.ipo-symbol').clone().find('.ipo-type').remove().end().text());
      const detailsPath = nameCell.find('a').attr('href') || cells.eq(0).find('a').attr('href');

      if (!name || !detailsPath) return null;

      const rawLogo = cells.eq(0).find('img').attr('src');
      return {
        id: detailsPath.split('/').filter(Boolean).join('-') || `zerodha-upcoming-${index}`,
        name,
        symbol,
        category: cleanText(nameCell.find('.ipo-type').text()) || 'IPO',
        ipoDate: cleanText(cells.eq(2).clone().find('.hidden').remove().end().text()),
        listingDate: cleanText(cells.eq(3).text()),
        priceRange: cleanText(cells.eq(4).text()),
        logoUrl: rawLogo?.startsWith('http') ? rawLogo : undefined,
        detailsUrl: new URL(detailsPath, 'https://zerodha.com').toString(),
      } satisfies ZerodhaUpcomingIPO;
    })
    .get()
    .filter((ipo): ipo is ZerodhaUpcomingIPO => ipo !== null);
}
