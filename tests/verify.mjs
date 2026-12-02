import assert from 'node:assert/strict';
import {
  FEDERAL_TAX_AUDIT_2026,
  NEWS_WATCH_FEEDS,
  STATE_TAXES_2026,
  STATE_TAX_MAP,
  PLATFORMS,
  GIG_PLATFORMS,
  IRS_2026_MILEAGE_RATE,
  IRS_2026_MILEAGE_RATE_H1,
  IRS_2026_MILEAGE_RATE_H2,
  IRS_2026_MILEAGE_RATE_BLENDED,
  IRS_SOURCES_2026,
  PLATFORM_FEE_SOURCES,
  GIG_SOURCES,
  ADDITIONAL_SOURCES,
  FEDERAL_TAXABLE_PIGGYBACK_STATES,
  calculateFederalAndState1099,
  calculateRequiredHourlyRate,
  compareW2Vs1099,
  calculatePlatformFees,
  solveRequiredListingPrice,
  calculateGigTax,
} from '../dist/index.js';

console.log('Running clearmargin-tax-engine 2026 verification suite...');

// 1. Dataset completeness & primary source coverage
assert.equal(STATE_TAXES_2026.length, 51, `Expected 51 jurisdictions (50 states + DC), got ${STATE_TAXES_2026.length}`);
assert.equal(PLATFORMS.length, 23, `Expected 23 marketplace & payment platforms, got ${PLATFORMS.length}`);
assert.equal(GIG_PLATFORMS.length, 7, `Expected 7 gig & creator verticals, got ${GIG_PLATFORMS.length}`);
assert.equal(IRS_2026_MILEAGE_RATE_H1, 0.725, 'Expected H1 2026 IRS business mileage rate of $0.725/mile');
assert.equal(IRS_2026_MILEAGE_RATE_H2, 0.76, 'Expected H2 2026 IRS business mileage rate of $0.76/mile');
assert.equal(IRS_2026_MILEAGE_RATE_BLENDED, 0.7425, 'Expected 50/50 blended 2026 IRS business mileage rate of $0.7425/mile');
assert.equal(IRS_2026_MILEAGE_RATE, 0.76, 'Expected active H2 2026 IRS business mileage rate of $0.76/mile');

for (const p of PLATFORMS) {
  assert.ok(PLATFORM_FEE_SOURCES[p.slug]?.url, `Missing official fee source URL for platform "${p.slug}"`);
  assert.match(p.audit.lastVerified, /^\d{4}-\d{2}-\d{2}$/, `Invalid audit date on platform "${p.slug}"`);
  assert.ok(p.audit.reviewCadenceDays > 0, `Invalid reviewCadenceDays on platform "${p.slug}"`);
}
for (const g of GIG_PLATFORMS) {
  assert.ok(GIG_SOURCES[g.slug]?.url, `Missing official reference URL for gig platform "${g.slug}"`);
  assert.match(g.audit.lastVerified, /^\d{4}-\d{2}-\d{2}$/, `Invalid audit date on gig "${g.slug}"`);
}
for (const s of STATE_TAXES_2026) {
  assert.match(s.audit.lastVerified, /^\d{4}-\d{2}-\d{2}$/, `Invalid audit date on state "${s.slug}"`);
}
assert.match(FEDERAL_TAX_AUDIT_2026.lastVerified, /^\d{4}-\d{2}-\d{2}$/);
assert.ok(NEWS_WATCH_FEEDS.length >= 4, 'Expected at least 4 news watch feeds');
assert.ok(ADDITIONAL_SOURCES.wise?.url, 'Expected ADDITIONAL_SOURCES.wise');
assert.ok(IRS_SOURCES_2026.scheduleSE.url.includes('irs.gov'));

