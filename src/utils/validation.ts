import { z } from 'zod';

// Campaign query validation
export const campaignQuerySchema = z.object({
  status: z.enum(['active', 'paused']).optional(),
  channel: z.enum(['meta', 'google', 'x', 'linkedin']).optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (use YYYY-MM-DD)').optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (use YYYY-MM-DD)').optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

// Intent query validation
export const intentQuerySchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
});

// Daily stats validation
export const dailyStatsSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (use YYYY-MM-DD)'),
  impressions: z.number().int().min(0),
  clicks: z.number().int().min(0),
  conversions: z.number().int().min(0),
  spend: z.number().min(0),
});

// Event ingestion validation
export const eventSchema = z.object({
  campaignId: z.string().min(1, 'Campaign ID is required'),
  stats: dailyStatsSchema,
});
