import { DEFAULT_AUDIT_DATE, type RecordAuditMeta } from './factAudit.js';

export type PlatformCategory = 'freelance' | 'ecommerce' | 'creator-saas';

export interface PlatformTierOption {
  id: string;
  label: string;
  platformPct: number;
  platformFixed?: number;
  platformMin?: number;
  processingPct?: number;
  processingFixed?: number;
  /** Optional cliff threshold (e.g. Poshmark under $15 pays flat $2.95) */
  underAmountThreshold?: number;
  underAmountFlatFee?: number;
  /** Optional cap on percentage fee (e.g. Stripe ACH $5 max) */
  feeCap?: number;
  /** Optional progressive lower rate above a revenue threshold (e.g. eBay 2.35% over $7,500) */
  overAmountThreshold?: number;
  overAmountPct?: number;
}

export interface PlatformAddonToggle {
  id: string;
  label: string;
  pct: number;
  fixed?: number;
  defaultChecked?: boolean;
  /** Optional mutually exclusive group id (at most one active per group) */
  exclusiveGroup?: string;
  description: string;
}

export interface PlatformFaq {
  q: string;
  a: string;
}

export interface PlatformProfile {
  slug: string;
  name: string;
  category: PlatformCategory;
  categoryLabel: string;
  tagline: string;
  defaultSalePrice: number;
  defaultCogs: number;
  defaultShipping: number;
  supportsCogsAndShipping: boolean;
  tiers: PlatformTierOption[];
  addons: PlatformAddonToggle[];
  feeSummaryBullets: string[];
  proTips: string[];
  rivals: string[];
  faqs: PlatformFaq[];
  audit: RecordAuditMeta;
}

export const PLATFORM_CATEGORY_LABELS: Record<PlatformCategory, string> = {
  freelance: 'Freelance Marketplaces',
  ecommerce: 'E-Commerce & Reselling',
  'creator-saas': 'Payments, SaaS & App Stores',
};

const PLATFORM_AUDIT_OVERRIDES: Partial<Record<string, Partial<RecordAuditMeta>>> = {
  upwork: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  fiverr: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  freelancer: { monitorStrategy: 'http-anchor', reviewCadenceDays: 60 },
  etsy: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  ebay: { monitorStrategy: 'http-liveness', reviewCadenceDays: 45 },
  shopify: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  poshmark: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  depop: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  'tiktok-shop': { monitorStrategy: 'http-liveness', reviewCadenceDays: 45 },
  airbnb: {
    monitorStrategy: 'http-anchor',
    reviewCadenceDays: 45,
    scheduledEvents: [
      {
        date: '2027-01-15',
        summary: 'Verify whether legacy 3% Split-Fee tier has been fully retired globally',
        severity: 'info',
      },
    ],
  },
  paypal: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  'lemon-squeezy': {
    monitorStrategy: 'http-anchor',
    reviewCadenceDays: 30,
    scheduledEvents: [
      {
        date: '2027-03-31',
        summary:
          'Lemon Squeezy stops processing all payments; archive or migrate calculator to Stripe Managed Payments',
        severity: 'critical',
      },
    ],
  },
  paddle: { monitorStrategy: 'http-anchor', reviewCadenceDays: 60 },
  'apple-app-store': { monitorStrategy: 'http-anchor', reviewCadenceDays: 60 },
  steam: { monitorStrategy: 'http-anchor', reviewCadenceDays: 60 },
  patreon: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
  substack: { monitorStrategy: 'rss-and-search', reviewCadenceDays: 45 },
};

