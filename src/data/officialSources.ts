import { DEFAULT_AUDIT_DATE, type SourceMonitorMeta } from './factAudit.js';

export interface OfficialSource {
  label: string;
  url: string;
  authority: string;
  audit: SourceMonitorMeta;
}

const IRS_ANCHOR = (watchAnchors: string[]): SourceMonitorMeta => ({
  lastVerified: DEFAULT_AUDIT_DATE,
  reviewCadenceDays: 90,
  volatility: 'medium',
  monitorStrategy: 'http-anchor',
  watchAnchors,
});

const PLATFORM_ANCHOR = (
  watchAnchors: string[],
  reviewCadenceDays = 45
): SourceMonitorMeta => ({
  lastVerified: DEFAULT_AUDIT_DATE,
  reviewCadenceDays,
  volatility: 'high',
  monitorStrategy: 'http-anchor',
  watchAnchors,
});

const PLATFORM_SEARCH = (reviewCadenceDays = 45): SourceMonitorMeta => ({
  lastVerified: DEFAULT_AUDIT_DATE,
  reviewCadenceDays,
  volatility: 'high',
  monitorStrategy: 'rss-and-search',
});

const LIVENESS_ONLY = (
  volatility: 'high' | 'medium',
  reviewCadenceDays = 60
): SourceMonitorMeta => ({
  lastVerified: DEFAULT_AUDIT_DATE,
  reviewCadenceDays,
  volatility,
  monitorStrategy: 'http-liveness',
});

export const IRS_SOURCES_2026 = {
  scheduleSE: {
    label: 'IRS Schedule SE (Form 1040) — Self-Employment Tax',
    url: 'https://www.irs.gov/forms-pubs/about-schedule-se-form-1040',
    authority: 'IRS',
    audit: IRS_ANCHOR(['Schedule SE']),
  },
  seTaxGuide: {
    label: 'IRS Self-Employment Tax (Social Security & Medicare)',
    url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes',
    authority: 'IRS',
    audit: IRS_ANCHOR(['15.3%', '12.4%', '2.9%']),
  },
  form1040ES: {
    label: 'IRS Form 1040-ES — Estimated Tax for Individuals',
    url: 'https://www.irs.gov/forms-pubs/about-form-1040-es',
    authority: 'IRS',
    audit: IRS_ANCHOR(['1040-ES']),
  },
  mileageRates: {
    label: 'IRS Standard Mileage Rates (2026: $0.725/mi Jan–Jun per Notice 2026-10 & $0.76/mi Jul–Dec per Announcement 2026-11)',
    url: 'https://www.irs.gov/tax-professionals/standard-mileage-rates',
    authority: 'IRS',
    audit: {
      lastVerified: DEFAULT_AUDIT_DATE,
      reviewCadenceDays: 60,
      volatility: 'medium',
      monitorStrategy: 'http-anchor',
      watchAnchors: ['72.5', '76'],
      scheduledEvents: [
        {
          date: '2026-12-15',
          summary: 'IRS 2027 Standard Mileage Rate Notice expected',
          severity: 'critical',
        },
      ],
    },
  },
  form1099NEC: {
    label: 'IRS Form 1099-NEC ($2,000 Threshold Starting Tax Year 2026)',
    url: 'https://www.irs.gov/forms-pubs/about-form-1099-nec',
    authority: 'IRS',
    audit: IRS_ANCHOR(['1099-NEC']),
  },
  qbiDeduction: {
    label: 'IRS Section 199A — Qualified Business Income Deduction',
    url: 'https://www.irs.gov/newsroom/qualified-business-income-deduction',
    authority: 'IRS',
    audit: IRS_ANCHOR(['Qualified Business Income']),
  },
  ssaWageBase: {
    label: 'SSA Contribution & Benefit Base (Social Security Cap)',
    url: 'https://www.ssa.gov/oact/cola/cbb.html',
    authority: 'SSA',
    audit: {
      lastVerified: DEFAULT_AUDIT_DATE,
      reviewCadenceDays: 90,
      volatility: 'annual',
      monitorStrategy: 'rss-and-search',
      scheduledEvents: [
        {
          date: '2027-10-15',
          summary: 'SSA annual COLA & 2028 Social Security wage base announcement expected',
          severity: 'info',
        },
      ],
    },
  },
} as const satisfies Record<string, OfficialSource>;

