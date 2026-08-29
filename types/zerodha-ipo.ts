export interface ZerodhaUpcomingIPO {
  id: string;
  name: string;
  symbol: string;
  category: string;
  ipoDate: string;
  listingDate: string;
  priceRange: string;
  logoUrl?: string;
  detailsUrl: string;
}

export interface ZerodhaUpcomingIPOResponse {
  success: boolean;
  data: ZerodhaUpcomingIPO[];
  lastSyncedAt: string;
  error?: string;
}