// 2. Zero income edge case
const zeroRes = calculateFederalAndState1099({
  grossRevenue: 0,
  businessExpenses: 0,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(zeroRes.totalTax, 0);
assert.equal(zeroRes.netTakeHome, 0);
assert.ok(!Number.isNaN(zeroRes.effectiveTotalRate));

// 3. No-tax states vs California progressive monotonic increase
const tx100 = calculateFederalAndState1099({
  grossRevenue: 100000,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
const fl100 = calculateFederalAndState1099({
  grossRevenue: 100000,
  businessExpenses: 0,
  stateSlug: 'florida',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(tx100.stateIncomeTax, 0);
assert.equal(fl100.stateIncomeTax, 0);
assert.equal(tx100.netTakeHome, fl100.netTakeHome);

const ca50 = calculateFederalAndState1099({
  grossRevenue: 50000,
  businessExpenses: 0,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
const ca100 = calculateFederalAndState1099({
  grossRevenue: 100000,
  businessExpenses: 0,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
const ca250 = calculateFederalAndState1099({
  grossRevenue: 250000,
  businessExpenses: 0,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.ok(ca50.stateIncomeTax > 0 && ca100.stateIncomeTax > ca50.stateIncomeTax && ca250.stateIncomeTax > ca100.stateIncomeTax);
assert.ok(tx100.netTakeHome > ca100.netTakeHome, 'Texas contractor should net more than California at $100k');
assert.ok(STATE_TAX_MAP['california'].topRate > 0.12);

// 4. 2026 Social Security wage cap verification ($184,500 * 12.4% = $22,878 max SS tax)
const highEarner = calculateFederalAndState1099({
  grossRevenue: 500000,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: false,
});
assert.equal(Math.round(highEarner.socialSecurityTax), Math.round(184500 * 0.124));

// 5. Hourly rate & W-2 vs 1099 equivalency checks
const hr = calculateRequiredHourlyRate({
  targetNetAnnual: 85000,
  annualOverheadExpenses: 5000,
  billableHoursPerWeek: 28,
  workingWeeksPerYear: 48,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
  platformFeeRate: 0.1,
});
assert.ok(hr.hourlyRate > 60 && hr.hourlyRate < 200);
assert.ok(Math.abs(hr.dayRate8h - hr.hourlyRate * 8) < 0.01);

const w2c = compareW2Vs1099({
  w2Salary: 110000,
  employerHealthBenefit: 7200,
  employer401kMatch: 4400,
  paidTimeOffDays: 20,
  annualBusinessOverhead: 4000,
  billableHoursPerYear: 1920,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.ok(w2c.contractorMultiplierVsW2Hourly > 1.1 && w2c.contractorMultiplierVsW2Hourly < 1.8);

// 6. Reverse pricing solver verification across ALL 23 platforms & tiers
const targets = [10, 12.02, 45, 100, 500, 2000];
for (const platform of PLATFORMS) {
  for (const tier of platform.tiers) {
    for (const target of targets) {
      const { requiredSalePrice, breakdown } = solveRequiredListingPrice(platform, target, {
        tierId: tier.id,
        cogs: platform.supportsCogsAndShipping ? 5 : 0,
        sellerShippingCost: 0,
      });
      assert.ok(
        breakdown.netProfit >= target - 0.005,
        `[${platform.slug}/${tier.id}] target=${target}: netProfit=${breakdown.netProfit} < target at price=${requiredSalePrice}`
      );
      assert.ok(
        breakdown.netProfit - target <= 5.0 || tier.underAmountThreshold !== undefined,
        `[${platform.slug}/${tier.id}] target=${target}: overshoot too large (${breakdown.netProfit})`
      );
      const recheck = calculatePlatformFees(platform, {
        salePrice: requiredSalePrice,
        tierId: tier.id,
        cogs: platform.supportsCogsAndShipping ? 5 : 0,
      });
      assert.equal(recheck.netProfit, breakdown.netProfit);
    }
  }
}

// 7. Discontinuous boundary checks (Poshmark $15 cliff & Stripe ACH $5 cap)
const posh = PLATFORMS.find((p) => p.slug === 'poshmark');
const poshBelow = solveRequiredListingPrice(posh, 12.02, {});
assert.ok(poshBelow.requiredSalePrice < 15, `Expected Poshmark price < $15 for $12.02 net, got ${poshBelow.requiredSalePrice}`);

const stripe = PLATFORMS.find((p) => p.slug === 'stripe');
const stripeAch = calculatePlatformFees(stripe, { salePrice: 2000, tierId: 'ach-direct' });
assert.equal(stripeAch.processingFee, 5, 'Expected Stripe ACH fee on $2,000 invoice to cap at $5.00');
assert.equal(stripeAch.netProfit, 1995);

// 8. Gig economy & creator engine verification (Uber 2026 split $0.725 H1 / $0.76 H2 + OnlyFans 20% cut)
const uberRes = calculateGigTax({
  grossRevenue: 52000,
  platformFeePct: 0,
  supportsMileage: true,
  milesDriven: 28000,
  otherExpenses: 2400,
  hoursPerWeek: 35,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(uberRes.mileageDeduction, 28000 * 0.7425);
assert.ok(uberRes.deductionTaxSavings > 0);
assert.ok(!Number.isNaN(uberRes.totalTax) && uberRes.netTakeHome > 0);

const uberSplitRes = calculateGigTax({
  grossRevenue: 52000,
  platformFeePct: 0,
  supportsMileage: true,
  milesDriven: 28000,
  milesH1: 10000,
  milesH2: 18000,
  otherExpenses: 2400,
  hoursPerWeek: 35,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(uberSplitRes.mileageDeduction, 10000 * 0.725 + 18000 * 0.76);

const onlyfansRes = calculateGigTax({
  grossRevenue: 100000,
  platformFeePct: 0.2,
  supportsMileage: false,
  milesDriven: 5000,
  otherExpenses: 10000,
  hoursPerWeek: 30,
  stateSlug: 'florida',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(onlyfansRes.platformFee, 20000);
assert.equal(onlyfansRes.netProfit, 70000);
assert.ok(onlyfansRes.totalTax > 0 && onlyfansRes.netTakeHome > 0);

// 9. 2026 OBBBA & Schedule SE boundary + state conformity + platform updates
const seBelow = calculateFederalAndState1099({
  grossRevenue: 410,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(seBelow.seTaxableEarnings, 0);
assert.equal(seBelow.totalSeTax, 0);

const seAbove = calculateFederalAndState1099({
  grossRevenue: 440,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.ok(seAbove.seTaxableEarnings >= 400 && seAbove.totalSeTax > 0);

const qbiMinRes = calculateFederalAndState1099({
  grossRevenue: 18500,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(qbiMinRes.qbiDeduction, 400);

assert.deepEqual([...FEDERAL_TAXABLE_PIGGYBACK_STATES].sort(), ['colorado', 'idaho', 'iowa', 'north-dakota']);
assert.equal(STATE_TAX_MAP['georgia'].topRate, 0.0499);
assert.equal(STATE_TAX_MAP['south-carolina'].topRate, 0.0521);

const steam = PLATFORMS.find((p) => p.slug === 'steam');
const steamMarketSolved = solveRequiredListingPrice(steam, 100, { tierId: 'steam-market-15' });
assert.ok(steamMarketSolved.requiredSalePrice >= 115.0 && steamMarketSolved.requiredSalePrice <= 115.02);

const depop = PLATFORMS.find((p) => p.slug === 'depop');
const depopBoost = calculatePlatformFees(depop, { salePrice: 100, addonIds: ['depop-boosted'] });
assert.equal(depopBoost.addonFees, 12);

// 10. Audit hardening assertions (QBI phaseout, W-2 stacking, Ohio BID, MFJ/HoH brackets, W-2 PTO, platform minimums/caps/progressivity)
const stripeAchSmall = calculatePlatformFees(stripe, { salePrice: 1000, tierId: 'ach-direct' });
assert.equal(stripeAchSmall.processingFee, 5, 'Stripe ACH on $1,000 must cap at $5.00');
assert.equal(stripeAchSmall.netProfit, 995);

const qbiFull = calculateFederalAndState1099({
  grossRevenue: 120000,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(
  Math.round(qbiFull.qbiDeduction),
  Math.round((qbiFull.agi - qbiFull.federalStandardDeduction) * 0.2)
);

const qbiPartial = calculateFederalAndState1099({
  grossRevenue: 250000,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.ok(
  qbiPartial.qbiDeduction > 0 &&
    qbiPartial.qbiDeduction < (qbiPartial.agi - qbiPartial.federalStandardDeduction) * 0.2
);

const qbiZeroDefault = calculateFederalAndState1099({
  grossRevenue: 320000,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(qbiZeroDefault.qbiDeduction, 0);

const qbiOverride = calculateFederalAndState1099({
  grossRevenue: 320000,
  businessExpenses: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
  applyQbiPhaseout: false,
});
assert.ok(qbiOverride.qbiDeduction > 0);

const stackedTx = calculateFederalAndState1099({
  grossRevenue: 60000,
  businessExpenses: 0,
  w2WagesOutside: 150000,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.ok(Math.abs(stackedTx.federalIncomeTax - 10955) <= 5);
assert.ok(Math.abs(stackedTx.totalSeTax - 5934) <= 5);
assert.ok(Math.abs(stackedTx.totalTax - 16889) <= 5);

const soloCa60 = calculateFederalAndState1099({
  grossRevenue: 60000,
  businessExpenses: 0,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
const stackedCa60 = calculateFederalAndState1099({
  grossRevenue: 60000,
  businessExpenses: 0,
  w2WagesOutside: 150000,
  stateSlug: 'california',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.ok(stackedCa60.stateIncomeTax > soloCa60.stateIncomeTax);

const oh120 = calculateFederalAndState1099({ grossRevenue: 120000, businessExpenses: 0, stateSlug: 'ohio', filingStatus: 'single', applyQbiDeduction: true });
const oh200 = calculateFederalAndState1099({ grossRevenue: 200000, businessExpenses: 0, stateSlug: 'ohio', filingStatus: 'single', applyQbiDeduction: true });
const oh300 = calculateFederalAndState1099({ grossRevenue: 300000, businessExpenses: 0, stateSlug: 'ohio', filingStatus: 'single', applyQbiDeduction: true });
assert.equal(oh120.stateIncomeTax, 0);
assert.equal(oh200.stateIncomeTax, 0);
assert.ok(Math.abs(oh300.stateIncomeTax - Math.max(0, oh300.agi - 250000) * 0.03) < 0.01);

const njSingle200 = calculateFederalAndState1099({ grossRevenue: 200000, businessExpenses: 0, stateSlug: 'new-jersey', filingStatus: 'single', applyQbiDeduction: false });
const njMfj200 = calculateFederalAndState1099({ grossRevenue: 200000, businessExpenses: 0, stateSlug: 'new-jersey', filingStatus: 'mfj', applyQbiDeduction: false });
assert.ok(njMfj200.stateIncomeTax < njSingle200.stateIncomeTax);

const nySingle120 = calculateFederalAndState1099({ grossRevenue: 120000, businessExpenses: 0, stateSlug: 'new-york', filingStatus: 'single', applyQbiDeduction: false });
const nyMfj120 = calculateFederalAndState1099({ grossRevenue: 120000, businessExpenses: 0, stateSlug: 'new-york', filingStatus: 'mfj', applyQbiDeduction: false });
assert.ok(nyMfj120.stateIncomeTax < nySingle120.stateIncomeTax);

const mdSingle150 = calculateFederalAndState1099({ grossRevenue: 150000, businessExpenses: 0, stateSlug: 'maryland', filingStatus: 'single', applyQbiDeduction: false });
const mdMfj150 = calculateFederalAndState1099({ grossRevenue: 150000, businessExpenses: 0, stateSlug: 'maryland', filingStatus: 'mfj', applyQbiDeduction: false });
assert.ok(mdMfj150.stateIncomeTax < mdSingle150.stateIncomeTax);

const caMfj1500 = calculateFederalAndState1099({ grossRevenue: 1500000, businessExpenses: 0, stateSlug: 'california', filingStatus: 'mfj', applyQbiDeduction: false });
assert.equal(caMfj1500.stateMarginalRate, 0.123);
const caMfj1700 = calculateFederalAndState1099({ grossRevenue: 1700000, businessExpenses: 0, stateSlug: 'california', filingStatus: 'mfj', applyQbiDeduction: false });
assert.equal(caMfj1700.stateMarginalRate, 0.133);

const arSingle100 = calculateFederalAndState1099({ grossRevenue: 100000, businessExpenses: 0, stateSlug: 'arkansas', filingStatus: 'single', applyQbiDeduction: false });
const arMfj100 = calculateFederalAndState1099({ grossRevenue: 100000, businessExpenses: 0, stateSlug: 'arkansas', filingStatus: 'mfj', applyQbiDeduction: false });
assert.ok(
  arMfj100.stateMarginalRate === 0.037 &&
    Math.abs(arSingle100.stateIncomeTax - arMfj100.stateIncomeTax - 2470 * 0.037) < 0.05
);

const w2Check = compareW2Vs1099({
  w2Salary: 100000,
  employerHealthBenefit: 7200,
  employer401kMatch: 4000,
  paidTimeOffDays: 20,
  billableHoursPerYear: 2080,
  annualBusinessOverhead: 4000,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(w2Check.w2TotalCompensationValue, 111200);
assert.equal(w2Check.effectiveBillableHours, 1920);

const w2Zero = compareW2Vs1099({
  w2Salary: 0,
  employerHealthBenefit: 0,
  employer401kMatch: 0,
  paidTimeOffDays: 0,
  billableHoursPerYear: 2080,
  annualBusinessOverhead: 0,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(w2Zero.contractorMultiplierVsW2Hourly, 0);

const lossRes = calculateFederalAndState1099({
  grossRevenue: 5000,
  businessExpenses: 8000,
  stateSlug: 'texas',
  filingStatus: 'single',
  applyQbiDeduction: true,
});
assert.equal(lossRes.businessExpenses, 8000);
assert.equal(lossRes.netProfit, 0);

const stockx = PLATFORMS.find((p) => p.slug === 'stockx');
const stockxMin = calculatePlatformFees(stockx, { salePrice: 30, tierId: 'level-1' });
assert.equal(stockxMin.platformFee, 5);

const amz = PLATFORMS.find((p) => p.slug === 'amazon-fba');
const amzMin = calculatePlatformFees(amz, { salePrice: 1, tierId: 'fbm' });
assert.equal(amzMin.platformFee, 0.3);

const etsy = PLATFORMS.find((p) => p.slug === 'etsy');
const etsyExclusive = calculatePlatformFees(etsy, {
  salePrice: 100,
  addonIds: ['offsite-ads-15', 'offsite-ads-12'],
});
assert.equal(etsyExclusive.addonFees, 15);

const ebay = PLATFORMS.find((p) => p.slug === 'ebay');
const ebayHigh = calculatePlatformFees(ebay, { salePrice: 10000, tierId: 'most-categories' });
assert.ok(Math.abs(ebayHigh.platformFee - (7500 * 0.136 + 2500 * 0.0235 + 0.4)) < 0.01);

const largeSolved = solveRequiredListingPrice(stripe, 20000000, { tierId: 'standard-card' });
assert.ok(largeSolved.breakdown.netProfit >= 20000000 && largeSolved.requiredSalePrice > 20000000);

console.log(
  `ALL CHECKS PASSED: ${STATE_TAXES_2026.length} jurisdictions, ${PLATFORMS.length} platforms, ${GIG_PLATFORMS.length} gig verticals, reverse-pricing & 2026 IRS math verified!`
);
