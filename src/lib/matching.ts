import { Startup, InvestorProfile } from '../types';

/**
 * Basic matching algorithm for Venturize
 * Matches startups to investors based on preferred sectors and financial ranges.
 */
export function getRecommendedStartups(
  investor: InvestorProfile,
  allStartups: Startup[]
): Startup[] {
  return allStartups
    .filter((startup) => {
      // 1. Sector Match
      const sectorMatch = investor.preferredSectors.some(
        (sector) => sector.toLowerCase() === startup.industry.toLowerCase()
      );

      // 2. Valuation Limit (if investor specified)
      const valuationMatch = investor.maxValuation 
        ? startup.valuation <= investor.maxValuation
        : true;

      // 3. Stage Match (basic check)
      // This could be more complex (e.g., SEED matches PRE_SEED)
      
      return sectorMatch && valuationMatch;
    })
    .sort((a, b) => b.valuation - a.valuation); // Sort by highest valuation first for now
}
