export type VolatilityTier = 'high' | 'medium' | 'annual';

export type MonitorStrategy =
  | 'http-anchor'
  | 'http-liveness'
  | 'rss-and-search'
  | 'calendar-only';

export interface ScheduledFactEvent {
  date: string;
  summary: string;
  severity: 'critical' | 'info';
}

export interface RecordAuditMeta {
  lastVerified: string;
  reviewCadenceDays: number;
  volatility: VolatilityTier;
  monitorStrategy: MonitorStrategy;
  scheduledEvents?: ScheduledFactEvent[];
}

export interface SourceMonitorMeta extends RecordAuditMeta {
  watchAnchors?: string[];
}

export interface NewsWatchFeed {
  id: string;
  name: string;
  url: string;
  kind: 'rss' | 'irs-newsroom-html';
  keywords: string[];
}

export const DEFAULT_AUDIT_DATE = '2026-12-01';

export const FEDERAL_TAX_AUDIT_2026: RecordAuditMeta = {
  lastVerified: DEFAULT_AUDIT_DATE,
  reviewCadenceDays: 90,
  volatility: 'medium',
  monitorStrategy: 'http-anchor',
  scheduledEvents: [
    {
      date: '2026-12-15',
      summary:
        'IRS 2027 Standard Mileage Rate Notice expected (update gigPlatforms.ts & enable 2027 switcher)',
      severity: 'critical',
    },
    {
      date: '2027-01-01',
      summary:
        'Tax Year 2027 begins — enable 2026/2027 switcher and verify 51-state 2027 statutory rate cuts',
      severity: 'critical',
    },
    {
      date: '2027-06-15',
      summary: 'Mid-year check for any IRS 2027 standard mileage rate adjustment',
      severity: 'info',
    },
  ],
};

export const NEWS_WATCH_FEEDS: NewsWatchFeed[] = [
  {
    id: 'irs-newsroom',
    name: 'IRS News Releases (Current Month)',
    url: 'https://www.irs.gov/newsroom/news-releases-for-current-month',
    kind: 'irs-newsroom-html',
    keywords: [
      'standard mileage',
      'mileage rate',
      'revenue procedure',
      '1099-nec',
      '1099-k',
      'self-employment',
      'estimated tax',
      '199a',
      'qualified business income',
      'inflation adjustment',
      'tax year 2027',
    ],
  },
  {
    id: 'tax-foundation',
    name: 'Tax Foundation Feed',
    url: 'https://taxfoundation.org/feed/',
    kind: 'rss',
    keywords: [
      'state individual income tax',
      'income tax rate',
      'income tax cut',
      'flat tax',
      'tax brackets',
      'standard deduction',
      'irs',
      '1099',
      '199a',
    ],
  },
  {
    id: 'stripe-blog',
    name: 'Stripe Blog',
    url: 'https://stripe.com/blog/feed.rss',
    kind: 'rss',
    keywords: [
      'pricing',
      'fee',
      'billing',
      'managed payments',
      'lemon squeezy',
      'invoicing',
      'ach',
      '1099',
    ],
  },
  {
    id: 'shopify-changelog',
    name: 'Shopify Changelog',
    url: 'https://changelog.shopify.com/feed.xml',
    kind: 'rss',
    keywords: [
      'pricing',
      'transaction fee',
      'shopify payments',
      'processing rate',
      'payout',
      '1099',
    ],
  },
];
