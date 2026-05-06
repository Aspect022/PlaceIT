import { ApiError } from '../utils/api-error.js';
import { asyncHandler } from '../utils/async-handler.js';
import { Announcement } from '../models/announcement.model.js';

export const listAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find()
    .populate('createdBy', 'name role')
    .sort({ createdAt: -1 });

  res.json({ announcements });
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.create({
    ...req.body,
    attachmentUrl: req.body.attachmentUrl || undefined,
    createdBy: req.user.id,
  });

  res.status(201).json({ announcement });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const deleted = await Announcement.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Announcement not found');
  res.status(204).send();
});
