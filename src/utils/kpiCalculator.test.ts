import { calculateKPIs, filterStatsByDateRange, calculatePercentile } from './kpiCalculator';
import { DailyStat } from '../types/campaign.types';

describe('KPI Calculator', () => {
  const mockStats: DailyStat[] = [
    {
      date: '2025-10-01',
      impressions: 1000,
      clicks: 100,
      conversions: 10,
      spend: 50,
    },
    {
      date: '2025-10-02',
      impressions: 2000,
      clicks: 200,
      conversions: 20,
      spend: 100,
    },
  ];

  describe('calculateKPIs', () => {
    it('should calculate KPIs correctly', () => {
      const kpis = calculateKPIs(mockStats);

      expect(kpis.totalImpressions).toBe(3000);
      expect(kpis.totalClicks).toBe(300);
      expect(kpis.totalConversions).toBe(30);
      expect(kpis.totalSpend).toBe(150);

      // CTR = clicks / impressions = 300 / 3000 = 0.1
      expect(kpis.ctr).toBe(0.1);

      // CVR = conversions / clicks = 30 / 300 = 0.1
      expect(kpis.cvr).toBe(0.1);

      // CPC = spend / clicks = 150 / 300 = 0.5
      expect(kpis.cpc).toBe(0.5);

      // CPA = spend / conversions = 150 / 30 = 5
      expect(kpis.cpa).toBe(5);
    });

    it('should handle empty stats array', () => {
      const kpis = calculateKPIs([]);

      expect(kpis.totalImpressions).toBe(0);
      expect(kpis.totalClicks).toBe(0);
      expect(kpis.totalConversions).toBe(0);
      expect(kpis.totalSpend).toBe(0);
      expect(kpis.ctr).toBe(0);
      expect(kpis.cvr).toBe(0);
      expect(kpis.cpc).toBe(0);
      expect(kpis.cpa).toBe(0);
    });

    it('should handle division by zero', () => {
      const statsWithZeros: DailyStat[] = [
        {
          date: '2025-10-01',
          impressions: 0,
          clicks: 0,
          conversions: 0,
          spend: 100,
        },
      ];

      const kpis = calculateKPIs(statsWithZeros);

      expect(kpis.ctr).toBe(0);
      expect(kpis.cvr).toBe(0);
      expect(kpis.cpc).toBe(0);
      expect(kpis.cpa).toBe(0);
    });
  });

  describe('filterStatsByDateRange', () => {
    it('should filter stats by date range', () => {
      const stats: DailyStat[] = [
        { date: '2025-10-01', impressions: 100, clicks: 10, conversions: 1, spend: 10 },
        { date: '2025-10-05', impressions: 200, clicks: 20, conversions: 2, spend: 20 },
        { date: '2025-10-10', impressions: 300, clicks: 30, conversions: 3, spend: 30 },
      ];

      const filtered = filterStatsByDateRange(stats, '2025-10-02', '2025-10-09');

      expect(filtered).toHaveLength(1);
      expect(filtered[0].date).toBe('2025-10-05');
    });

    it('should filter with only dateFrom', () => {
      const stats: DailyStat[] = [
        { date: '2025-10-01', impressions: 100, clicks: 10, conversions: 1, spend: 10 },
        { date: '2025-10-05', impressions: 200, clicks: 20, conversions: 2, spend: 20 },
        { date: '2025-10-10', impressions: 300, clicks: 30, conversions: 3, spend: 30 },
      ];

      const filtered = filterStatsByDateRange(stats, '2025-10-05');

      expect(filtered).toHaveLength(2);
    });

    it('should filter with only dateTo', () => {
      const stats: DailyStat[] = [
        { date: '2025-10-01', impressions: 100, clicks: 10, conversions: 1, spend: 10 },
        { date: '2025-10-05', impressions: 200, clicks: 20, conversions: 2, spend: 20 },
        { date: '2025-10-10', impressions: 300, clicks: 30, conversions: 3, spend: 30 },
      ];

      const filtered = filterStatsByDateRange(stats, undefined, '2025-10-05');

      expect(filtered).toHaveLength(2);
    });

    it('should return all stats when no date range provided', () => {
      const stats: DailyStat[] = [
        { date: '2025-10-01', impressions: 100, clicks: 10, conversions: 1, spend: 10 },
        { date: '2025-10-05', impressions: 200, clicks: 20, conversions: 2, spend: 20 },
      ];

      const filtered = filterStatsByDateRange(stats);

      expect(filtered).toHaveLength(2);
    });
  });

  describe('calculatePercentile', () => {
    it('should calculate 95th percentile correctly', () => {
      const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const p95 = calculatePercentile(values, 95);

      expect(p95).toBeGreaterThanOrEqual(9);
    });

    it('should handle empty array', () => {
      const p95 = calculatePercentile([], 95);

      expect(p95).toBe(0);
    });

    it('should handle single value', () => {
      const p95 = calculatePercentile([5], 95);

      expect(p95).toBe(5);
    });
  });
});
