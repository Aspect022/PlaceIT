import path from 'node:path';
import multer from 'multer';
import { ApiError } from '../utils/api-error.js';

const storage = multer.diskStorage({
  destination: 'uploads/resumes',
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${req.user.id}-${Date.now()}${ext}`);
  },
});

export const resumeUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new ApiError(400, 'Only PDF resumes are allowed'));
    }

    return cb(null, true);
  },
});
