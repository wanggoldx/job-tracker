import { Router } from 'express';
import * as jobController from '../controllers/jobController';
import { authenticateToken } from '../middleware/authenticateToken';

const router = Router();

router.use(authenticateToken);

router.get('/jobs/dashboard', jobController.getDashboard);
router.get('/jobs', jobController.listJobs);
router.get('/jobs/:id', jobController.getJob);
router.post('/jobs', jobController.addJob);
router.put('/jobs/:id', jobController.editJob);
router.delete('/jobs/:id', jobController.removeJob);
router.post('/jobs/import', jobController.importJob);

export default router;
