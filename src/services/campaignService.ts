import {
  CampaignWithKPIs,
  MetricsSummary,
  PaginatedResponse,
} from '../types/campaign.types';
import { getAllCampaigns, getCampaignById } from '../models/campaignStore';
import { addKPIsToCampaign } from '../utils/kpiCalculator';

export interface CampaignFilters {
  status?: 'active' | 'paused';
  channel?: string;
  dateFrom?: string;
  dateTo?: string;
}

interface PaginationOptions {
  page?: number;
  limit?: number;
}

/**
 * Get campaigns with filters and pagination
 */
export const getCampaigns = (
  filters: CampaignFilters = {},
  pagination: PaginationOptions = {}
): PaginatedResponse<CampaignWithKPIs> => {
  let campaigns = getAllCampaigns();

  // Apply filters
  if (filters.status) {
    campaigns = campaigns.filter((c) => c.status === filters.status);
  }

  if (filters.channel) {
    campaigns = campaigns.filter((c) => c.channel === filters.channel);
  }

  // Add KPIs to each campaign (with date filtering)
  const campaignsWithKPIs = campaigns.map((campaign) =>
    addKPIsToCampaign(campaign, filters.dateFrom, filters.dateTo)
  );

  // Apply pagination
  const page = pagination.page || 1;
  const limit = pagination.limit || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedCampaigns = campaignsWithKPIs.slice(startIndex, endIndex);

  return {
    data: paginatedCampaigns,
    pagination: {
      page,
      limit,
      total: campaignsWithKPIs.length,
      totalPages: Math.ceil(campaignsWithKPIs.length / limit),
    },
  };
};

/**
 * Get single campaign by ID
 */
export const getCampaignDetails = (
  id: string,
  dateFrom?: string,
  dateTo?: string
): CampaignWithKPIs | null => {
  const campaign = getCampaignById(id);

  if (!campaign) {
    return null;
  }

  return addKPIsToCampaign(campaign, dateFrom, dateTo);
};

/**
 * Get metrics summary
 */
export const getMetricsSummary = (filters: CampaignFilters = {}): MetricsSummary => {
  const { data: campaigns } = getCampaigns(filters, {});

  if (campaigns.length === 0) {
    return {
      totals: {
        campaigns: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        spend: 0,
      },
      averages: {
        ctr: 0,
        cvr: 0,
        cpc: 0,
        cpa: 0,
      },
      best: {
        campaignId: '',
        campaignName: '',
        metric: 'conversions',
        value: 0,
      },
      worst: {
        campaignId: '',
        campaignName: '',
        metric: 'conversions',
        value: 0,
      },
    };
  }

  // Calculate totals
  const totals = campaigns.reduce(
    (acc, campaign) => ({
      campaigns: acc.campaigns + 1,
      impressions: acc.impressions + campaign.kpis.totalImpressions,
      clicks: acc.clicks + campaign.kpis.totalClicks,
      conversions: acc.conversions + campaign.kpis.totalConversions,
      spend: acc.spend + campaign.kpis.totalSpend,
    }),
    { campaigns: 0, impressions: 0, clicks: 0, conversions: 0, spend: 0 }
  );

  // Calculate averages
  const averages = {
    ctr: campaigns.reduce((sum, c) => sum + c.kpis.ctr, 0) / campaigns.length,
    cvr: campaigns.reduce((sum, c) => sum + c.kpis.cvr, 0) / campaigns.length,
    cpc: campaigns.reduce((sum, c) => sum + c.kpis.cpc, 0) / campaigns.length,
    cpa: campaigns.reduce((sum, c) => sum + c.kpis.cpa, 0) / campaigns.length,
  };

  // Find best campaign (highest conversions, tie-breaker: CVR)
  const bestCampaign = campaigns.reduce((best, current) => {
    if (current.kpis.totalConversions > best.kpis.totalConversions) {
      return current;
    }
    if (
      current.kpis.totalConversions === best.kpis.totalConversions &&
      current.kpis.cvr > best.kpis.cvr
    ) {
      return current;
    }
    return best;
  });

  // Find worst campaign (lowest conversions)
  const worstCampaign = campaigns.reduce((worst, current) => {
    if (current.kpis.totalConversions < worst.kpis.totalConversions) {
      return current;
    }
    return worst;
  });

  return {
    totals: {
      ...totals,
      spend: Math.round(totals.spend * 100) / 100,
    },
    averages: {
      ctr: Math.round(averages.ctr * 10000) / 10000,
      cvr: Math.round(averages.cvr * 10000) / 10000,
      cpc: Math.round(averages.cpc * 100) / 100,
      cpa: Math.round(averages.cpa * 100) / 100,
    },
    best: {
      campaignId: bestCampaign.id,
      campaignName: bestCampaign.name,
      metric: 'conversions',
      value: bestCampaign.kpis.totalConversions,
    },
    worst: {
      campaignId: worstCampaign.id,
      campaignName: worstCampaign.name,
      metric: 'conversions',
      value: worstCampaign.kpis.totalConversions,
    },
  };
};
