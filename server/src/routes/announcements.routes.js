import { Router } from 'express';
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncements,
} from '../controllers/announcements.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { announcementSchema } from '../validators/announcement.validator.js';

export const announcementsRouter = Router();

announcementsRouter.use(requireAuth);
announcementsRouter.get('/', listAnnouncements);
announcementsRouter.post('/', requireRole('officer'), validate(announcementSchema), createAnnouncement);
announcementsRouter.delete('/:id', requireRole('officer'), deleteAnnouncement);