export const PLATFORM_FEE_SOURCES: Record<string, OfficialSource> = {
  upwork: {
    label: 'Upwork Freelancer Service Fees',
    url: 'https://support.upwork.com/hc/en-us/articles/211062538-Freelancer-Service-Fees',
    authority: 'Upwork',
    audit: PLATFORM_SEARCH(45),
  },
  fiverr: {
    label: 'Fiverr Seller Commission & Order Policy',
    url: 'https://help.fiverr.com/hc/en-us/articles/360010559198-Order-management',
    authority: 'Fiverr',
    audit: PLATFORM_SEARCH(45),
  },
  freelancer: {
    label: 'Freelancer.com Fees & Charges Schedule',
    url: 'https://www.freelancer.com/feesandcharges',
    authority: 'Freelancer',
    audit: PLATFORM_ANCHOR(['10%', '5'], 60),
  },
  etsy: {
    label: 'Etsy Fees & Payments Policy',
    url: 'https://www.etsy.com/legal/fees/',
    authority: 'Etsy',
    audit: PLATFORM_SEARCH(45),
  },
  ebay: {
    label: 'eBay Seller Selling Fees',
    url: 'https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822',
    authority: 'eBay',
    audit: LIVENESS_ONLY('high', 45),
  },
  shopify: {
    label: 'Shopify Plans & Payment Processing Rates',
    url: 'https://www.shopify.com/pricing',
    authority: 'Shopify',
    audit: PLATFORM_SEARCH(45),
  },
  'amazon-fba': {
    label: 'Selling on Amazon Fee Schedule',
    url: 'https://sell.amazon.com/pricing',
    authority: 'Amazon',
    audit: PLATFORM_ANCHOR(['15%', 'referral'], 45),
  },
  poshmark: {
    label: 'Poshmark Selling Fee Policy',
    url: 'https://support.poshmark.com/s/article/What-are-the-fees-for-selling-on-Poshmark',
    authority: 'Poshmark',
    audit: PLATFORM_SEARCH(45),
  },
  mercari: {
    label: 'Mercari Selling & Processing Fees',
    url: 'https://www.mercari.com/us/help_center/article/169/',
    authority: 'Mercari',
    audit: PLATFORM_ANCHOR(['10%'], 45),
  },
  depop: {
    label: 'Depop Marketplace & Payment Fees',
    url: 'https://depophelp.zendesk.com/hc/en-gb/articles/360001791127-Depop-Fees-and-Charges',
    authority: 'Depop',
    audit: PLATFORM_SEARCH(45),
  },
  stockx: {
    label: 'StockX Seller Transaction & Level Fees',
    url: 'https://stockx.com/help/articles/What-are-StockXs-fees-for-sellers',
    authority: 'StockX',
    audit: PLATFORM_ANCHOR(['3%'], 45),
  },
  'tiktok-shop': {
    label: 'TikTok Shop US Seller Commission Guide',
    url: 'https://seller-us.tiktok.com/university/home',
    authority: 'TikTok Shop',
    audit: LIVENESS_ONLY('high', 45),
  },
  airbnb: {
    label: 'Airbnb Host Service Fees',
    url: 'https://www.airbnb.com/help/article/1857',
    authority: 'Airbnb',
    audit: {
      ...PLATFORM_ANCHOR(['15.5%', '3%'], 45),
      scheduledEvents: [
        {
          date: '2027-01-15',
          summary: 'Check if legacy 3% split-fee tier is fully retired',
          severity: 'info',
        },
      ],
    },
  },
  stripe: {
    label: 'Stripe Official Pricing & Card Processing Fees',
    url: 'https://stripe.com/pricing',
    authority: 'Stripe',
    audit: PLATFORM_ANCHOR(['2.9%', '30'], 45),
  },
  paypal: {
    label: 'PayPal US Merchant & Commercial Transaction Fees',
    url: 'https://www.paypal.com/us/webapps/mpp/merchant-fees',
    authority: 'PayPal',
    audit: PLATFORM_SEARCH(45),
  },
  gumroad: {
    label: 'Gumroad Creator Pricing & Fees',
    url: 'https://gumroad.com/pricing',
    authority: 'Gumroad',
    audit: PLATFORM_ANCHOR(['10%', '0.50'], 45),
  },
  'lemon-squeezy': {
    label: 'Lemon Squeezy Merchant-of-Record Pricing',
    url: 'https://www.lemonsqueezy.com/pricing',
    authority: 'Lemon Squeezy',
    audit: {
      ...PLATFORM_ANCHOR(['5%', '50'], 30),
      scheduledEvents: [
        {
          date: '2027-03-31',
          summary:
            'Lemon Squeezy stops processing all payments (Stripe Managed Payments cutover)',
          severity: 'critical',
        },
      ],
    },
  },
  paddle: {
    label: 'Paddle SaaS Billing & MoR Pricing',
    url: 'https://www.paddle.com/pricing',
    authority: 'Paddle',
    audit: PLATFORM_ANCHOR(['5%', '50'], 60),
  },
  'apple-app-store': {
    label: 'Apple App Store Commission & Small Business Program',
    url: 'https://developer.apple.com/app-store/small-business-program/',
    authority: 'Apple',
    audit: PLATFORM_ANCHOR(['15%', '1 million'], 60),
  },
  'google-play': {
    label: 'Google Play Console Service Fees',
    url: 'https://support.google.com/googleplay/android-developer/answer/112622',
    authority: 'Google Play',
    audit: PLATFORM_ANCHOR(['15%', '10%'], 45),
  },
  steam: {
    label: 'Steamworks Revenue Share & Payment FAQ',
    url: 'https://partner.steamgames.com/doc/finance/payments_salesreporting/faq',
    authority: 'Valve / Steam',
    audit: PLATFORM_ANCHOR(['Steam'], 60),
  },
  patreon: {
    label: 'Patreon Creator Fees Overview',
    url: 'https://support.patreon.com/hc/en-us/articles/11111747095181-Creator-fees-overview',
    authority: 'Patreon',
    audit: PLATFORM_SEARCH(45),
  },
  substack: {
    label: 'Substack Publisher Fee Breakdown',
    url: 'https://support.substack.com/hc/en-us/articles/360037607131-How-much-does-Substack-cost',
    authority: 'Substack',
    audit: PLATFORM_SEARCH(45),
  },
};

