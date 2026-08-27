export interface PriceBand {
  min: number;
  max: number;
}

export interface DateTimeline {
  anchorDate?: string;
  openDate: string;
  closeDate: string;
  allotmentDate: string;
  refundDate: string;
  dematDate: string;
  listingDate: string;
}

export interface NiiSubscription {
  snii: number; // Small NII (< ₹10 Lakhs)
  bnii: number; // Big NII (> ₹10 Lakhs)
  total: number;
}

export interface SubscriptionBreakdown {
  qib: number;
  nii: NiiSubscription;
  retail: number;
  employee?: number;
  total: number;
  updatedAt: string;
}

export interface GMPInfo {
  value: number; // Absolute GMP in ₹
  percentage: number; // Percentage gain over issue price max
  fireRating: 1 | 2 | 3 | 4 | 5; // Visual flame indicator intensity
  kostak?: number;
  subjectToSauda?: number;
  estimatedListingPrice: number;
  updatedAt: string;
}

export interface FinancialSummary {
  revenueCrores: number;
  patCrores: number; // Profit After Tax
  eps: number;
  ronwPercent: number; // Return on Net Worth
  peRatio?: number;
  borrowingsCrores?: number;
}

export interface IPO {
  id: string;
  name: string;
  symbol: string;
  category: 'MAINBOARD' | 'SME';
  priceBand: PriceBand;
  lotSize: number;
  issueSizeInCrores: number;
  freshIssueCrores?: number;
  offerForSaleCrores?: number;
  sector: string;
  leadManagers: string[];
  registrar: {
    name: string;
    url: string;
  };
  objectsOfIssue: string[];
  dates: DateTimeline;
  subscription: SubscriptionBreakdown;
  gmp: GMPInfo;
  financials?: FinancialSummary;
  status: 'UPCOMING' | 'ONGOING' | 'CLOSED' | 'LISTED';
}

export interface CalculatedProbability {
  singlePanProbability: number;
  combinedProbability: number;
  retailSubscriptionTimes: number;
  panCount: number;
  expectedProfitOneLot: number;
  expectedProfitAllLots: number;
  investmentAmount: number;
  lotteryTier: 'GUARANTEED' | 'HIGH_ODDS' | 'MODERATE' | 'LOW_ODDS' | 'EXTREME_LOTTERY';
  strategyAdvice: string;
}

export type TimelinePhaseId =
  | 'anchor'
  | 'open'
  | 'close'
  | 'allotment'
  | 'refund'
  | 'demat'
  | 'listing';

export interface TimelinePhase {
  id: TimelinePhaseId;
  label: string;
  dateStr: string;
  isCompleted: boolean;
  isActive: boolean;
}

export interface CacheApiResponse {
  success: boolean;
  data: IPO[];
  isLiveSync: boolean;
  lastSyncedAt: string;
  notice?: string;
}

export interface IPOWatchGMPItem {
  id: string;
  name: string;
  category: 'MAINBOARD' | 'SME';
  gmpValue: number;
  gmpRaw: string;
  trend: 'UP' | 'DOWN' | 'NEUTRAL';
  trendEmoji: string;
  priceBand: string;
  priceMin: number;
  priceMax: number;
  estimatedListing: string;
  estimatedListingPrice: number;
  gainPercentage: number;
  dates: string;
  openDate?: string;
  closeDate?: string;
  allotmentDate?: string;
  listingDate?: string;
  openTimestamp?: number;
  closeTimestamp?: number;
  status: 'Upcoming' | 'Open' | 'Closed' | 'Listed';
  lastUpdated: string;
  fireRating: 1 | 2 | 3 | 4 | 5;
  subRaw?: string;
  subTimes?: number;
  issueSize?: string;
  detailUrl?: string;
}

export interface GMPResponseData {
  success: boolean;
  isLiveSync: boolean;
  lastSyncedAt: string;
  source: string;
  notice?: string;
  mainboard: IPOWatchGMPItem[];
  sme: IPOWatchGMPItem[];
}

export type DataSource = 'investorgain' | 'ipowatch';