const PLATFORMS_RAW: Omit<PlatformProfile, 'audit'>[] = [
  {
    slug: 'upwork',
    name: 'Upwork',
    category: 'freelance',
    categoryLabel: 'Freelance Marketplaces',
    tagline: 'Calculate Upwork 0%–15% variable freelancer service fees and reverse-price your hourly or fixed-price bids.',
    defaultSalePrice: 1000,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'standard-10', label: 'Typical Variable Contract (10%)', platformPct: 0.10 },
      { id: 'variable-15', label: 'High Variable Tier (15%)', platformPct: 0.15 },
      { id: 'variable-5', label: 'Low Variable Tier (5%)', platformPct: 0.05 },
      { id: 'direct-0', label: 'Direct Contract / Promo Tier (0%)', platformPct: 0.0 },
    ],
    addons: [
      { id: 'fx-withdrawal', label: 'Cross-Border / Direct-to-Local Withdrawal (~2.0%)', pct: 0.02, description: 'Models currency spread or wire conversion fees outside free US ACH.' },
      { id: 'boosted-connects', label: 'Amortized Proposal / Connects Overhead (1.5%)', pct: 0.015, description: 'Optional allowance for Connects spent acquiring the client.' },
    ],
    feeSummaryBullets: [
      'Since May 2025, Upwork applies a 0%–15% variable freelancer service fee depending on contract type, skill demand, and client history (10% is illustrative).',
      'Direct Contracts and select promo tiers can drop to 0%, while high-demand or short-term tiers can reach 15%.',
      'US ACH withdrawals are $0, whereas USD wire transfers cost $50 and non-USD local payouts incur conversion spreads.',
    ],
    proTips: [
      'Always check the exact variable fee % displayed on the proposal screen and use Reverse Pricing (at 10%, bid $1,111.11 to net $1,000).',
      'Build retainer milestones rather than one-off gigs to amortize Connects cost to near zero.',
      'Remember Upwork fees reduce your taxable Schedule C profit as a deductible business expense.',
    ],
    rivals: ['fiverr', 'freelancer', 'stripe'],
    faqs: [
      { q: 'How much does Upwork take from freelancers in 2026?', a: 'Upwork applies a variable 0% to 15% freelancer service fee (rolled out starting May 2025) based on category, contract terms, and client history—10% remains a common mid-tier illustration.' },
      { q: 'How do I calculate what to bid on Upwork to keep my full rate?', a: 'Divide your target net payout by (1 - fee rate). At a 10% variable fee, divide desired take-home by 0.90 (1.1111x); at 15%, divide by 0.85 (1.1765x).' },
      { q: 'Are Upwork fees tax deductible for 1099 freelancers?', a: 'Yes. On Schedule C, you report gross client payments and deduct Upwork service fees and Connects as ordinary business expenses.' },
      { q: 'Does Upwork charge a fee to withdraw to a US bank account?', a: 'Standard ACH transfers to a US bank account are free, whereas USD wire transfers ($50) and non-USD currency conversions incur additional fees.' },
    ],
  },
  {
    slug: 'fiverr',
    name: 'Fiverr',
    category: 'freelance',
    categoryLabel: 'Freelance Marketplaces',
    tagline: 'Calculate Fiverr’s 20% seller commission and find the exact gig price needed to hit your target payout.',
    defaultSalePrice: 250,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'standard-20', label: 'Standard Fiverr Order (20%)', platformPct: 0.20 },
    ],
    addons: [
      { id: 'fiverr-ads', label: 'Fiverr Promoted Gigs / Seller Plus Budget (5%)', pct: 0.05, description: 'Optional ad spend / Seller Plus allocation per order.' },
      { id: 'payout-fee', label: 'PayPal / Fast Payout Withdrawal Fee ($3.00)', pct: 0, fixed: 3.0, description: 'Covers Payoneer/PayPal withdrawal fees on smaller payouts.' },
    ],
    feeSummaryBullets: [
      'Fiverr deducts a flat 20% commission from every order, custom offer, gig extra, and buyer tip.',
      'To walk away with $100 net after Fiverr’s 20% cut, your gig must be priced at $125.00.',
      'Promoted Gigs charge CPC clicks separately and should be budgeted as an effective percentage of revenue.',
    ],
    proTips: [
      'Price packages in multiples that protect margin after the 20% cut—multiply desired net by 1.25.',
      'Use custom milestone offers for larger scopes so you do not lose fixed withdrawal fees repeatedly.',
      'Track your Promoted Gigs ROAS weekly and pause keywords whose ad cost pushes total take above 30%.',
    ],
    rivals: ['upwork', 'freelancer', 'gumroad'],
    faqs: [
      { q: 'Does Fiverr take 20% of tips too?', a: 'Yes. Fiverr applies the same 20% service commission to base gig packages, extras, milestones, and client tips.' },
      { q: 'What should I charge on Fiverr to make $500?', a: 'Divide $500 by 0.80, which equals $625.00 before taxes or optional withdrawal fees.' },
      { q: 'Why does Fiverr charge 20% while Upwork charges 10%?', a: 'Fiverr acts as an inbound marketplace storefront without paid bidding for standard organic leads, pricing discovery into its 20% commission.' },
      { q: 'Are Fiverr fees deducted automatically before payout?', a: 'Yes. You see 80% of the order value credited to your pending clearance balance immediately upon order completion.' },
    ],
  },
  {
    slug: 'freelancer',
    name: 'Freelancer.com',
    category: 'freelance',
    categoryLabel: 'Freelance Marketplaces',
    tagline: 'Model Freelancer.com’s 10% or $5 minimum project fee (and hourly 10% rate) with reverse pricing.',
    defaultSalePrice: 120,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'fixed-10-min5', label: 'Fixed Project (10% or $5.00 min)', platformPct: 0.10, platformMin: 5.0 },
      { id: 'hourly-10', label: 'Hourly Contract (10% flat)', platformPct: 0.10 },
      { id: 'preferred-15', label: 'Recruiter / Preferred Project (15%)', platformPct: 0.15, platformMin: 5.0 },
    ],
    addons: [
      { id: 'express-payout', label: 'Express / PayPal Withdrawal Cost (2%)', pct: 0.02, description: 'Optional fee estimate for non-free payout methods.' },
    ],
    feeSummaryBullets: [
      'Fixed-price projects charge 10% of the total award or $5.00 USD, whichever is greater.',
      'Because of the $5 minimum, micro-projects under $50 suffer a steep effective fee rate (up to 50% on a $10 task!).',
      'Hourly projects are billed straight at 10% with no $5 per-invoice floor.',
    ],
    proTips: [
      'Avoid bidding on fixed-price jobs below $50 where the $5.00 minimum fee wipes out margin.',
      'Keep bids above $75 or bundle small tasks into one milestone to stay safely in the 10% zone.',
      'Compare net payouts against direct Stripe invoicing once relationships mature outside platform terms.',
    ],
    rivals: ['upwork', 'fiverr', 'stripe'],
    faqs: [
      { q: 'When does Freelancer.com’s $5 minimum fee trigger?', a: 'Any fixed-price project awarded for under $50 triggers the $5.00 minimum instead of 10%. Above $50, the fee scales linearly at 10%.' },
      { q: 'What is the fee on a $25 fixed Freelancer.com job?', a: 'You pay $5.00 (a 20% effective fee), leaving $20.00 before withdrawal fees.' },
      { q: 'Do preferred freelancer projects cost more?', a: 'Recruiter-assisted or Preferred Freelancer projects can carry a 15% project fee instead of 10%.' },
      { q: 'How do I price a fixed project to net $100?', a: 'Since $100 net requires >$50 gross, divide $100 by 0.90 to bid $111.11.' },
    ],
  },
  {
    slug: 'etsy',
    name: 'Etsy',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate Etsy’s listing, 6.5% transaction, payment processing, and optional 15% Offsite Ads fees.',
    defaultSalePrice: 45,
    defaultCogs: 12,
    defaultShipping: 5,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'us-standard', label: 'US Seller Standard (6.5% + 3% + $0.25 + $0.20)', platformPct: 0.065, platformFixed: 0.20, processingPct: 0.03, processingFixed: 0.25 },
      { id: 'uk-ca-eu', label: 'Cross-Border / Non-US Standard (6.5% + 4% + $0.30 + $0.20)', platformPct: 0.065, platformFixed: 0.20, processingPct: 0.04, processingFixed: 0.30 },
    ],
    addons: [
      { id: 'offsite-ads-15', label: 'Offsite Ads Attribution (15% < $10k/yr)', pct: 0.15, exclusiveGroup: 'etsy-offsite-ads', description: 'Applied when a sale originates from an Etsy Offsite Ad (mandatory 12% above $10k/yr).' },
      { id: 'offsite-ads-12', label: 'Offsite Ads Attribution (12% > $10k/yr)', pct: 0.12, exclusiveGroup: 'etsy-offsite-ads', description: 'Discounted Offsite Ads fee for shops exceeding $10,000 annual revenue.' },
    ],
    feeSummaryBullets: [
      'Every Etsy sale triggers a $0.20 listing fee, a 6.5% transaction fee on item + shipping, and 3.0% + $0.25 US payment processing.',
      'Combined base Etsy fees equal roughly 9.5% + $0.45 per single-item order.',
      'If an order converts via Offsite Ads, Etsy adds an extra 12%–15% commission on the order total.',
    ],
    proTips: [
      'Build at least a 15% buffer into SKU pricing if you cannot opt out of Offsite Ads.',
      'Encourage multi-quantity bundles so the fixed $0.20 listing + $0.25 payment fees spread across more units.',
      'Remember Etsy applies its 6.5% transaction fee to shipping charges too—do not underprice shipping.',
    ],
    rivals: ['shopify', 'ebay', 'amazon-fba'],
    faqs: [
      { q: 'What is Etsy’s total fee percentage per sale in 2026?', a: 'For US sellers without Offsite Ads, Etsy’s combined fee is 9.5% plus $0.45 ($0.20 listing + 6.5% transaction + 3% + $0.25 processing).' },
      { q: 'Does Etsy charge fees on shipping revenue?', a: 'Yes. Both the 6.5% transaction fee and the 3% payment processing fee apply to the item price plus shipping charged to the buyer.' },
      { q: 'Can you turn off Etsy Offsite Ads?', a: 'Shops under $10,000 in trailing 12-month sales can opt out. Once a shop crosses $10,000, Offsite Ads becomes mandatory at a 12% fee on attributed sales.' },
      { q: 'How do I price an Etsy item to clear $25 profit?', a: 'Switch the calculator above to Reverse Pricing, enter your COGS and shipping costs, and set Desired Net Profit to $25.' },
    ],
  },
  {
    slug: 'ebay',
    name: 'eBay',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate eBay final value fees, per-order fixed charges, and promoted listing margins.',
    defaultSalePrice: 65,
    defaultCogs: 25,
    defaultShipping: 8,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'most-categories', label: 'Most Categories (13.6% up to $7.5k, 2.35% over + $0.40)', platformPct: 0.136, platformFixed: 0.40, overAmountThreshold: 7500, overAmountPct: 0.0235 },
      { id: 'store-discounted', label: 'eBay Store Subscriber Avg (12.7% up to $7.5k, 2.35% over + $0.40)', platformPct: 0.127, platformFixed: 0.40, overAmountThreshold: 7500, overAmountPct: 0.0235 },
      { id: 'sneakers-over-150', label: 'Athletic Shoes >= $150 (8% + $0 Order Fee)', platformPct: 0.08, platformFixed: 0 },
      { id: 'under-10-order', label: 'Orders <= $10 (13.6% + $0.30)', platformPct: 0.136, platformFixed: 0.30 },
    ],
    addons: [
      { id: 'promoted-5', label: 'Promoted Listings General (5%)', pct: 0.05, description: 'Optional ad rate if the item sells through a Promoted Listings General click.' },
      { id: 'international-165', label: 'International Sale Fee (+1.65%)', pct: 0.0165, description: 'Extra fee when the buyer’s registered address is outside the US.' },
    ],
    feeSummaryBullets: [
      'Most eBay categories charge a 13.6% Final Value Fee plus $0.40 per order (or $0.30 on orders $10 and under); Store subscribers average ~12.7% + $0.40.',
      'Final value fees are calculated on the total amount of the sale—including shipping and sales tax collected by eBay.',
      'Promoted Listings General ad percentages stack directly on top of the final value fee when attributed within 30 days.',
    ],
    proTips: [
      'Account for buyer sales tax impact: eBay’s percentage fee applies to the tax-inclusive total, adding roughly ~1% effective drag.',
      'Test a 2%–3% Promoted Listings General rate before jumping to eBay’s suggested double-digit ad rates.',
      'For high-volume inventory, an eBay Basic Store subscription often pays for itself via the ~0.9% FVF discount.',
    ],
    rivals: ['mercari', 'poshmark', 'etsy'],
    faqs: [
      { q: 'What is eBay’s final value fee in 2026?', a: 'In most general categories, eBay charges 13.6% on total order amount up to $7,500 plus $0.40 per order ($0.30 if total <= $10); Store subscribers average ~12.7% + $0.40, and sneakers $150+ pay 8% with $0 order fee.' },
      { q: 'Does eBay charge fees on shipping and sales tax?', a: 'Yes. eBay calculates final value fees on item price, shipping charged to the buyer, and applicable sales tax.' },
      { q: 'How does Promoted Listings General attribution work on eBay?', a: 'Under Promoted Listings General (CPS), you pay the ad percentage when any buyer clicks your promoted listing (or another promoted ad for the same seller under halo attribution) and purchases within 30 days—organic non-click purchases pay $0 ad fee.' },
      { q: 'Is eBay cheaper than Poshmark?', a: 'Above $15, eBay (13.6% + $0.40) is meaningfully cheaper than Poshmark (20%), though eBay charges on shipping while Poshmark uses flat buyer-paid shipping labels.' },
    ],
  },
  {
    slug: 'shopify',
    name: 'Shopify',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate Shopify Payments card processing fees, third-party gateway fees, and real product margin.',
    defaultSalePrice: 80,
    defaultCogs: 22,
    defaultShipping: 6,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'basic', label: 'Shopify Basic (2.9% + $0.30)', platformPct: 0, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'grow', label: 'Shopify Grow Plan (2.7% + $0.30)', platformPct: 0, processingPct: 0.027, processingFixed: 0.30 },
      { id: 'advanced', label: 'Shopify Advanced (2.5% + $0.30)', platformPct: 0, processingPct: 0.025, processingFixed: 0.30 },
    ],
    addons: [
      { id: 'third-party-2', label: 'Third-Party Gateway Surcharge (+2.0% Basic)', pct: 0.02, description: 'Shopify surcharge if you bypass Shopify Payments on Basic (1% on Grow, 0.6% on Advanced).' },
      { id: 'intl-card', label: 'International / Currency Conversion (+1.5%)', pct: 0.015, description: 'Additional cross-border card or currency FX fee.' },
    ],
    feeSummaryBullets: [
      'With Shopify Payments enabled, Basic stores pay 2.9% + $0.30 per online card transaction and 0% Shopify transaction fee.',
      'Higher plans lower card rates to 2.7% (Grow) and 2.5% (Advanced), saving thousands at scale.',
      'Using an external payment gateway triggers an extra 0.6%–2.0% Shopify transaction surcharge.',
    ],
    proTips: [
      'Always enable Shopify Payments whenever eligible to eliminate the extra 2% third-party transaction fee.',
      'Once monthly card volume passes ~$12,000–$15,000, compare upgrading from Basic to Grow purely on the 0.2% card fee savings.',
      'Monitor app subscriptions and CAC separately from checkout fees to keep true contribution margin above 35%.',
    ],
    rivals: ['etsy', 'stripe', 'tiktok-shop'],
    faqs: [
      { q: 'Does Shopify take a percentage of every sale?', a: 'If you use Shopify Payments, Shopify takes 0% platform commission—you only pay card processing (2.5%–2.9% + $0.30) plus your monthly plan.' },
      { q: 'When does Shopify charge a 2% transaction fee?', a: 'The 2% surcharge applies on Shopify Basic only when you use an outside payment processor instead of Shopify Payments.' },
      { q: 'What does a $100 Shopify Basic order cost in card fees?', a: 'At 2.9% + $0.30, processing costs $3.20, leaving $96.80 before product cost, shipping, and ad spend.' },
      { q: 'Is Shopify cheaper than Etsy?', a: 'Per transaction, Shopify (2.9% + $0.30) is over 6% cheaper than Etsy (9.5% + $0.45), though Shopify requires bringing your own traffic.' },
    ],
  },
  {
    slug: 'amazon-fba',
    name: 'Amazon FBA',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Estimate Amazon 15% referral fees, FBA fulfillment pick-and-pack costs, and net unit margin.',
    defaultSalePrice: 39.99,
    defaultCogs: 9.50,
    defaultShipping: 1.50,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'std-small', label: 'Standard 15% Referral + Small Std FBA ($3.60)', platformPct: 0.15, platformFixed: 3.60 },
      { id: 'std-large', label: 'Standard 15% Referral + Large Std FBA ($5.40)', platformPct: 0.15, platformFixed: 5.40 },
      { id: 'fbm', label: 'FBM / Self-Fulfilled (15% Referral, $0.30 Min, $0 FBA)', platformPct: 0.15, platformFixed: 0, platformMin: 0.30 },
      { id: 'electronics-8', label: 'Consumer Electronics 8% + Std FBA ($4.25)', platformPct: 0.08, platformFixed: 4.25 },
    ],
    addons: [
      { id: 'amazon-ppc', label: 'Target TACoS / Amazon PPC Ad Spend (12%)', pct: 0.12, description: 'Budget for Sponsored Products / Sponsored Brands advertising.' },
      { id: 'storage-returns', label: 'Inbound / Storage / Returns Allowance (3%)', pct: 0.03, description: 'Prorated FBA monthly storage, placement, and return processing drag.' },
    ],
    feeSummaryBullets: [
      'Most Amazon categories carry a 15% referral fee on the gross selling price (minimum $0.30).',
      'FBA fulfillment fees depend on size tier and shipping weight—typically $3.25 to $6.00+ per standard-size unit.',
      'Winning private-label SKUs usually target >= 30% margin before PPC so net profit stays >= 15%–20% after ads.',
    ],
    proTips: [
      'Shaving 0.2 inches off packaging thickness can drop a product into a lower FBA size tier and save $1+ per unit.',
      'Budget inbound placement fees and return damage reserves into your shipping/COGS field before ordering inventory.',
      'Use Reverse Pricing to test whether raising price by $2 covers higher PPC bids without losing conversion.',
    ],
    rivals: ['tiktok-shop', 'shopify', 'ebay'],
    faqs: [
      { q: 'What is Amazon’s standard referral fee?', a: 'Most categories charge 15% of total sales price (minimum $0.30), while consumer electronics sit at 8% and apparel under $15/$20 can qualify for lower tiers.' },
      { q: 'What is the difference between FBA and FBM fees?', a: 'Both pay the same category referral fee, but FBA also deducts Amazon’s pick, pack, and shipping fee instead of you paying postage directly.' },
      { q: 'What is a healthy profit margin for Amazon FBA?', a: 'Most experienced sellers target 25%–35% gross margin pre-advertising and 15%–20% true net profit after PPC.' },
      { q: 'How do I account for Amazon PPC in this calculator?', a: 'Check the Target TACoS / PPC toggle above to simulate your ad spend percentage right alongside referral and FBA fees.' },
    ],
  },
  {
    slug: 'poshmark',
    name: 'Poshmark',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate Poshmark’s $2.95 flat fee under $15 and 20% commission at $15+, plus exact break-even pricing.',
    defaultSalePrice: 35,
    defaultCogs: 8,
    defaultShipping: 0,
    supportsCogsAndShipping: true,
    tiers: [
      {
        id: 'poshmark-standard',
        label: 'Poshmark US Standard ($2.95 under $15; 20% >= $15)',
        platformPct: 0.20,
        underAmountThreshold: 15,
        underAmountFlatFee: 2.95,
      },
    ],
    addons: [
      { id: 'shipping-discount', label: 'Seller Shipping Discount ($1.50 off $6.49 Label)', pct: 0, fixed: 1.50, description: 'USPS Ground Advantage label is $6.49; offering $4.99 discounted shipping deducts $1.50 from seller payout.' },
    ],
    feeSummaryBullets: [
      'Sales under $15 incur a simple flat fee of $2.95 regardless of item category.',
      'Sales of $15 or more pay a straight 20% commission with no separate payment processing fee.',
      'Notice the $15 cliff: selling at $14.99 nets $12.04, whereas selling at $15.00 nets $12.00!',
    ],
    proTips: [
      'Watch out for the $15–$16 dead zone: only price above $15 if you can sell at $16+ (or bundle multiple items).',
      'Remember Offer-to-Likers $4.99 shipping discounts ($1.50 off the $6.49 USPS Ground Advantage label) come straight out of your net payout.',
      'Compare high-ticket items ($150+) against eBay or Depop, where fees are substantially lower than 20%.',
    ],
    rivals: ['mercari', 'depop', 'ebay'],
    faqs: [
      { q: 'What is Poshmark’s fee on a $15 item vs a $14 item?', a: 'A $14 sale pays $2.95 (netting $11.05). A $15 sale crosses into the 20% tier, paying $3.00 (netting $12.00). At $14.99 you actually net $12.04.' },
      { q: 'Does Poshmark charge payment processing fees on top of 20%?', a: 'No. Poshmark’s $2.95 or 20% commission covers payment processing as well.' },
      { q: 'How do seller shipping discounts affect Poshmark payout?', a: 'Poshmark’s standard USPS Ground Advantage shipping label is $6.49. When you send an offer with $4.99 discounted shipping or free shipping, Poshmark deducts the $1.50 subsidy (or full $6.49) directly from your net earnings.' },
      { q: 'What should I price an item at to clear $40 on Poshmark?', a: 'Divide $40 by 0.80 to get $50.00 (or add any COGS/shipping discount before dividing by 0.80).' },
    ],
  },
  {
    slug: 'mercari',
    name: 'Mercari',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate Mercari’s 10% selling fee (on item price + buyer shipping) and payout costs.',
    defaultSalePrice: 40,
    defaultCogs: 10,
    defaultShipping: 0,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'mercari-10', label: 'Mercari US Standard (10% on Item + Buyer Shipping)', platformPct: 0.10 },
    ],
    addons: [
      { id: 'instant-pay', label: 'Instant Pay Fee ($3.00; ACH is $0)', pct: 0, fixed: 3.0, description: 'Optional $3.00 flat fee for Instant Pay debit transfers; standard ACH bank deposits are $0.' },
    ],
    feeSummaryBullets: [
      'Mercari charges sellers a flat 10% selling fee applied to both the item sale price and buyer-paid shipping.',
      'Buyers separately pay a 3.6% Buyer Protection fee at checkout; sellers have no separate 2.9% payment processing fee.',
      'Standard ACH direct deposits are $0, while Instant Pay transfers cost $3.00 per withdrawal.',
    ],
    proTips: [
      'Always enter buyer-paid shipping in the calculator above so the 10% selling fee on postage is factored into your profit.',
      'Use standard $0 ACH bank deposits instead of $3.00 Instant Pay whenever cash flow allows.',
      'Use Reverse Pricing before accepting lowball offers so you never drop below your minimum COGS margin.',
    ],
    rivals: ['poshmark', 'ebay', 'depop'],
    faqs: [
      { q: 'What is Mercari’s seller fee in 2026?', a: 'Mercari charges sellers a flat 10% selling fee calculated on the item price plus buyer-paid shipping, while buyers separately pay a 3.6% Buyer Protection fee.' },
      { q: 'Does Mercari charge 10% on buyer-paid shipping too?', a: 'Yes. Mercari applies its 10% seller fee to the combined item price and buyer-paid shipping label charge, with no separate 2.9% card processing surcharge.' },
      { q: 'How much do I make on a $50 Mercari sale?', a: 'With $0 buyer shipping, the 10% ($5.00) fee leaves $45.00 via $0 ACH transfer; if the buyer also pays $6 shipping, Mercari takes 10% of $56 ($5.60), leaving $44.40.' },
      { q: 'What are Mercari’s withdrawal fees in 2026?', a: 'Standard ACH bank deposits cost $0, whereas Instant Pay debit-card transfers incur a $3.00 flat fee.' },
    ],
  },
  {
    slug: 'depop',
    name: 'Depop',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate Depop’s 0% US/UK selling fee, 3.3% + $0.45 processing, and 12% Boosted listing fee.',
    defaultSalePrice: 38,
    defaultCogs: 9,
    defaultShipping: 0,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'depop-us-0', label: 'Depop US Standard (0% Selling + 3.3% + $0.45)', platformPct: 0, processingPct: 0.033, processingFixed: 0.45 },
      { id: 'depop-legacy-10', label: 'International Outside US/UK/AU (10% + 3.3% + $0.45)', platformPct: 0.10, processingPct: 0.033, processingFixed: 0.45 },
    ],
    addons: [
      { id: 'depop-boosted', label: 'Depop Boosted Listing Fee (+12%)', pct: 0.12, description: 'Effective March 23, 2026 (up from 8%): charged when the buyer purchases through a Boosted tile click.' },
    ],
    feeSummaryBullets: [
      'US and UK sellers enjoy 0% Depop selling fees, paying only payment processing (3.3% + $0.45 in the US; 2.9% + £0.30 in the UK).',
      'Effective March 23, 2026, Depop Boosted Listings cost 12% (up from 8%) on attributed orders—making total boosted US fees 15.3% + $0.45.',
      'Note that processing and Boosted fees apply to the total order amount including shipping.',
    ],
    proTips: [
      'Cross-list vintage streetwear and Y2K apparel on Depop first to retain ~95% of your sale price on non-boosted orders.',
      'Re-evaluate Boosted Listings after the March 2026 increase to 12%—toggle it off on high-demand items that sell organically.',
      'Factor buyer-paid shipping vs free shipping carefully before accepting bundle offers.',
    ],
    rivals: ['poshmark', 'mercari', 'ebay'],
    faqs: [
      { q: 'Is Depop really 0% selling fees now?', a: 'For US, UK, and AU listings, Depop removed its 10% selling fee, leaving only payment processing (3.3% + $0.45 in the US; 2.9% + £0.30 in the UK). Orders outside US/UK/AU still pay 10%.' },
      { q: 'How much does Depop Boosted Listings cost in 2026?', a: 'Effective March 23, 2026, Depop raised Boosted Listings from 8% to 12% on the total sale amount when a buyer clicks your boosted listing and purchases.' },
      { q: 'How much do I keep on a $40 Depop sale?', a: 'Without boosting, 3.3% + $0.45 equals $1.77, leaving you $38.23 (over 95.5% of the item price). On a boosted click (15.3% + $0.45 = $6.57), you keep $33.43.' },
      { q: 'Is Depop cheaper than Poshmark and Mercari?', a: 'On organic sales, Depop (3.3% + $0.45) is dramatically cheaper than Mercari (10%) and Poshmark (20%), though boosted sales (15.3% + $0.45) sit closer to eBay.' },
    ],
  },
  {
    slug: 'stockx',
    name: 'StockX',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate StockX seller level commissions (7%–9%), 3% processing, and $5.00 shipping.',
    defaultSalePrice: 220,
    defaultCogs: 140,
    defaultShipping: 5,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'level-1', label: 'Seller Level 1 (9.0% + 3% Processing, $5.00 Min)', platformPct: 0.09, processingPct: 0.03, platformMin: 5.0 },
      { id: 'level-2', label: 'Seller Level 2 (8.5% + 3% Processing, $5.00 Min)', platformPct: 0.085, processingPct: 0.03, platformMin: 5.0 },
      { id: 'level-3', label: 'Seller Level 3 (8.0% + 3% Processing, $5.00 Min)', platformPct: 0.08, processingPct: 0.03, platformMin: 5.0 },
      { id: 'level-4', label: 'Seller Level 4 (7.5% + 3% Processing, $5.00 Min)', platformPct: 0.075, processingPct: 0.03, platformMin: 5.0 },
      { id: 'level-5', label: 'Seller Level 5 (7.0% + 3% Processing, $5.00 Min)', platformPct: 0.07, processingPct: 0.03, platformMin: 5.0 },
    ],
    addons: [
      { id: 'minimum-fee-floor', label: 'Express / Priority Shipping Surcharge ($5.00)', pct: 0, fixed: 5, description: 'Optional $5.00 allowance for Express Ship or priority fulfillment adjustments (the $5.00 base seller minimum is already enforced automatically).' },
    ],
    feeSummaryBullets: [
      'StockX charges a tiered transaction fee from 9.0% (Level 1) down to 7.0% (Level 5), plus a flat 3.0% payment processing fee (minimum $5.00 seller fee).',
      'Standard US sellers pay a $5.00 flat shipping fee deduction reflected directly in net payout.',
      'Total fee drag for new Level 1 sellers sits at 12.0% plus $5.00 US seller shipping.',
    ],
    proTips: [
      'Hit Level 2 or Level 3 early with quick small-margin flips if you plan to move high-ticket sneakers where 1% saves big money.',
      'Use Bulk Shipping when mailing multiple sold pairs on the same day to reduce shipping drag.',
      'Always use Reverse Pricing on target Ask prices before accepting low Bids.',
    ],
    rivals: ['ebay', 'poshmark', 'depop'],
    faqs: [
      { q: 'What is the total StockX fee for Level 1 sellers?', a: 'Level 1 sellers pay a 9.0% transaction fee plus a 3.0% payment processing fee (12.0% combined, $5.00 minimum seller fee), plus $5.00 flat US seller shipping.' },
      { q: 'How do I unlock lower StockX seller fees?', a: 'Quarterly sales count and total dollar volume move you from Level 1 (9%) up to Level 5 (7%), cutting fees by up to 2%.' },
      { q: 'Does StockX charge a minimum transaction fee on cheap items?', a: 'Yes. StockX enforces a $5.00 minimum seller transaction fee floor on low-ticket items, so verify payout before listing items under $60.' },
      { q: 'What Ask price nets $200 on StockX at Level 1?', a: 'At 12% combined fees plus $5.00 US shipping, ($200 + $5) / 0.88 = $232.95 Ask price to clear $200.' },
    ],
  },
  {
    slug: 'tiktok-shop',
    name: 'TikTok Shop',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate TikTok Shop US referral fees, bundle discounts, creator affiliates, and net margin.',
    defaultSalePrice: 35,
    defaultCogs: 8,
    defaultShipping: 4.5,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'standard-6', label: 'US Standard Referral Fee (6.0%)', platformPct: 0.06 },
      { id: 'tier-8', label: 'Expanded / 8% Referral Tier (8.0%)', platformPct: 0.08 },
      { id: 'jewelry-5', label: 'Pre-Owned / Select 5% Category (5.0%)', platformPct: 0.05 },
    ],
    addons: [
      { id: 'affiliate-10', label: 'Creator Affiliate Commission (10%)', pct: 0.10, description: 'Open/Target Collaboration commission (often 10%–20%+) paid to TikTok creators.' },
      { id: 'free-ship-cofund', label: 'Co-Funded Free Shipping / Promo (3%)', pct: 0.03, description: 'Estimated share of shipping co-funding or flash coupon discount.' },
    ],
    feeSummaryBullets: [
      'TikTok Shop’s standard US referral fee (6%–8%) is calculated on (Customer Payment + Platform-Funded Discounts - Sales Tax), while seller-funded bundle/coupon discounts reduce the fee base.',
      'Creator affiliate commissions (typically 10%–20%+) stack directly on top of the 6%–8% referral fee when orders convert from videos or Lives.',
      'For buyer-fault or merchant-return refunds, TikTok deducts a refund administration fee equal to 20% of the refunded referral fee (capped at $5.00 per order).',
    ],
    proTips: [
      'Use 2-pack or 3-pack bundle pricing to dilute $4.50–$6.00 shipping costs—remember seller-funded bundle discounts lower the referral fee base whereas TikTok-funded coupons remain in the fee base.',
      'Price TikTok Shop SKUs with enough headroom for a 10%–20% creator commission while maintaining >= 20% net margin.',
      'Reserve your highest affiliate rates (15%–20%+) only for proven top-converting creators via Targeted Collaboration.',
    ],
    rivals: ['amazon-fba', 'shopify', 'etsy'],
    faqs: [
      { q: 'What is the TikTok Shop seller fee in the US?', a: 'Most established US sellers pay a 6% to 8% referral fee per order (including payment processing), calculated on Customer Payment + Platform Discounts - Sales Tax.' },
      { q: 'How do bundle pricing and seller vs platform discounts affect TikTok Shop fees?', a: 'Seller-funded bundle discounts reduce the item price before TikTok computes its 6%–8% referral fee, whereas platform-funded coupons are added back into the taxable commission base (Customer Payment + Platform Discounts - Sales Tax).' },
      { q: 'Does TikTok Shop charge extra for affiliate creators and refunds?', a: 'Yes. Creator affiliate commissions (10%–20%+) stack on top of the referral fee, and refunded orders incur a 20% refund administration fee on the refunded commission (capped at $5.00).' },
      { q: 'Is TikTok Shop cheaper than Amazon FBA?', a: 'Base referral fees (6%–8%) are lower than Amazon’s 15%, though shipping and stacked 10%–20% creator affiliate commissions often bring total variable costs to a similar range.' },
    ],
  },
  {
    slug: 'airbnb',
    name: 'Airbnb',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce & Reselling',
    tagline: 'Calculate Airbnb’s default 15.5% Host-Only service fee vs legacy 3% split-fee and net booking payouts.',
    defaultSalePrice: 600,
    defaultCogs: 95,
    defaultShipping: 0,
    supportsCogsAndShipping: true,
    tiers: [
      { id: 'host-only-155', label: 'Single Service Fee / Host-Only (15.5%)', platformPct: 0.155 },
      { id: 'split-3', label: 'Legacy Split-Fee (3.0% — Non-Migrated)', platformPct: 0.03 },
    ],
    addons: [
      { id: 'cohost-10', label: 'Property Manager / Co-Host Share (12%)', pct: 0.12, description: 'Optional management fee if using a co-host or PMS operator.' },
    ],
    feeSummaryBullets: [
      'Airbnb’s unified Single Service Fee (Host-Only) charges hosts 15.5% of the reservation subtotal (nightly rate + cleaning fee), with guests seeing 0% extra service fee at checkout.',
      'Legacy individual hosts not yet migrated to Single Service Fee pay 3.0% under Split-Fee while guests pay ~14%–16%.',
      'Enter turnover/cleaning/utilities in Product Cost above to view true net cash flow per reservation.',
    ],
    proTips: [
      'When pricing under Host-Only 15.5%, use Reverse Pricing (divide target net + turnover cost by 0.845, a +18.3% gross-up) so net payouts remain intact.',
      'Remember Airbnb calculates its 15.5% (or 3%) commission on both the nightly subtotal AND your cleaning fee.',
      'Track local occupancy taxes separately—Airbnb collects and remits many jurisdictions automatically, but verify your city.',
    ],
    rivals: ['stripe', 'shopify', 'upwork'],
    faqs: [
      { q: 'What is the Airbnb host fee in 2026?', a: 'Airbnb’s Single Service Fee (Host-Only) structure is 15.5% (with zero added guest fee at checkout), while non-migrated individual accounts still on Legacy Split-Fee pay 3.0%.' },
      { q: 'Does Airbnb charge its 15.5% fee on my cleaning fee?', a: 'Yes. Host service fees are calculated on the entire reservation subtotal, including nightly rate, cleaning fee, and extra guest fees (excluding taxes).' },
      { q: 'How much should I raise nightly rates to offset the 15.5% Single Service Fee?', a: 'Divide your target payout by 0.845 (roughly an 18.3% increase over your previous net-of-split price) so guest checkout total stays nearly flat while your net payout matches.' },
      { q: 'How do I calculate what reservation subtotal nets $500 under 15.5% vs 3%?', a: 'Divide $500 plus your turnover costs by 0.845 under Host-Only 15.5% (or by 0.97 under Legacy 3% Split-Fee).' },
    ],
  },
  {
    slug: 'stripe',
    name: 'Stripe',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate Stripe card processing, Invoicing Starter/Plus, ACH caps, and international gross-ups.',
    defaultSalePrice: 500,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'us-card', label: 'Standard US Card (2.9% + $0.30)', platformPct: 0, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'ach-direct', label: 'ACH Direct Debit (0.8%, capped at $5.00)', platformPct: 0, processingPct: 0.008, feeCap: 5.0 },
      { id: 'stripe-invoicing', label: 'Stripe Invoicing Starter (2.9% + 0.4% + $0.30)', platformPct: 0.004, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'stripe-invoicing-plus', label: 'Stripe Invoicing Plus (2.9% + 0.5% + $0.30)', platformPct: 0.005, processingPct: 0.029, processingFixed: 0.30 },
    ],
    addons: [
      { id: 'intl-card', label: 'International Card (+1.5%)', pct: 0.015, description: 'Applied to cards issued outside the United States.' },
      { id: 'currency-fx', label: 'Currency Conversion (+1.0%)', pct: 0.01, description: 'Applied when Stripe converts non-USD settlement currency.' },
      { id: 'billing-07', label: 'Stripe Billing Recurring SaaS (+0.7%)', pct: 0.007, description: 'Optional fee for Stripe Billing subscription management.' },
    ],
    feeSummaryBullets: [
      'Standard domestic card charges cost 2.9% + $0.30 per successful transaction.',
      'International cards add +1.5% (and +1.0% if currency conversion is required), bringing cross-border card fees up to 5.4% + $0.30.',
      'ACH Direct Debit costs just 0.8% capped at $5.00 max—saving big money on B2B invoices over $625.',
    ],
    proTips: [
      'For US B2B invoices above $500, enable ACH Direct Debit so a $5,000 invoice costs $5 instead of $145.30.',
      'Use Reverse Pricing to build processing costs cleanly into client retainers rather than eating 3%–5%.',
      'Note that Stripe generally does not refund processing fees when issuing full refunds.',
    ],
    rivals: ['paypal', 'paddle', 'lemon-squeezy'],
    faqs: [
      { q: 'How much does Stripe charge on a $1,000 invoice?', a: 'A domestic card costs $29.30 (2.9% + $0.30), leaving $970.70. Paid via Stripe ACH Direct Debit, the same $1,000 invoice costs only $5.00.' },
      { q: 'What should I invoice on Stripe to receive exactly $1,000?', a: 'For standard 2.9% + $0.30 domestic cards, add $0.30 and divide by 0.971: invoice $1,030.18.' },
      { q: 'Does Stripe charge extra for international cards?', a: 'Yes. Cards issued outside your account’s country incur +1.5%, plus another +1.0% if currency conversion is needed.' },
      { q: 'What is the maximum fee on Stripe ACH?', a: 'Stripe ACH Direct Debit charges 0.8% with a strict $5.00 cap per transaction, kicking in at $625.' },
    ],
  },
  {
    slug: 'paypal',
    name: 'PayPal',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate PayPal US & UK commercial fees, Venmo, P2P Goods & Services, and invoice gross-ups.',
    defaultSalePrice: 300,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'paypal-checkout', label: 'PayPal Checkout / Pay with Venmo (3.49% + $0.49)', platformPct: 0, processingPct: 0.0349, processingFixed: 0.49 },
      { id: 'paypal-invoice', label: 'Standard Cards (2.99% + $0.49)', platformPct: 0, processingPct: 0.0299, processingFixed: 0.49 },
      { id: 'paypal-p2p-gs', label: 'Send/Receive Goods & Services P2P (2.99% Flat)', platformPct: 0, processingPct: 0.0299 },
      { id: 'paypal-qr', label: 'PayPal QR Code In-Person (2.29% + $0.09)', platformPct: 0, processingPct: 0.0229, processingFixed: 0.09 },
    ],
    addons: [
      { id: 'intl-15', label: 'International Commercial Fee (+1.5%)', pct: 0.015, description: 'PayPal cross-border surcharge when buyer and seller are in different countries.' },
    ],
    feeSummaryBullets: [
      'US PayPal Checkout / Venmo payments cost 3.49% + $0.49, standard cards cost 2.99% + $0.49, and P2P Goods & Services payments are 2.99% flat.',
      'PayPal UK 2026 commercial rates are 2.9% + £0.30 (1.2% + £0.30 for guest card checkout), plus +1.29% EEA / +1.99% Rest-of-World cross-border and ~3.0% FX spread.',
      'US international commercial invoices add +1.5% cross-border fee (plus FX spread if converting currencies).',
    ],
    proTips: [
      'Always use Reverse Pricing when clients insist on paying via PayPal Goods & Services so you keep your full quoted rate.',
      'For recurring $1,000+ US client work, steer clients toward bank ACH rather than PayPal Checkout to save $35+ per invoice.',
      'Avoid PayPal currency conversion inside the wallet when possible—hold USD/GBP or compare Wise/bank FX spreads.',
    ],
    rivals: ['stripe', 'paddle', 'upwork'],
    faqs: [
      { q: 'How much is the PayPal Goods & Services fee in 2026?', a: 'US P2P Goods & Services transfers cost 2.99% flat, standard card checkouts cost 2.99% + $0.49, and PayPal Checkout / Pay with Venmo buttons cost 3.49% + $0.49.' },
      { q: 'What are PayPal UK seller fees in 2026?', a: 'PayPal UK commercial transactions carry 2.9% + £0.30 (or 1.2% + £0.30 for UK guest card checkouts), plus +1.29% EEA / +1.99% Rest-of-World international fees and ~3.0% FX conversion spread.' },
      { q: 'How much should I request via PayPal to receive $500?', a: 'At 3.49% + $0.49, request $518.59. At 2.99% + $0.49, request $515.92. At 2.99% flat P2P Goods & Services, request $515.41.' },
      { q: 'Is Stripe or PayPal cheaper for freelancers?', a: 'Stripe (2.9% + $0.30, and $5-capped ACH) is cheaper across virtually every invoice size than PayPal’s 2.99%–3.49% + $0.49.' },
    ],
  },
  {
    slug: 'gumroad',
    name: 'Gumroad',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Compare Gumroad’s Direct 10% + $0.50 (or 5% >$20k/mo) vs Gumroad Discover’s 30% cut.',
    defaultSalePrice: 49,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'direct-sale', label: 'Direct Link Sale (10% + $0.50 + 2.9% + $0.30)', platformPct: 0.10, platformFixed: 0.50, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'direct-20k-volume', label: 'Direct > $20k/mo Volume Tier (5% + $0.50 + 2.9% + $0.30)', platformPct: 0.05, platformFixed: 0.50, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'discover-30', label: 'Gumroad Discover Marketplace (30% Total)', platformPct: 0.30 },
    ],
    addons: [
      { id: 'affiliate-10', label: 'Creator Affiliate Commission (10%)', pct: 0.10, description: 'Optional commission paid to partners referring buyers.' },
    ],
    feeSummaryBullets: [
      'Direct sales via your own link pay Gumroad’s 10% + $0.50 fee (dropping to 5% + $0.50 above $20,000/month) plus ~2.9% + $0.30 payment processing.',
      'Orders generated organically through Gumroad Discover carry a flat 30% total cut.',
      'Gumroad handles global VAT/sales tax remittance as a Merchant of Record.',
    ],
    proTips: [
      'Avoid selling $3–$5 micro-ebooks directly on Gumroad—the $0.80 fixed overhead eats 16%–26% on top of percentages.',
      'Once your digital product clears $1,000+/month from your own audience, compare Paddle (5% + $0.50 all-in) to save ~8% margin.',
      'Leave Discover enabled only for front-end lead magnets if 30% cuts too deeply into flagship courses.',
    ],
    rivals: ['paddle', 'lemon-squeezy', 'substack'],
    faqs: [
      { q: 'How much does Gumroad actually take per sale?', a: 'On direct link sales under $20k/mo, Gumroad charges 10% + $0.50 (5% + $0.50 above $20k/mo) plus card/PayPal processing (~2.9% + $0.30). Sales via Gumroad Discover take 30%.' },
      { q: 'Does Gumroad handle EU VAT and US sales tax?', a: 'Yes, Gumroad acts as a Merchant of Record and collects/remits global digital sales taxes automatically.' },
      { q: 'How much do I keep from a $50 Gumroad course?', a: 'On a direct sale, fees total ~$7.25 (12.9% + $0.80), leaving roughly $42.75 before taxes.' },
      { q: 'What is a cheaper alternative to Gumroad?', a: 'Merchant-of-Record platforms like Paddle charge 5% + $0.50 all-in, saving ~8% on direct digital sales (note Lemon Squeezy is sunsetting in March 2027).' },
    ],
  },
  {
    slug: 'lemon-squeezy',
    name: 'Lemon Squeezy',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Legacy Lemon Squeezy 5% + $0.50 fees & 2026–2027 Sunset Notice (migrating to Stripe/Paddle).',
    defaultSalePrice: 39,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'base-5', label: 'Legacy US Card Checkout (5.0% + $0.50)', platformPct: 0.05, platformFixed: 0.50 },
    ],
    addons: [
      { id: 'intl-15', label: 'International Card Transaction (+1.5%)', pct: 0.015, description: 'Applied when customer uses a card issued outside the US.' },
      { id: 'paypal-15', label: 'PayPal Checkout Option (+1.5%)', pct: 0.015, description: 'Applied when customer pays via PayPal instead of card.' },
      { id: 'sub-05', label: 'Subscription Billing (+0.5%)', pct: 0.005, description: 'Additional recurring billing fee on subscription renewals.' },
    ],
    feeSummaryBullets: [
      '2026–2027 Sunset Notice: Lemon Squeezy closed new sign-ups on Nov 16, 2026, began Stripe Managed Payments migration on Dec 2, 2026, and stops processing March 31, 2027.',
      'Legacy Lemon Squeezy pricing was 5.0% + $0.50 base checkout (+1.5% international cards, +1.5% PayPal, +0.5% subscriptions).',
      'New SaaS and digital product founders should evaluate Paddle or Stripe Managed Payments instead.',
    ],
    proTips: [
      'If you still process on Lemon Squeezy, plan your migration to Stripe Managed Payments or Paddle well ahead of the March 31, 2027 cutoff.',
      'Compare Paddle’s 5.0% + $0.50 all-in MoR fee (no +1.5% international card markup) before selecting a replacement.',
      'Price annual SaaS plans around $49–$199 so the $0.50 fixed fee stays around 0.25%–1%.',
    ],
    rivals: ['paddle', 'stripe', 'gumroad'],
    faqs: [
      { q: 'Is Lemon Squeezy shutting down in 2026–2027?', a: 'Yes. Following Stripe’s acquisition, Lemon Squeezy closed new merchant sign-ups on November 16, 2026, opened migration to Stripe Managed Payments on December 2, 2026, and permanently stops processing payments on March 31, 2027.' },
      { q: 'What should creators use instead of Lemon Squeezy?', a: 'Migrate existing checkouts to Stripe Managed Payments or switch to Paddle (5.0% + $0.50 Merchant of Record covering global VAT/sales tax).' },
      { q: 'What were Lemon Squeezy’s historical fee rates modeled here?', a: 'Lemon Squeezy charged 5.0% + $0.50 on US card orders, plus +1.5% for international cards, +1.5% for PayPal, and +0.5% for subscriptions.' },
      { q: 'What should I charge to net $100 at 5% + $0.50?', a: 'On a 5% + $0.50 Merchant-of-Record fee, price at $105.79 (or $107.49 with +1.5% international surcharge).' },
    ],
  },
  {
    slug: 'paddle',
    name: 'Paddle',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate Paddle’s 5% + $0.50 all-inclusive Merchant of Record SaaS checkout fees and payouts.',
    defaultSalePrice: 99,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'paddle-5', label: 'Paddle Standard Checkout (5.0% + $0.50)', platformPct: 0.05, platformFixed: 0.50 },
      { id: 'paddle-volume', label: 'High-Volume Custom Tier Example (4.0% + $0.50)', platformPct: 0.04, platformFixed: 0.50 },
    ],
    addons: [
      { id: 'wire-fx', label: 'Optional Wire / Payout Conversion Cushion (1%)', pct: 0.01, description: 'Optional margin cushion if receiving payouts in non-USD currencies.' },
    ],
    feeSummaryBullets: [
      'Paddle charges a flat 5.0% + $0.50 per transaction across cards, Apple Pay, and PayPal without separate international card markups.',
      'Includes global VAT/sales tax compliance, chargeback protection, and invoicing.',
      'High-volume SaaS companies can negotiate lower rates once MRR scales.',
    ],
    proTips: [
      'Paddle is especially strong for global SaaS where 40%+ of users pay with non-US cards or PayPal, avoiding extra +1.5% surcharges.',
      'Set annual plans or higher-ARPU tiers so $0.50 fixed fees never erode micro-transactions.',
      'Use Paddle’s tax-inclusive or tax-exclusive geo-pricing intentionally so net MRR stays consistent worldwide.',
    ],
    rivals: ['lemon-squeezy', 'stripe', 'gumroad'],
    faqs: [
      { q: 'Does Paddle charge extra for international cards or PayPal?', a: 'Paddle’s headline 5% + $0.50 rate bundles standard card, PayPal, and cross-border checkout fees together.' },
      { q: 'Why pay Paddle 5% instead of Stripe 2.9%?', a: 'Stripe leaves global VAT/GST/sales tax registration, calculation, and remittance on your shoulders, whereas Paddle handles all tax compliance as Merchant of Record.' },
      { q: 'How much do I keep from a $99 Paddle SaaS subscription?', a: '5% + $0.50 equals $5.45, leaving $93.55 net payout.' },
      { q: 'Can small solo founders use Paddle?', a: 'Yes, solo developers and indie SaaS founders routinely use Paddle as long as their product complies with Paddle’s acceptable use policy.' },
    ],
  },
  {
    slug: 'apple-app-store',
    name: 'Apple App Store',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate Apple Small Business Program (15%) vs Standard (30%) App Store and IAP developer payouts.',
    defaultSalePrice: 29.99,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'small-business-15', label: 'App Store Small Business Program (15%)', platformPct: 0.15 },
      { id: 'standard-30', label: 'Standard App / Year 1 IAP (30%)', platformPct: 0.30 },
      { id: 'year2-sub-15', label: 'Year 2+ Auto-Renewing Subscription (15%)', platformPct: 0.15 },
    ],
    addons: [
      { id: 'web-funnel-compare', label: 'Optional Attribution / UA Reserve (5%)', pct: 0.05, description: 'Optional user acquisition or localization cushion per purchase.' },
    ],
    feeSummaryBullets: [
      'Developers earning under $1M/year in proceeds qualify for the App Store Small Business Program at a 15% commission.',
      'Standard apps and first-year subscriptions outside the Small Business Program incur a 30% cut, dropping to 15% in Year 2+.',
      'Apple acts as Merchant of Record across 175 storefronts—collecting/remitting consumer GST, VAT, and sales tax and stripping tax before taking 15% or 30%.',
    ],
    proTips: [
      'Apply for the App Store Small Business Program BEFORE launching paid monetization—approval is not retroactive.',
      'Focus on annual subscriptions rather than short trials to increase LTV above acquisition cost.',
      'Remember Apple calculates commission on net sales after local VAT/GST in tax-inclusive regions.',
    ],
    rivals: ['google-play', 'steam', 'paddle'],
    faqs: [
      { q: 'How do indie developers get Apple’s 15% commission instead of 30%?', a: 'Enroll in the App Store Small Business Program if your total proceeds across associated developer accounts were under $1 million in the previous calendar year.' },
      { q: 'Does Apple charge GST or VAT on App Store sales?', a: 'Yes—Apple acts as Merchant of Record across 175 storefronts, collecting and remitting local GST, VAT, and US sales tax from buyers and stripping that consumer tax out before applying its 15% or 30% commission.' },
      { q: 'What happens to Year 2 App Store subscriptions?', a: 'Auto-renewing subscriptions drop from 30% to 15% after a subscriber completes 12 full months of paid service—even for large publishers.' },
      { q: 'What price is needed to net $50 per IAP under 30% vs 15%?', a: 'At 15%, charge $58.82; at 30%, you must charge $71.43.' },
    ],
  },
  {
    slug: 'google-play',
    name: 'Google Play',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate Google Play’s June 30, 2026 split service fees (10%–25%) plus 5% Play Billing fees.',
    defaultSalePrice: 19.99,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'first-1m-play-15', label: 'First $1M / Subscriptions — Play Billing (10% + 5% = 15%)', platformPct: 0.10, processingPct: 0.05 },
      { id: 'over-1m-new-25', label: 'Over $1M New Installs — Play Billing (20% + 5% = 25%)', platformPct: 0.20, processingPct: 0.05 },
      { id: 'over-1m-existing-30', label: 'Over $1M Existing Installs — Play Billing (25% + 5% = 30%)', platformPct: 0.25, processingPct: 0.05 },
      { id: 'alt-billing-10', label: 'Alternative Billing Only — No Play Billing (10% / $1M & Subs)', platformPct: 0.10 },
    ],
    addons: [
      { id: 'fx-payout', label: 'Optional UA / Analytics Margin Cushion (5%)', pct: 0.05, description: 'Optional user acquisition or localization overhead allowance.' },
    ],
    feeSummaryBullets: [
      'Effective June 30, 2026, Google Play splits platform service fees from the 5% Google Play Billing fee.',
      'First $1M annual revenue and all subscriptions pay 10% service + 5% Play Billing = 15% (or 10% using alternative billing only).',
      'Above $1M annual non-subscription revenue using Play Billing, new installs pay 20% + 5% (25%) while existing installs pay 25% + 5% (30%).',
    ],
    proTips: [
      'Enroll in Google Play’s 15% first-$1M tier in Play Console, and compare 10% alternative billing vs 5% Play Billing conversion impact.',
      'Subscriptions on Google Play enjoy the 10% + 5% (15%) combined rate immediately in Year 1.',
      'Use Reverse Pricing to align Android and Web subscription net ARPU.',
    ],
    rivals: ['apple-app-store', 'steam', 'stripe'],
    faqs: [
      { q: 'How did Google Play fees change on June 30, 2026?', a: 'Google Play separated its service fee from a 5% Google Play Billing fee: first-$1M revenue and subscriptions pay 10% + 5% (15%), while over-$1M non-subscription revenue with Play Billing pays 20% + 5% (25%) on new installs or 25% + 5% (30%) on existing installs.' },
      { q: 'How much does Google Play charge if I use alternative billing?', a: 'Bypassing Play Billing removes the 5% billing fee—leaving a 10% service fee on subscriptions and your first $1M, or 20%/25% over $1M (plus your own processor fees).' },
      { q: 'Does Google Play charge 15% on subscriptions from day one?', a: 'Yes. Enrolled developers pay 10% service + 5% Play Billing (15% total) on all auto-renewing subscriptions from the first billing cycle.' },
      { q: 'How much do I net from a $19.99 Play Store purchase at 15%?', a: 'You keep $16.99 before local tax or currency adjustments.' },
    ],
  },
  {
    slug: 'steam',
    name: 'Steam',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate Steamworks game tiers (30%/25%/20%) and Steam Community Market 15% markup fees.',
    defaultSalePrice: 19.99,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'steam-30', label: 'Standard Steam Tier ($0 – $10M: 30%)', platformPct: 0.30 },
      { id: 'steam-25', label: 'Mid Tier ($10M – $50M: 25%)', platformPct: 0.25 },
      { id: 'steam-20', label: 'Top Tier ($50M+: 20%)', platformPct: 0.20 },
      { id: 'steam-market-15', label: 'Steam Community Market (15% Markup = 13.04% of Buyer Price, $0.02 min)', platformPct: 0.130435, platformMin: 0.02 },
    ],
    addons: [
      { id: 'refund-chargeback', label: 'Estimated Refunds / VAT / Chargebacks Reserve (8%)', pct: 0.08, description: 'Real-world buffer for 2-hour Steam refunds and VAT-inclusive regional pricing.' },
    ],
    feeSummaryBullets: [
      'Steamworks game sales take 30% of net revenue (after VAT/sales tax and refunds) up to $10M, 25% from $10M–$50M, and 20% above $50M.',
      'Steam Community Market items add a 15% buyer markup (5% Steam + 10% Game Fee, $0.01 min each = $0.02 min), equal to 13.04% of buyer price.',
      'On Steam Community Market, listing at $100 net requires a $115.00 buyer price ($15.00 total fee).',
    ],
    proTips: [
      'Select the Steam Community Market tier above to solve exact buyer list prices ($115.00 buyer price nets $100.00).',
      'For full Steamworks games, remember Steam’s 30% cut is calculated AFTER VAT and 2-hour refunds are subtracted.',
      'Do not forget the $100 Steam Direct fee is recoupable once a game clears $1,000 in adjusted gross revenue.',
    ],
    rivals: ['apple-app-store', 'google-play', 'paddle'],
    faqs: [
      { q: 'How much does Steam take from indie game developers?', a: 'Steam charges 30% on the first $10 million in adjusted gross revenue, 25% from $10M to $50M, and 20% above $50M.' },
      { q: 'How does the Steam Community Market 15% fee work?', a: 'Steam Community Market adds 15% on top of your desired seller payout (5% Steam Transaction Fee + 10% Game Fee, $0.01 min each = $0.02 min), which equals 13.04% of the buyer-paid price ($115 buyer price nets $100).' },
      { q: 'Why do developers often net closer to 62% instead of 70% on Steam?', a: 'Because Steam first deducts regional VAT/sales taxes and customer refunds before applying the 70/30 split.' },
      { q: 'What price must I charge on Steam to net $14 per copy?', a: 'At the standard 30% cut, price at $20.00 ($20 × 0.70 = $14.00) before VAT/refund reserves.' },
    ],
  },
  {
    slug: 'patreon',
    name: 'Patreon',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate Patreon’s 10% Standard Plan, iOS 30% IAP fee, legacy tiers, and card processing.',
    defaultSalePrice: 15,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'standard-10', label: 'Standard Plan (Post-Aug 2025: 10% + 2.9% + $0.30)', platformPct: 0.10, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'ios-iap-40', label: 'iOS In-App Purchase Modeled (10% + 30% Apple IAP)', platformPct: 0.10, processingPct: 0.30 },
      { id: 'pro-8', label: 'Legacy Pre-Aug 2025 Pro (8% + 2.9% + $0.30)', platformPct: 0.08, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'premium-12', label: 'Legacy Pre-Aug 2025 Premium (12% + 2.9% + $0.30)', platformPct: 0.12, processingPct: 0.029, processingFixed: 0.30 },
      { id: 'micropay-3', label: 'Low-Pledge <= $3 Tier (10% + 5% + $0.10)', platformPct: 0.10, processingPct: 0.05, processingFixed: 0.10 },
    ],
    addons: [
      { id: 'non-us-paypal', label: 'Non-US PayPal / Currency Cushion (+1.0%)', pct: 0.01, description: 'Covers PayPal/Payoneer 1% non-US payout or currency conversion fee.' },
    ],
    feeSummaryBullets: [
      'New creators launching after August 2025 pay Patreon’s unified 10% Standard Plan plus payment processing (2.9% + $0.30 on pledges over $3).',
      'Pledges purchased inside the Patreon iOS app incur Apple’s 30% App Store IAP fee instead of standard card processing—toggle the iOS tier above to model it.',
      'Small $1–$3 tiers incur micropayment processing of 5% + $0.10, making $5–$15 web tiers vastly more efficient.',
    ],
    proTips: [
      'Direct audience members to join via mobile browser or desktop links to keep payouts at web rates and avoid Apple’s 30% iOS IAP fee.',
      'Avoid setting your lowest tier below $5 unless needed—a $3 pledge loses 18.3% on the 10% Standard Plan.',
      'Offer annual memberships to cut fixed $0.30 per-charge processing fees by 12x.',
    ],
    rivals: ['substack', 'gumroad', 'paddle'],
    faqs: [
      { q: 'What is Patreon’s total cut on a $10 membership?', a: 'On the Standard Plan (10%, for creators launched post-August 2025), combined platform and web processing fees total $1.59 (10% + 2.9% + $0.30), leaving $8.41 (legacy Pro 8% keeps $8.61).' },
      { q: 'Does Patreon charge 30% on iOS app purchases?', a: 'Yes, Apple collects a 30% In-App Purchase fee on iOS app subscriptions unless you enable Patreon’s price-markup pass-through or steer fans to web checkout.' },
      { q: 'Why do $2 Patreon tiers lose a higher percentage?', a: 'Pledges of $3 or less use Patreon’s micropayment rate of 5% + $0.10 on top of the 10% (or legacy 8%/12%) platform fee.' },
      { q: 'Is Substack cheaper than Patreon?', a: 'Both Patreon’s current Standard Plan and Substack charge a 10% platform fee plus 2.9% + $0.30 card processing (Substack also passes through Stripe’s 0.7% Billing fee, while legacy Pre-Aug 2025 Patreon Pro accounts remain at 8%).' },
    ],
  },
  {
    slug: 'substack',
    name: 'Substack',
    category: 'creator-saas',
    categoryLabel: 'Payments, SaaS & App Stores',
    tagline: 'Calculate Substack’s 10% platform fee, Stripe 2.9% + $0.30 processing, and Stripe Billing charges.',
    defaultSalePrice: 80,
    defaultCogs: 0,
    defaultShipping: 0,
    supportsCogsAndShipping: false,
    tiers: [
      { id: 'substack-standard', label: 'Substack Standard (10% + Stripe 2.9% + $0.30)', platformPct: 0.10, processingPct: 0.029, processingFixed: 0.30 },
    ],
    addons: [
      { id: 'stripe-billing-07', label: 'Stripe Recurring Billing Fee (+0.7%)', pct: 0.007, description: 'Stripe’s 0.7% recurring billing surcharge passed through on paid subscriptions.' },
    ],
    feeSummaryBullets: [
      'Substack takes 10% of paid newsletter subscription revenue, alongside Stripe’s 2.9% + $0.30 card fee (and 0.7% Stripe Billing fee).',
      'Free newsletters and free subscribers cost $0 forever.',
      'Annual subscriptions ($70–$100/yr) minimize fixed $0.30 per-charge overhead compared to monthly plans.',
    ],
    proTips: [
      'Default your subscription toggle toward annual pricing—12 monthly $7 charges cost $3.60 in fixed $0.30 fees vs just $0.30 on one $70 annual plan.',
      'Evaluate your breakeven point: once gross ARR passes ~$15,000, Substack’s 10% cut exceeds fixed-fee newsletter SaaS tools.',
      'Use Reverse Pricing to set your annual subscription price to clear your exact target take-home per subscriber.',
    ],
    rivals: ['patreon', 'gumroad', 'stripe'],
    faqs: [
      { q: 'How much does Substack take from paid newsletters?', a: 'Substack takes 10% of gross subscription revenue, plus Stripe card processing (2.9% + $0.30) and Stripe’s 0.7% recurring billing fee.' },
      { q: 'How much do I keep on an $8/month Substack subscription?', a: 'After 10% ($0.80) and Stripe fees (~$0.59), you net about $6.61 per subscriber before taxes.' },
      { q: 'How much do I keep on an $80 annual Substack subscription?', a: 'After 10% ($8.00) and Stripe (~$3.18 including Billing), you net roughly $68.82.' },
      { q: 'Are free Substack newsletters charged any fees?', a: 'No. Substack is 100% free unless and until you turn on paid subscriptions.' },
    ],
  },
];

export const PLATFORMS: PlatformProfile[] = PLATFORMS_RAW.map((p) => {
  const override = PLATFORM_AUDIT_OVERRIDES[p.slug] ?? {};
  return {
    ...p,
    audit: {
      lastVerified: DEFAULT_AUDIT_DATE,
      reviewCadenceDays: 45,
      volatility: 'high',
      monitorStrategy: 'http-anchor',
      ...override,
    },
  };
});

// Normalize alias fallback if referenced in rivals
export const PLATFORM_MAP: Record<string, PlatformProfile> = Object.fromEntries(
  PLATFORMS.map((p) => [p.slug, p])
);
