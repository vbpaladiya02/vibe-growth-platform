import { Router } from 'express';
import { queryIntent } from '../controllers/intentController';

const router = Router();

router.post('/intent/query', queryIntent);

export default router;
