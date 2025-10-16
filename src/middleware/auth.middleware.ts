import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

/**
 * Middleware to validate API key
 */
export const validateApiKey = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    res.status(401).json({
      error: 'Unauthorized',
      details: ['API key is required. Provide it via x-api-key header'],
    });
    return;
  }

  if (apiKey !== env.apiKey) {
    res.status(403).json({
      error: 'Forbidden',
      details: ['Invalid API key'],
    });
    return;
  }

  next();
};
