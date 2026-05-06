import { ApiError } from '../utils/api-error.js';
import { asyncHandler } from '../utils/async-handler.js';
import { Application } from '../models/application.model.js';
import { Company } from '../models/company.model.js';
import { Drive } from '../models/drive.model.js';

const roundByStatus = {
  applied: 0,
  shortlisted: 0,
  r1: 1,
  r2: 2,
  r3: 3,
  offer: 99,
  rejected: -1,
};

async function assertCanManageDrive(user, driveId) {
  const drive = await Drive.findById(driveId);
  if (!drive) throw new ApiError(404, 'Drive not found');

  if (user.role === 'officer') return drive;

  const company = await Company.findOne({ hrUserId: user.id });
  if (!company || drive.companyId.toString() !== company.id) {
    throw new ApiError(403, 'You can only manage applications for your company drives');
  }

  return drive;
}

export const myApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ studentId: req.user.id })
    .populate({
      path: 'driveId',
      populate: { path: 'companyId', select: 'name website logoUrl' },
    })
    .sort({ updatedAt: -1 });

  res.json({ applications });
});

export const driveApplications = asyncHandler(async (req, res) => {
  await assertCanManageDrive(req.user, req.params.id);

  const applications = await Application.find({ driveId: req.params.id })
    .populate('studentId', 'name email collegeId department branch graduationYear cgpa skills resumeUrl')
    .sort({ updatedAt: -1 });

  res.json({ applications });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new ApiError(404, 'Application not found');

  await assertCanManageDrive(req.user, application.driveId);

  application.status = req.body.status;
  application.currentRound = roundByStatus[req.body.status] ?? application.currentRound;

  if (req.body.feedback) {
    application.roundFeedback.push({
      round: application.currentRound,
      note: req.body.feedback,
      updatedBy: req.user.id,
    });
  }

  await application.save();
  res.json({
    application: await application.populate([
      { path: 'studentId', select: 'name email collegeId department branch graduationYear cgpa skills resumeUrl' },
      { path: 'driveId', select: 'title status companyId' },
    ]),
  });
});
