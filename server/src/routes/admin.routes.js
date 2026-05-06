import { Router } from 'express';
import { dashboard, pendingCompanies, setCompanyApproval } from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { approvalSchema } from '../validators/user.validator.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('officer'));
adminRouter.get('/dashboard', dashboard);
adminRouter.get('/companies/pending', pendingCompanies);
adminRouter.put('/companies/:id/approval', validate(approvalSchema), setCompanyApproval);