export const GIG_SOURCES: Record<string, OfficialSource> = {
  uber: {
    label: 'Uber Driver Tax Information & Summaries',
    url: 'https://www.uber.com/us/en/drive/tax-information/',
    authority: 'Uber',
    audit: LIVENESS_ONLY('medium', 60),
  },
  doordash: {
    label: 'DoorDash Dasher 1099 Tax FAQ',
    url: 'https://help.doordash.com/dashers/s/article/Common-Dasher-Tax-Questions',
    authority: 'DoorDash',
    audit: {
      lastVerified: DEFAULT_AUDIT_DATE,
      reviewCadenceDays: 60,
      volatility: 'medium',
      monitorStrategy: 'rss-and-search',
    },
  },
  instacart: {
    label: 'Instacart Shopper Earnings & 1099 Overview',
    url: 'https://shoppers.instacart.com/',
    authority: 'Instacart',
    audit: LIVENESS_ONLY('medium', 60),
  },
  'amazon-flex': {
    label: 'Amazon Flex Delivery Partner FAQ',
    url: 'https://flex.amazon.com/support/faq',
    authority: 'Amazon Flex',
    audit: {
      lastVerified: DEFAULT_AUDIT_DATE,
      reviewCadenceDays: 60,
      volatility: 'medium',
      monitorStrategy: 'rss-and-search',
    },
  },
  lyft: {
    label: 'Lyft Driver Tax Information',
    url: 'https://help.lyft.com/hc/en-us/driver/articles/115012926967-Tax-information-for-drivers',
    authority: 'Lyft',
    audit: LIVENESS_ONLY('medium', 60),
  },
  youtube: {
    label: 'YouTube Partner Program Revenue Share',
    url: 'https://support.google.com/youtube/answer/72902',
    authority: 'YouTube',
    audit: LIVENESS_ONLY('medium', 60),
  },
  onlyfans: {
    label: 'OnlyFans Creator Payout & Commission FAQ',
    url: 'https://onlyfans.com/help/3/16/44',
    authority: 'OnlyFans',
    audit: LIVENESS_ONLY('medium', 60),
  },
};

export const ADDITIONAL_SOURCES: Record<string, OfficialSource> = {
  wise: {
    label: 'Wise US Pricing & Cross-Border FX Fees',
    url: 'https://wise.com/us/pricing/',
    authority: 'Wise',
    audit: PLATFORM_ANCHOR(['Wise'], 60),
  },
  steamMarket: {
    label: 'Steam Community Market Transaction Fee FAQ',
    url: 'https://help.steampowered.com/en/faqs/view/61F0-72B7-9A18-C70B',
    authority: 'Valve / Steam',
    audit: LIVENESS_ONLY('medium', 60),
  },
  paypalUK: {
    label: 'PayPal UK Commercial & Merchant Fee Schedule',
    url: 'https://www.paypal.com/uk/webapps/mpp/merchant-fees',
    authority: 'PayPal UK',
    audit: PLATFORM_SEARCH(45),
  },
  youtubeTax: {
    label: 'YouTube & Google AdSense US Tax Reporting (1099-MISC / 1099-NEC)',
    url: 'https://support.google.com/youtube/answer/10391362',
    authority: 'Google / YouTube',
    audit: LIVENESS_ONLY('medium', 60),
  },
};
