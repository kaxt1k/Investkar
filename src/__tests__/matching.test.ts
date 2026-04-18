import { getRecommendedStartups } from '../lib/matching';
import { Startup, InvestorProfile } from '../types';

describe('Venturize Matching Logic', () => {
  const mockStartups: Startup[] = [
    {
      id: '1',
      companyName: 'FinTech Pro',
      industry: 'Fintech',
      valuation: 5000000,
      fundingStage: 'SEED',
      pitch: '...',
      founderId: 'f1',
      ask: 500000,
      financials: '...',
      viewCount: 0,
      shortlistCount: 0,
      upvotes: 0,
      createdAt: '',
      updatedAt: ''
    },
    {
      id: '2',
      companyName: 'Health AI',
      industry: 'Health',
      valuation: 20000000,
      fundingStage: 'SERIES_A',
      pitch: '...',
      founderId: 'f2',
      ask: 2000000,
      financials: '...',
      viewCount: 0,
      shortlistCount: 0,
      upvotes: 0,
      createdAt: '',
      updatedAt: ''
    }
  ];

  const mockInvestor: InvestorProfile = {
    uid: 'inv_1',
    email: 'investor@example.com',
    displayName: 'Angel Investor',
    role: 'INVESTOR',
    createdAt: '',
    preferredSectors: ['Fintech'],
    maxValuation: 10000000
  };

  test('should recommend startups in preferred sectors', () => {
    const recommendations = getRecommendedStartups(mockInvestor, mockStartups);
    expect(recommendations.length).toBe(1);
    expect(recommendations[0].companyName).toBe('FinTech Pro');
  });

  test('should respect max valuation limits', () => {
    const richInvestor = { ...mockInvestor, preferredSectors: ['Health'], maxValuation: 5000000 };
    const recommendations = getRecommendedStartups(richInvestor, mockStartups);
    expect(recommendations.length).toBe(0); // Health AI is 20m, limit is 5m
  });
});
