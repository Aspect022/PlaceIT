import { Router } from 'express';
import { listUsers, me, setUserApproval, updateMe, uploadResume } from '../controllers/users.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { resumeUpload } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { approvalSchema, updateProfileSchema } from '../validators/user.validator.js';

export const usersRouter = Router();

usersRouter.use(requireAuth);
usersRouter.get('/me', me);
usersRouter.put('/me', validate(updateProfileSchema), updateMe);
usersRouter.post('/me/resume', resumeUpload.single('resume'), uploadResume);
usersRouter.get('/', requireRole('officer'), listUsers);
usersRouter.put('/:id/approval', requireRole('officer'), validate(approvalSchema), setUserApproval);
