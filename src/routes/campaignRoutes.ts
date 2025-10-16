import { Router } from 'express';
import {
  listCampaigns,
  getCampaign,
  getSummary,
  ingestEvent,
} from '../controllers/campaignController';

const router = Router();

router.get('/campaigns', listCampaigns);
router.get('/campaigns/:id', getCampaign);
router.get('/metrics/summary', getSummary);
router.post('/events', ingestEvent);

export default router;
