# Changelog

All notable changes to `clearmargin-tax-engine` are documented in this file.

## [v1.1.0] - 2026-11-29

### Fact-Change Monitoring & Audit Metadata
- Added `src/data/factAudit.ts` (`RecordAuditMeta`, `SourceMonitorMeta`, `ScheduledFactEvent`, `FEDERAL_TAX_AUDIT_2026`, `NEWS_WATCH_FEEDS`) and exported audit definitions via `./data/factAudit.js`.
- Attached required `audit` metadata across all **51 jurisdictions**, **23 platforms**, **7 gig verticals**, and **41 official sources** (`src/data/officialSources.ts`).
- Added `npm run monitor` (`scripts/monitor-facts.mjs`) for automated HTTP liveness checks, `watchAnchors` verification, IRS/Tax Foundation/Stripe/Shopify feed monitoring, and scheduled fact-event scanning.
- Added automated GitHub Actions workflows (`.github/workflows/fact-monitor.yml`, `.github/workflows/release.yml`) and a structured fact-correction issue form (`.github/ISSUE_TEMPLATE/fact-correction.yml`).

### 2026 State Tax Engine Statutory Updates
- Implemented **South Carolina Act 110 (TY 2026)** decoupling from federal taxable income with SCIAD phaseout curves.
- Implemented **Colorado HB 25B-1001** QBI deduction add-back above `$500k` Single / `$1M` MFJ AGI.
- Kept **California**'s `1%` mental/behavioral health surtax threshold un-doubled at `$1,000,000` for MFJ/HoH, **Massachusetts**'s `$1,107,750` millionaires surtax threshold, and **DC / DE** un-scaled bracket thresholds.
- Updated statutory deduction, exemption, bracket, and credit phaseout rules for **Alabama**, **Arkansas**, **Georgia**, **Illinois**, **Kansas**, **Maine**, **Mississippi**, **Ohio**, and **Utah**, alongside refreshed 2026 rates across jurisdictions.

### 2026 Marketplace & Payment Fee Audits
- Added **Steam Community Market** `15%` markup tier (`steam-market-15`, `13.0435%` of buyer price, `$0.02` minimum fee).
- Updated **Airbnb** simplified single host-only tier (`15.5%`), **Depop** Boosted Listing fee (`+12%`, effective March 23, 2026), **Patreon** Standard plan (`10%` post-Aug 2025) & modeled iOS IAP tier (`40%`), and **Google Play** Play Billing vs. Alternative Billing tiers (`15%` / `25%` / `30%` / `10%`).
- Updated **Upwork** `0%–15%` variable tiers (`$50` USD wire fee), **eBay** Store subscriber tier (`12.7% + $0.40`), sneakers `>= $150` (`8% + $0` order fee), and Promoted Listings General attribution notes, **Mercari** `$3.00` Instant Pay fee, **PayPal** P2P Goods & Services `2.99%` flat tier, **Stripe Invoicing** Starter/Plus splits, **Poshmark** `$1.50` discounted shipping math, and **Lemon Squeezy** `2027-03-31` Stripe migration event.

## [v1.0.1] - 2026-11-25

- Updated 2026 IRS business mileage modeling to support mid-year split rates (`$0.725/mile` Jan–Jun 2026 under IRS Notice 2026-10 and `$0.76/mile` Jul–Dec 2026 under IRS Announcement 2026-11).

## [v1.0.0] - 2026-11-25

- Initial public release of the ClearMargin 2026 US 1099 self-employment tax, gig economy mileage, and 23-platform reverse-pricing TypeScript calculation engine.
