import { DEFAULT_AUDIT_DATE, type RecordAuditMeta } from './factAudit.js';
import {
  STATE_TAX_RATES_2026,
  type StateTaxMathProfile,
  type StateTaxType,
} from './stateTaxRates2026.js';

export type { StateTaxType };

export interface StateTaxProfile extends StateTaxMathProfile {
  localTaxNote: string;
  summary: string;
  neighbors: string[];
  audit: RecordAuditMeta;
}

const STATE_2027_STATUTORY_SLUGS = new Set([
  'california',
  'georgia',
  'indiana',
  'kentucky',
  'mississippi',
  'new-york',
  'north-carolina',
  'ohio',
  'oklahoma',
]);

const DEFAULT_STATE_AUDIT_2026: RecordAuditMeta = {
  lastVerified: DEFAULT_AUDIT_DATE,
  reviewCadenceDays: 180,
  volatility: 'annual',
  monitorStrategy: 'rss-and-search',
};

interface StateEditorialMeta {
  localTaxNote: string;
  summary: string;
  neighbors: string[];
}

const STATE_EDITORIAL_2026: Record<string, StateEditorialMeta> = {
  alabama: {
    localTaxNote: 'Some Alabama municipalities (such as Birmingham and Bessemer) levy a 1% occupational tax on earned income.',
    summary: 'Alabama reaches its 5% top marginal rate quickly at $3,000 of taxable income, though it pairs a sliding standard deduction ($3,000 down to $2,500) and $1,500 single personal exemption with a full deduction for federal income tax paid.',
    neighbors: ['florida', 'georgia', 'tennessee', 'mississippi'],
  },
  alaska: {
    localTaxNote: 'No state or municipal individual income tax on 1099 freelance earnings.',
    summary: 'Alaska levies zero state individual income tax on sole proprietors, freelancers, and LLC pass-through earnings.',
    neighbors: ['washington', 'wyoming', 'nevada', 'texas'],
  },
  arizona: {
    localTaxNote: 'Arizona prohibits municipal personal income taxes on freelancers.',
    summary: 'Arizona uses a low 2.5% flat income tax rate paired with a federal-aligned standard deduction, making it one of the most tax-friendly states with an income tax.',
    neighbors: ['nevada', 'california', 'utah', 'new-mexico'],
  },
  arkansas: {
    localTaxNote: 'No city or county individual income taxes apply in Arkansas.',
    summary: 'Arkansas trimmed its top marginal income tax rate to 3.7% for single and pass-through filers (with a $2,470 single standard deduction and separate upper schedule above $94,700), keeping effective state burdens modest for mid-earners.',
    neighbors: ['texas', 'tennessee', 'missouri', 'louisiana'],
  },
  california: {
    localTaxNote: 'No personal city income tax, though California single-member LLCs owe an $800 annual franchise tax regardless of profit.',
    summary: 'California imposes steeply progressive state brackets climbing from 1% to 13.3% above $1M (12.3% base plus 1% mental/behavioral health surcharge; CA SDI is a W-2 payroll tax and does not apply to 1099 Schedule C income) and does not conform to the federal 20% QBI deduction.',
    neighbors: ['nevada', 'oregon', 'arizona', 'texas'],
  },
  colorado: {
    localTaxNote: 'Denver charges a flat monthly occupational privilege tax ($5.75/mo employee + $4/mo employer for earnings >= $500/mo in city limits); Aurora repealed its OPT in 2025.',
    summary: 'Colorado taxes federal taxable income at a flat 4.4% rate, automatically passing through the federal standard deduction and QBI deduction (though HB 25B-1001 requires adding back QBI above $500,000 Single / $1,000,000 MFJ AGI).',
    neighbors: ['utah', 'wyoming', 'new-mexico', 'kansas'],
  },
  connecticut: {
    localTaxNote: 'Connecticut has no municipal or county income taxes.',
    summary: 'Connecticut uses seven progressive brackets starting at 2% and topping out at 6.99%, with personal exemption credits phasing out at higher incomes.',
    neighbors: ['new-york', 'massachusetts', 'rhode-island', 'new-jersey'],
  },
  delaware: {
    localTaxNote: 'Wilmington levies a 1.25% city earned income tax on residents and people working inside city limits.',
    summary: 'Delaware applies moderate progressive income tax brackets capping at 6.6% above $60,000, with no state sales tax.',
    neighbors: ['pennsylvania', 'maryland', 'new-jersey', 'virginia'],
  },
  'district-of-columbia': {
    localTaxNote: 'DC imposes an Unincorporated Business Franchise Tax (UBFT) of 8.25% if gross receipts exceed $12,000 unless exempted as a professional service.',
    summary: 'Washington, D.C. uses a decoupled $15,000 single standard deduction while charging steeply progressive income rates from 4% up to 10.75%.',
    neighbors: ['maryland', 'virginia', 'delaware', 'pennsylvania'],
  },
  florida: {
    localTaxNote: 'Florida has a constitutional ban on personal income tax at both state and local levels.',
    summary: 'Florida collects 0% personal state income tax on 1099 earnings, keeping your self-employment tax burden strictly federal.',
    neighbors: ['georgia', 'alabama', 'texas', 'tennessee'],
  },
  georgia: {
    localTaxNote: 'No city or county individual income taxes apply in Georgia.',
    summary: 'Georgia operates under a flattened single-rate income tax structure stepped down to 4.99% with a $15,000 standard deduction for single and Head of Household filers.',
    neighbors: ['florida', 'north-carolina', 'tennessee', 'south-carolina'],
  },
  hawaii: {
    localTaxNote: 'No municipal income tax, though Hawaii charges a 4%–4.5% General Excise Tax (GET) on gross business receipts.',
    summary: 'Hawaii features 12 brackets ending at 11% alongside an expanded $8,000 single standard deduction under Act 46, plus a separate gross-receipts excise tax on freelancers.',
    neighbors: ['california', 'washington', 'nevada', 'oregon'],
  },
  idaho: {
    localTaxNote: 'Idaho does not levy local personal income taxes.',
    summary: 'Idaho applies a 5.3% flat rate piggybacking Federal Taxable Income (including the 20% QBI deduction under Form 40 HB 559) above an initial 0% threshold ($4,811 single).',
    neighbors: ['utah', 'washington', 'oregon', 'montana'],
  },
  illinois: {
    localTaxNote: 'No local personal income tax; sole proprietors generally avoid the 1.5% Personal Property Replacement Tax applicable to partnerships/S-corps.',
    summary: 'Illinois applies a flat 4.95% tax rate to adjusted gross income after a modest personal exemption ($2,925 single, disallowed above $250k Single / $500k MFJ AGI), without allowing the federal standard deduction.',
    neighbors: ['indiana', 'wisconsin', 'missouri', 'iowa'],
  },
  indiana: {
    localTaxNote: 'Almost every Indiana county levies an additional County Adjusted Gross Income Tax ranging from 0.50% to 3.00% (2026 Departmental Notice #1).',
    summary: 'Indiana offers a low 2.95% flat state rate, though freelancers should budget an extra ~1.5%–2.5% for county income tax.',
    neighbors: ['illinois', 'ohio', 'michigan', 'kentucky'],
  },
  iowa: {
    localTaxNote: 'Some Iowa school districts collect an income surtax calculated as a percentage of state tax liability.',
    summary: 'Iowa completed its move to a single flat 3.8% income tax rate mapped onto federal taxable income.',
    neighbors: ['minnesota', 'illinois', 'nebraska', 'missouri'],
  },
  kansas: {
    localTaxNote: 'No municipal earned income taxes apply to Kansas contractors.',
    summary: 'Kansas streamlined its brackets into two tiers (5.2% and 5.58%), pairing a $3,605 single standard deduction with a $9,160 single personal exemption ($18,320 MFJ).',
    neighbors: ['missouri', 'colorado', 'nebraska', 'oklahoma'],
  },
  kentucky: {
    localTaxNote: 'Many Kentucky cities and counties (e.g., Louisville/Jefferson County at 2.2%, Lexington at 2.25%) assess local occupational license taxes on net profit.',
    summary: 'Kentucky taxes personal income at a stepped-down flat 3.5% state rate above a $3,360 standard deduction, though municipal occupational license fees can add 1%–2.5% depending on county.',
    neighbors: ['tennessee', 'indiana', 'ohio', 'virginia'],
  },
  louisiana: {
    localTaxNote: 'No parish or municipal individual income taxes are charged on self-employed income.',
    summary: 'Louisiana replaced its progressive brackets with a competitive 3.0% flat rate paired with a $12,875 single standard deduction.',
    neighbors: ['texas', 'arkansas', 'mississippi', 'florida'],
  },
  maine: {
    localTaxNote: 'Maine does not impose local city or county income taxes.',
    summary: 'Maine pairs a $15,700 standard deduction and $5,300 personal exemption with brackets of 5.8%, 6.75%, 7.15% above $64,850, and 9.15% (2% millionaire surcharge) above $1,000,000 ($1,500,000 MFJ).',
    neighbors: ['new-hampshire', 'massachusetts', 'vermont', 'connecticut'],
  },
  maryland: {
    localTaxNote: 'Every Maryland county and Baltimore City adds a mandatory local piggyback income tax ranging from 2.25% to 3.30% (statutory county cap raised to 3.30%).',
    summary: 'Maryland’s state top brackets climb from 5.75% to 6.25% above $500,000 and 6.50% above $1,000,000, and mandatory county piggyback taxes of 2.25%–3.30% push combined effective state+local rates higher.',
    neighbors: ['virginia', 'pennsylvania', 'delaware', 'district-of-columbia'],
  },
  massachusetts: {
    localTaxNote: 'Massachusetts levies zero municipal income taxes.',
    summary: 'Massachusetts charges a flat 5.0% rate on virtually all freelance incomes, adding a 4% millionaire surtax only on income above $1,107,750.',
    neighbors: ['new-hampshire', 'new-york', 'connecticut', 'rhode-island'],
  },
  michigan: {
    localTaxNote: '24 Michigan cities assess municipal income taxes (e.g., Detroit 2.4%, Grand Rapids 1.5%, Lansing 1.0% for residents).',
    summary: 'Michigan applies a clean 4.25% flat tax on adjusted gross income above a personal exemption ($5,900 single), plus local city tax in select metros.',
    neighbors: ['ohio', 'indiana', 'wisconsin', 'illinois'],
  },
  minnesota: {
    localTaxNote: 'No municipal personal income taxes apply in Minnesota.',
    summary: 'Minnesota starts at a relatively steep 5.35% bottom rate and climbs to 9.85% on high earners, balanced by a generous $15,300 single standard deduction.',
    neighbors: ['wisconsin', 'iowa', 'south-dakota', 'north-dakota'],
  },
  mississippi: {
    localTaxNote: 'No city or county individual income taxes in Mississippi.',
    summary: 'Mississippi exempts the first $10,000 of taxable income (on top of a $2,300 single standard deduction and $6,000 single personal exemption) and taxes everything above at 4.0%.',
    neighbors: ['tennessee', 'alabama', 'louisiana', 'arkansas'],
  },
  missouri: {
    localTaxNote: 'Kansas City and St. Louis both levy a 1% municipal earnings tax on residents and people performing work inside city boundaries.',
    summary: 'Missouri tops out at 4.7% above $9,436 of taxable income while granting the full federal standard deduction.',
    neighbors: ['kansas', 'illinois', 'iowa', 'arkansas'],
  },
  montana: {
    localTaxNote: 'Montana has zero city or county income taxes and zero state sales tax.',
    summary: 'Montana simplified its tax code into two brackets (4.7% and 5.65%) starting from federal taxable income, though MCA §15-30-2120(2) requires adding back the federal §199A QBI deduction.',
    neighbors: ['wyoming', 'idaho', 'north-dakota', 'south-dakota'],
  },
  nebraska: {
    localTaxNote: 'No local city or county personal income taxes in Nebraska.',
    summary: 'Nebraska continues its multi-year rate cuts with the top marginal rate stepped down to 4.55% above $24,760 ($8,850 single standard deduction).',
    neighbors: ['iowa', 'kansas', 'south-dakota', 'colorado'],
  },
  nevada: {
    localTaxNote: 'No state or local individual income tax on freelancers or remote sole proprietors.',
    summary: 'Nevada levies 0% individual income tax, making it a popular domicile for digital freelancers and e-commerce founders.',
    neighbors: ['california', 'arizona', 'utah', 'texas'],
  },
  'new-hampshire': {
    localTaxNote: 'Note: New Hampshire levies a separate 7.5% Business Profits Tax (BPT) only if gross business income exceeds $109,000.',
    summary: 'New Hampshire charges 0% tax on individual earned wages and freelance personal income (and repealed its Interest & Dividends tax).',
    neighbors: ['massachusetts', 'maine', 'vermont', 'florida'],
  },
  'new-jersey': {
    localTaxNote: 'Newark levies a 1% payroll tax on employers, but freelancers do not face municipal personal income tax.',
    summary: 'New Jersey maintains moderate rates (5.525%–6.37%) across middle freelance brackets up to $500k before jumping to 8.97%–10.75% for very high earners.',
    neighbors: ['new-york', 'pennsylvania', 'delaware', 'connecticut'],
  },
  'new-mexico': {
    localTaxNote: 'No local personal income tax, though New Mexico applies a Gross Receipts Tax (GRT) on in-state service sales.',
    summary: 'New Mexico offers a newly lowered 1.5% starter bracket and keeps rates under 4.9% all the way up to $210,000 of taxable income.',
    neighbors: ['arizona', 'colorado', 'texas', 'utah'],
  },
  'new-york': {
    localTaxNote: 'New York City residents pay an additional 3.078%–3.876% NYC personal income tax, plus the Metropolitan Commuter Transportation Mobility Tax (MCTMT) above $150,000 net earnings at 0.60% in NYC (Zone 1) and 0.34% in suburban MCTD counties (Zone 2).',
    summary: 'New York State rates sit around 5.4%–6.85% for most freelancers, though NYC residents must also factor in an extra ~3.88% city tax.',
    neighbors: ['new-jersey', 'connecticut', 'pennsylvania', 'massachusetts'],
  },
  'north-carolina': {
    localTaxNote: 'North Carolina strictly prohibits city or county personal income taxes.',
    summary: 'North Carolina reduced its flat income tax rate to 3.99% with a $12,750 single standard deduction, making it highly competitive on the East Coast.',
    neighbors: ['south-carolina', 'virginia', 'georgia', 'tennessee'],
  },
  'north-dakota': {
    localTaxNote: 'No local city or county income taxes apply in North Dakota.',
    summary: 'North Dakota completely exempts the first $49,575 of taxable income for single filers and charges just 1.95%–2.5% above that.',
    neighbors: ['south-dakota', 'minnesota', 'montana', 'wyoming'],
  },
  ohio: {
    localTaxNote: 'Most Ohio cities charge municipal income taxes (typically 1.5%–2.5%, e.g., Columbus/Cleveland 2.5%, Cincinnati 1.8%) on resident and workplace net profit.',
    summary: 'Ohio’s Business Income Deduction (O.R.C. §5747.01(A)(28)) exempts the first $250,000 of Schedule C business income from Ohio state income tax (with excess business income taxed at a flat 3%), while W-2/non-business income pays 2.75% above $26,050 and Ohio municipalities still levy ~1.5%–2.5% city income tax.',
    neighbors: ['pennsylvania', 'michigan', 'indiana', 'kentucky'],
  },
  oklahoma: {
    localTaxNote: 'Oklahoma prohibits municipal or county personal income taxes.',
    summary: 'Oklahoma reaches its 4.5% top rate early at $7,200 of taxable income (with 0% up to $3,750), keeping overall state liabilities predictable and moderate.',
    neighbors: ['texas', 'kansas', 'arkansas', 'colorado'],
  },
  oregon: {
    localTaxNote: 'Portland/Multnomah County residents face additional local Preschool for All (1.5%–3%) and Metro Supportive Housing (1%) taxes above income thresholds.',
    summary: 'Oregon offsets its 0% sales tax with high income tax rates hitting 8.75% at just $11,400 and 9.9% above $125,000.',
    neighbors: ['washington', 'california', 'nevada', 'idaho'],
  },
  pennsylvania: {
    localTaxNote: 'Almost every Pennsylvania municipality levies a Local Earned Income Tax (typically 1.0%, or 3.735% for Philadelphia residents) with no standard deduction.',
    summary: 'Pennsylvania enforces a strict 3.07% flat state tax with zero standard deduction, alongside mandatory municipal Earned Income Taxes.',
    neighbors: ['new-jersey', 'new-york', 'ohio', 'maryland'],
  },
  'rhode-island': {
    localTaxNote: 'Rhode Island has no municipal personal income taxes.',
    summary: 'Rhode Island uses three clean brackets peaking at 5.99% above $186,450, paired with an inflation-adjusted $11,200 single standard deduction.',
    neighbors: ['massachusetts', 'connecticut', 'new-york', 'new-hampshire'],
  },
  'south-carolina': {
    localTaxNote: 'No city or county individual income taxes apply in South Carolina.',
    summary: 'Under Act 110 for TY 2026, South Carolina uses Federal AGI minus up to a $15,000 SCIAD deduction (phasing out $40k–$95k AGI, no QBI pass-through) and taxes 1.99% up to $30,000 and 5.21% above.',
    neighbors: ['north-carolina', 'georgia', 'florida', 'tennessee'],
  },
  'south-dakota': {
    localTaxNote: 'No state or municipal individual income taxes.',
    summary: 'South Dakota imposes 0% personal income tax on freelancers, consultants, and remote business owners.',
    neighbors: ['north-dakota', 'wyoming', 'minnesota', 'nebraska'],
  },
  tennessee: {
    localTaxNote: 'No personal income tax; sole proprietors with under $100k gross receipts in a county are generally exempt from local business gross-receipts tax.',
    summary: 'Tennessee levies 0% individual income tax on 1099 freelance earnings, keeping total tax limited to federal income and SE tax.',
    neighbors: ['florida', 'texas', 'georgia', 'north-carolina'],
  },
  texas: {
    localTaxNote: 'Texas prohibits state and municipal personal income taxes; sole proprietorships are also exempt from the Texas Franchise Tax.',
    summary: 'Texas collects 0% personal state income tax on 1099 self-employed income, preserving maximum take-home pay.',
    neighbors: ['florida', 'nevada', 'california', 'oklahoma'],
  },
  utah: {
    localTaxNote: 'Utah does not assess local city or county income taxes.',
    summary: 'Utah applies a flat 4.45% rate across adjusted gross income, tempered by a 6% taxpayer tax credit that effectively mimics a standard deduction.',
    neighbors: ['colorado', 'arizona', 'nevada', 'idaho'],
  },
  vermont: {
    localTaxNote: 'No municipal income tax, though Vermont’s Child Care Contribution adds a small 0.11% payroll/self-employment levy.',
    summary: 'Vermont uses four brackets ranging from 3.35% up to 8.75% with modest state standard deductions ($7,850 single).',
    neighbors: ['new-hampshire', 'maine', 'massachusetts', 'new-york'],
  },
  virginia: {
    localTaxNote: 'Virginia does not charge municipal personal income taxes, though counties may charge small annual Business Professional Occupational License (BPOL) fees.',
    summary: 'Virginia’s brackets settle into a 5.75% top rate above $17,000 of taxable income alongside an $8,750 standard deduction.',
    neighbors: ['maryland', 'north-carolina', 'district-of-columbia', 'tennessee'],
  },
  washington: {
    localTaxNote: 'No personal income tax on 1099 freelance earnings (note: Washington charges a 7%–9.9% tax on long-term capital gains over $290,000 and a small B&O gross-receipts tax over $125k revenue).',
    summary: 'Washington levies 0% individual income tax on earned freelance wages and 1099 self-employment income.',
    neighbors: ['oregon', 'idaho', 'california', 'texas'],
  },
  'west-virginia': {
    localTaxNote: 'No local personal income taxes apply in West Virginia.',
    summary: 'West Virginia continues cutting income rates with five brackets maxing out at 4.58% above $60,000.',
    neighbors: ['virginia', 'pennsylvania', 'ohio', 'kentucky'],
  },
  wisconsin: {
    localTaxNote: 'Wisconsin does not charge local city or county individual income taxes.',
    summary: 'Wisconsin keeps most middle-bracket freelancers in its 5.3% tier (up to $332,720) and provides a sliding standard deduction ($13,960 single).',
    neighbors: ['minnesota', 'illinois', 'michigan', 'iowa'],
  },
  wyoming: {
    localTaxNote: 'No personal or corporate state income tax in Wyoming.',
    summary: 'Wyoming assesses 0% individual state income tax on 1099 contractors and LLC owners.',
    neighbors: ['colorado', 'montana', 'utah', 'south-dakota'],
  },
};

export const STATE_TAXES_2026: StateTaxProfile[] = STATE_TAX_RATES_2026.map((base) => {
  const editorial = STATE_EDITORIAL_2026[base.slug];
  return {
    ...base,
    ...editorial,
    audit: STATE_2027_STATUTORY_SLUGS.has(base.slug)
      ? {
          ...DEFAULT_STATE_AUDIT_2026,
          scheduledEvents: [
            {
              date: '2027-01-01',
              summary: `Verify 2027 statutory rate step-down or inflation indexing for ${base.name}`,
              severity: 'info',
            },
          ],
        }
      : DEFAULT_STATE_AUDIT_2026,
  };
});

export const STATE_TAX_MAP: Record<string, StateTaxProfile> = Object.fromEntries(
  STATE_TAXES_2026.map((s) => [s.slug, s])
);
