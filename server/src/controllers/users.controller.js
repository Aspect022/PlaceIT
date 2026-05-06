import { asyncHandler } from '../utils/async-handler.js';
import { User } from '../models/user.model.js';

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const updateMe = asyncHandler(async (req, res) => {
  const allowed = [
    'name',
    'collegeId',
    'department',
    'branch',
    'graduationYear',
    'cgpa',
    'phone',
    'skills',
    'projects',
  ];

  for (const key of allowed) {
    if (key in req.body) {
      req.user[key] = req.body[key];
    }
  }

  await req.user.save();
  res.json({ user: req.user });
});

export const uploadResume = asyncHandler(async (req, res) => {
  req.user.resumeUrl = `/uploads/resumes/${req.file.filename}`;
  await req.user.save();
  res.status(201).json({ resumeUrl: req.user.resumeUrl });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { role, approved } = req.query;
  const filter = {};

  if (role) filter.role = role;
  if (approved !== undefined) filter.isApproved = approved === 'true';

  const users = await User.find(filter).select('-passwordHash -refreshTokenHash').sort({ createdAt: -1 });
  res.json({ users });
});

export const setUserApproval = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isApproved: req.body.isApproved },
    { new: true }
  ).select('-passwordHash -refreshTokenHash');

  res.json({ user });
});
