import { CampaignWithKPIs } from '../types/campaign.types';
import { parseIntent } from '../utils/intentParser';
import { getCampaigns } from './campaignService';

/**
 * Execute intent query and return filtered campaigns
 */
export const executeIntentQuery = (prompt: string) => {
  const intent = parseIntent(prompt);

  // Get campaigns with filters
  const result = getCampaigns(intent.filters, {});

  let campaigns = result.data;

  // Apply sorting if specified
  if (intent.sort) {
    campaigns = sortCampaigns(campaigns, intent.sort.field, intent.sort.order);
  }

  // Apply limit if specified
  if (intent.limit) {
    campaigns = campaigns.slice(0, intent.limit);
  }

  return {
    data: campaigns,
    intent, // Return parsed intent for debugging
    total: campaigns.length,
  };
};

/**
 * Sort campaigns by specified field
 */
const sortCampaigns = (
  campaigns: CampaignWithKPIs[],
  field: 'ctr' | 'cvr' | 'cpc' | 'cpa' | 'conversions' | 'clicks' | 'impressions' | 'spend',
  order: 'asc' | 'desc'
): CampaignWithKPIs[] => {
  const sorted = [...campaigns].sort((a, b) => {
    let aVal: number;
    let bVal: number;

    // Get values based on field
    switch (field) {
      case 'ctr':
        aVal = a.kpis.ctr;
        bVal = b.kpis.ctr;
        break;
      case 'cvr':
        aVal = a.kpis.cvr;
        bVal = b.kpis.cvr;
        break;
      case 'cpc':
        aVal = a.kpis.cpc;
        bVal = b.kpis.cpc;
        break;
      case 'cpa':
        aVal = a.kpis.cpa;
        bVal = b.kpis.cpa;
        break;
      case 'conversions':
        aVal = a.kpis.totalConversions;
        bVal = b.kpis.totalConversions;
        break;
      case 'clicks':
        aVal = a.kpis.totalClicks;
        bVal = b.kpis.totalClicks;
        break;
      case 'impressions':
        aVal = a.kpis.totalImpressions;
        bVal = b.kpis.totalImpressions;
        break;
      case 'spend':
        aVal = a.kpis.totalSpend;
        bVal = b.kpis.totalSpend;
        break;
      default:
        aVal = 0;
        bVal = 0;
    }

    return order === 'asc' ? aVal - bVal : bVal - aVal;
  });

  return sorted;
};
