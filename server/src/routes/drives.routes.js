import { Router } from 'express';
import {
  applyToDrive,
  createDrive,
  deleteDrive,
  getDrive,
  listDrives,
  updateDrive,
} from '../controllers/drives.controller.js';
import { driveApplications } from '../controllers/applications.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { driveIdSchema, driveSchema } from '../validators/drive.validator.js';

export const drivesRouter = Router();

drivesRouter.use(requireAuth);
drivesRouter.get('/', listDrives);
drivesRouter.get('/:id', validate(driveIdSchema), getDrive);
drivesRouter.post('/', requireRole('officer', 'hr'), validate(driveSchema), createDrive);
drivesRouter.put('/:id', requireRole('officer', 'hr'), validate(driveSchema), updateDrive);
drivesRouter.delete('/:id', requireRole('officer'), validate(driveIdSchema), deleteDrive);
drivesRouter.post('/:id/apply', requireRole('student'), validate(driveIdSchema), applyToDrive);
drivesRouter.get('/:id/applications', requireRole('officer', 'hr'), validate(driveIdSchema), driveApplications);
