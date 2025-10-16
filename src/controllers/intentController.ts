import { Request, Response } from 'express';
import { executeIntentQuery } from '../services/intentService';
import { validateIntent } from '../utils/intentParser';
import { intentQuerySchema } from '../utils/validation';

/**
 * POST /intent/query
 * Execute natural language query
 */
export const queryIntent = (req: Request, res: Response) => {
  try {
    // Validate request body
    const { prompt } = intentQuerySchema.parse(req.body);

    // Validate intent
    const validation = validateIntent(prompt);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Invalid Query',
        details: validation.hints || ['Could not parse the query'],
      });
      return;
    }

    // Execute query
    const result = executeIntentQuery(prompt);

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
