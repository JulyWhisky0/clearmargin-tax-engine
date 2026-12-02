/** IRS Notice 2026-10: Jan 1 – Jun 30, 2026 business standard mileage rate ($0.725/mile) */
export const IRS_2026_MILEAGE_RATE_H1 = 0.725;
/** IRS Announcement 2026-11: Jul 1 – Dec 31, 2026 mid-year business standard mileage rate ($0.76/mile) */
export const IRS_2026_MILEAGE_RATE_H2 = 0.76;
/** Equal 50/50 full-year blended reference rate ($0.7425/mile) when annual miles are split evenly across H1 & H2 */
export const IRS_2026_MILEAGE_RATE_BLENDED =
  Math.round(((IRS_2026_MILEAGE_RATE_H1 + IRS_2026_MILEAGE_RATE_H2) / 2) * 10000) / 10000;
/** Active H2 2026 IRS business standard mileage rate (effective July 1, 2026) */
export const IRS_2026_MILEAGE_RATE = IRS_2026_MILEAGE_RATE_H2;
