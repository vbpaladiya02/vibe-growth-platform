import { Campaign, DailyStat, KPIs } from '../types/campaign.types';

/**
 * Calculate KPIs from campaign statistics
 */
export const calculateKPIs = (stats: DailyStat[]): KPIs => {
  const totals = stats.reduce(
    (acc, stat) => ({
      impressions: acc.impressions + stat.impressions,
      clicks: acc.clicks + stat.clicks,
      conversions: acc.conversions + stat.conversions,
      spend: acc.spend + stat.spend,
    }),
    { impressions: 0, clicks: 0, conversions: 0, spend: 0 }
  );

  // Helper function to safely divide and round to 4 decimal places
  const safeDivide = (numerator: number, denominator: number): number => {
    if (denominator === 0) return 0;
    return Math.round((numerator / denominator) * 10000) / 10000;
  };

  return {
    ctr: safeDivide(totals.clicks, totals.impressions), // Click-through rate
    cvr: safeDivide(totals.conversions, totals.clicks), // Conversion rate
    cpc: safeDivide(totals.spend, totals.clicks), // Cost per click
    cpa: safeDivide(totals.spend, totals.conversions), // Cost per acquisition
    totalImpressions: totals.impressions,
    totalClicks: totals.clicks,
    totalConversions: totals.conversions,
    totalSpend: Math.round(totals.spend * 100) / 100, // Round to 2 decimal places
  };
};

/**
 * Filter campaign stats by date range
 */
export const filterStatsByDateRange = (
  stats: DailyStat[],
  dateFrom?: string,
  dateTo?: string
): DailyStat[] => {
  let filtered = [...stats];

  if (dateFrom) {
    filtered = filtered.filter((stat) => stat.date >= dateFrom);
  }

  if (dateTo) {
    filtered = filtered.filter((stat) => stat.date <= dateTo);
  }

  return filtered;
};

/**
 * Add KPIs to a campaign based on filtered stats
 */
export const addKPIsToCampaign = (
  campaign: Campaign,
  dateFrom?: string,
  dateTo?: string
) => {
  const filteredStats = filterStatsByDateRange(campaign.stats, dateFrom, dateTo);
  const kpis = calculateKPIs(filteredStats);

  return {
    ...campaign,
    stats: filteredStats,
    kpis,
  };
};

/**
 * Format uptime in human-readable format
 */
export const formatUptime = (seconds: number): string => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

  return parts.join(' ');
};

/**
 * Calculate percentile from sorted array
 */
export const calculatePercentile = (sortedArray: number[], percentile: number): number => {
  if (sortedArray.length === 0) return 0;
  const index = Math.ceil((percentile / 100) * sortedArray.length) - 1;
  return sortedArray[Math.max(0, index)];
};
