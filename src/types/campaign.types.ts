export type CampaignStatus = 'active' | 'paused';
export type Channel = 'meta' | 'google' | 'x' | 'linkedin';

export interface DailyStat {
  date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
}

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  channel: Channel;
  createdAt: string;
  stats: DailyStat[];
}

export interface CampaignWithKPIs extends Campaign {
  kpis: KPIs;
}

export interface KPIs {
  ctr: number; // Click-through rate
  cvr: number; // Conversion rate
  cpc: number; // Cost per click
  cpa: number; // Cost per acquisition
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalSpend: number;
}

export interface MetricsSummary {
  totals: {
    campaigns: number;
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
  };
  averages: {
    ctr: number;
    cvr: number;
    cpc: number;
    cpa: number;
  };
  best: {
    campaignId: string;
    campaignName: string;
    metric: 'ctr' | 'cvr' | 'conversions';
    value: number;
  };
  worst: {
    campaignId: string;
    campaignName: string;
    metric: 'ctr' | 'cvr' | 'conversions';
    value: number;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
