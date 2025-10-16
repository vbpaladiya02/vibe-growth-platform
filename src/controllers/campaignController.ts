import { Request, Response } from 'express';
import { getCampaigns, getCampaignDetails, getMetricsSummary } from '../services/campaignService';
import { campaignQuerySchema } from '../utils/validation';
import { addDailyStats } from '../models/campaignStore';

/**
 * GET /campaigns
 * List campaigns with filters and pagination
 */
export const listCampaigns = (req: Request, res: Response) => {
  try {
    // Validate query parameters
    const validated = campaignQuerySchema.parse(req.query);

    const result = getCampaigns(
      {
        status: validated.status,
        channel: validated.channel,
        dateFrom: validated.dateFrom,
        dateTo: validated.dateTo,
      },
      {
        page: validated.page || 1,
        limit: validated.limit || 10,
      }
    );

    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        error: 'Bad Request',
        details: [error.message],
      });
    }
  }
};

/**
 * GET /campaigns/:id
 * Get campaign details with recent metrics
 */
export const getCampaign = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { dateFrom, dateTo } = req.query;

    const campaign = getCampaignDetails(
      id,
      dateFrom as string | undefined,
      dateTo as string | undefined
    );

    if (!campaign) {
      res.status(404).json({
        error: 'Not Found',
        details: [`Campaign with id ${id} not found`],
      });
      return;
    }

    res.status(200).json(campaign);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        error: 'Bad Request',
        details: [error.message],
      });
    }
  }
};

/**
 * GET /metrics/summary
 * Get aggregated metrics summary
 */
export const getSummary = (req: Request, res: Response) => {
  try {
    const validated = campaignQuerySchema.parse(req.query);

    const summary = getMetricsSummary({
      status: validated.status,
      channel: validated.channel,
      dateFrom: validated.dateFrom,
      dateTo: validated.dateTo,
    });

    res.status(200).json(summary);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        error: 'Bad Request',
        details: [error.message],
      });
    }
  }
};

/**
 * POST /events
 * Ingest daily stats for a campaign
 */
export const ingestEvent = (req: Request, res: Response) => {
  try {
    const { campaignId, stats } = req.body;

    if (!campaignId || !stats) {
      res.status(400).json({
        error: 'Bad Request',
        details: ['campaignId and stats are required'],
      });
      return;
    }

    const success = addDailyStats(campaignId, stats);

    if (!success) {
      res.status(404).json({
        error: 'Not Found',
        details: [`Campaign with id ${campaignId} not found`],
      });
      return;
    }

    res.status(201).json({
      message: 'Event ingested successfully',
      campaignId,
      stats,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        error: 'Bad Request',
        details: [error.message],
      });
    }
  }
};
