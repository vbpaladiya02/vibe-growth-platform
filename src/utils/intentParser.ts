import { ParsedIntent } from '../types/intent.types';

/**
 * Parse natural language prompts into structured query filters
 */
export const parseIntent = (prompt: string): ParsedIntent => {
  const lowerPrompt = prompt.toLowerCase().trim();
  const intent: ParsedIntent = { filters: {} };

  // Parse status filters
  if (lowerPrompt.includes('paused')) {
    intent.filters.status = 'paused';
  } else if (lowerPrompt.includes('active')) {
    intent.filters.status = 'active';
  }

  // Parse channel filters
  const channels = ['meta', 'google', ' x ', 'linkedin'];
  for (const channel of channels) {
    if (lowerPrompt.includes(channel)) {
      intent.filters.channel = channel.trim();
      break;
    }
  }

  // Parse sorting
  const sortPatterns = [
    { regex: /\b(top|best|highest|max)\s+(.*?)\s+by\s+(ctr|cvr|cpc|cpa|conversions|clicks|impressions|spend)\b/, order: 'desc' },
    { regex: /\bsort\s+by\s+(ctr|cvr|cpc|cpa|conversions|clicks|impressions|spend)\s+(desc|asc)\b/, order: null },
    { regex: /\bby\s+(ctr|cvr|cpc|cpa|conversions|clicks|impressions|spend)\b/, order: 'desc' },
    { regex: /\b(worst|lowest|min)\s+(.*?)\s+by\s+(ctr|cvr|cpc|cpa|conversions|clicks|impressions|spend)\b/, order: 'asc' },
  ];

  for (const pattern of sortPatterns) {
    const match = lowerPrompt.match(pattern.regex);
    if (match) {
      const field = (match[3] || match[1]) as 'ctr' | 'cvr' | 'cpc' | 'cpa' | 'conversions' | 'clicks' | 'impressions' | 'spend';
      const order = match[4] || pattern.order || 'desc';
      intent.sort = { field, order: order as 'asc' | 'desc' };
      break;
    }
  }

  // Alternative sorting patterns
  if (!intent.sort) {
    if (lowerPrompt.includes('top') || lowerPrompt.includes('best') || lowerPrompt.includes('highest')) {
      if (lowerPrompt.includes('ctr')) intent.sort = { field: 'ctr', order: 'desc' };
      else if (lowerPrompt.includes('cvr')) intent.sort = { field: 'cvr', order: 'desc' };
      else if (lowerPrompt.includes('conversions')) intent.sort = { field: 'conversions', order: 'desc' };
      else if (lowerPrompt.includes('clicks')) intent.sort = { field: 'clicks', order: 'desc' };
    } else if (lowerPrompt.includes('worst') || lowerPrompt.includes('lowest')) {
      if (lowerPrompt.includes('ctr')) intent.sort = { field: 'ctr', order: 'asc' };
      else if (lowerPrompt.includes('cvr')) intent.sort = { field: 'cvr', order: 'asc' };
    }
  }

  // Parse "best performing" as max conversions
  if ((lowerPrompt.includes('best performing') || lowerPrompt.includes('best campaign')) && !intent.sort) {
    intent.sort = { field: 'conversions', order: 'desc' };
    intent.limit = 1;
  }

  // Parse limit
  const limitMatch = lowerPrompt.match(/\b(top|first|best|worst)\s+(\d+)\b/);
  if (limitMatch && !intent.limit) {
    intent.limit = parseInt(limitMatch[2], 10);
  } else if ((lowerPrompt.includes('top') || lowerPrompt.includes('best')) && !intent.limit && !limitMatch) {
    intent.limit = 5; // Default to top 5
  }

  // Parse date ranges
  const dateRange = parseDateRange(lowerPrompt);
  if (dateRange) {
    intent.dateRange = dateRange;
    intent.filters.dateFrom = dateRange.from;
    intent.filters.dateTo = dateRange.to;
  }

  return intent;
};

/**
 * Parse date range expressions
 */
const parseDateRange = (prompt: string): { from: string; to: string } | null => {
  const today = new Date('2025-10-14'); // Using reference date
  const getDateString = (date: Date) => date.toISOString().split('T')[0];

  // Last N days
  const lastDaysMatch = prompt.match(/last\s+(\d+)\s+days?/);
  if (lastDaysMatch) {
    const days = parseInt(lastDaysMatch[1], 10);
    const from = new Date(today);
    from.setDate(from.getDate() - days);
    return { from: getDateString(from), to: getDateString(today) };
  }

  // Yesterday
  if (prompt.includes('yesterday')) {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    return { from: getDateString(yesterday), to: getDateString(yesterday) };
  }

  // This week
  if (prompt.includes('this week')) {
    const dayOfWeek = today.getDay();
    const from = new Date(today);
    from.setDate(from.getDate() - dayOfWeek);
    return { from: getDateString(from), to: getDateString(today) };
  }

  // Last week
  if (prompt.includes('last week')) {
    const dayOfWeek = today.getDay();
    const from = new Date(today);
    from.setDate(from.getDate() - dayOfWeek - 7);
    const to = new Date(from);
    to.setDate(to.getDate() + 6);
    return { from: getDateString(from), to: getDateString(to) };
  }

  // This month
  if (prompt.includes('this month')) {
    const from = new Date(today.getFullYear(), today.getMonth(), 1);
    return { from: getDateString(from), to: getDateString(today) };
  }

  // Last N weeks
  const lastWeeksMatch = prompt.match(/last\s+(\d+)\s+weeks?/);
  if (lastWeeksMatch) {
    const weeks = parseInt(lastWeeksMatch[1], 10);
    const from = new Date(today);
    from.setDate(from.getDate() - weeks * 7);
    return { from: getDateString(from), to: getDateString(today) };
  }

  // Last N months
  const lastMonthsMatch = prompt.match(/last\s+(\d+)\s+months?/);
  if (lastMonthsMatch) {
    const months = parseInt(lastMonthsMatch[1], 10);
    const from = new Date(today);
    from.setMonth(from.getMonth() - months);
    return { from: getDateString(from), to: getDateString(today) };
  }

  return null;
};

/**
 * Validate if a prompt can be parsed successfully
 */
export const validateIntent = (prompt: string): { valid: boolean; hints?: string[] } => {
  if (!prompt || prompt.trim().length === 0) {
    return {
      valid: false,
      hints: ['Prompt cannot be empty'],
    };
  }

  const intent = parseIntent(prompt);

  // Check if we parsed anything meaningful
  const hasFilters = Object.keys(intent.filters).length > 0;
  const hasSort = !!intent.sort;
  const hasLimit = !!intent.limit;  

  if (!hasFilters && !hasSort && !hasLimit) {
    return {
      valid: false,
      hints: [
        'Could not understand the query',
        'Try: "show top campaigns by ctr"',
        'Try: "list paused campaigns"',
        'Try: "best performing campaign"',
        'Try: "last 30 days"',
      ],
    };
  }

  return { valid: true };
};
