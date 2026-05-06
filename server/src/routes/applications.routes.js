import { Router } from 'express';
import { myApplications, updateStatus } from '../controllers/applications.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { updateStatusSchema } from '../validators/application.validator.js';

export const applicationsRouter = Router();

applicationsRouter.use(requireAuth);
applicationsRouter.get('/mine', requireRole('student'), myApplications);
applicationsRouter.put('/:id/status', requireRole('officer', 'hr'), validate(updateStatusSchema), updateStatus);
