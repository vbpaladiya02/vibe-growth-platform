export interface IntentQuery {
  prompt: string;
}

export interface ParsedIntent {
  filters: {
    status?: 'active' | 'paused';
    channel?: string;
    dateFrom?: string;
    dateTo?: string;
  };
  sort?: {
    field: 'ctr' | 'cvr' | 'cpc' | 'cpa' | 'conversions' | 'clicks' | 'impressions' | 'spend';
    order: 'asc' | 'desc';
  };
  limit?: number;
  dateRange?: {
    from: string;
    to: string;
  };
}
