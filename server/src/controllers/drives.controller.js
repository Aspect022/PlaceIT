import { ApiError } from '../utils/api-error.js';
import { asyncHandler } from '../utils/async-handler.js';
import { Application } from '../models/application.model.js';
import { Company } from '../models/company.model.js';
import { Drive } from '../models/drive.model.js';

function isEligible(student, drive) {
  const branches = drive.eligibility.branches || [];
  const matchesBranch = branches.length === 0 || branches.includes(student.branch || student.department);

  return (
    drive.status === 'open' &&
    Number(student.cgpa || 0) >= Number(drive.eligibility.minCGPA || 0) &&
    Number(student.graduationYear) === Number(drive.eligibility.graduationYear) &&
    matchesBranch
  );
}

async function resolveCompany(req) {
  if (req.user.role === 'hr') {
    const company = await Company.findOne({ hrUserId: req.user.id });
    if (!company?.isApproved || !req.user.isApproved) {
      throw new ApiError(403, 'Your HR account is pending placement officer approval');
    }
    return company;
  }

  if (req.body.companyId) {
    const company = await Company.findById(req.body.companyId);
    if (!company) throw new ApiError(404, 'Company not found');
    return company;
  }

  if (req.body.companyName) {
    return Company.create({
      name: req.body.companyName,
      hrUserId: req.user.id,
      isApproved: true,
    });
  }

  throw new ApiError(400, 'Company is required');
}

export const createDrive = asyncHandler(async (req, res) => {
  const company = await resolveCompany(req);
  const drive = await Drive.create({
    ...req.body,
    companyId: company.id,
    createdBy: req.user.id,
  });

  res.status(201).json({ drive: await drive.populate('companyId', 'name website logoUrl') });
});

export const listDrives = asyncHandler(async (req, res) => {
  const baseFilter = {};
  if (req.query.status) baseFilter.status = req.query.status;

  if (req.user.role === 'hr') {
    const company = await Company.findOne({ hrUserId: req.user.id });
    if (!company) return res.json({ drives: [] });
    baseFilter.companyId = company.id;
  }

  const drives = await Drive.find(baseFilter)
    .populate('companyId', 'name website logoUrl isApproved')
    .sort({ applicationDeadline: 1 });

  if (req.user.role !== 'student') {
    return res.json({ drives });
  }

  const applications = await Application.find({ studentId: req.user.id }).select('driveId status');
  const appliedByDrive = new Map(applications.map((item) => [item.driveId.toString(), item.status]));

  return res.json({
    drives: drives
      .filter((drive) => isEligible(req.user, drive))
      .map((drive) => ({
        ...drive.toObject(),
        hasApplied: appliedByDrive.has(drive.id),
        applicationStatus: appliedByDrive.get(drive.id),
      })),
  });
});

export const getDrive = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id).populate('companyId', 'name website logoUrl');
  if (!drive) throw new ApiError(404, 'Drive not found');
  res.json({ drive });
});

export const updateDrive = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id);
  if (!drive) throw new ApiError(404, 'Drive not found');

  if (req.user.role === 'hr') {
    const company = await Company.findOne({ hrUserId: req.user.id });
    if (!company || drive.companyId.toString() !== company.id) {
      throw new ApiError(403, 'You can only update your own company drives');
    }
  }

  Object.assign(drive, req.body);
  await drive.save();
  res.json({ drive: await drive.populate('companyId', 'name website logoUrl') });
});

export const deleteDrive = asyncHandler(async (req, res) => {
  await Drive.findByIdAndDelete(req.params.id);
  await Application.deleteMany({ driveId: req.params.id });
  res.status(204).send();
});

export const applyToDrive = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id);
  if (!drive) throw new ApiError(404, 'Drive not found');
  if (!isEligible(req.user, drive)) throw new ApiError(400, 'You are not eligible for this drive');
  if (drive.applicationDeadline < new Date()) throw new ApiError(400, 'Application deadline has passed');

  const application = await Application.create({
    studentId: req.user.id,
    driveId: drive.id,
  });

  res.status(201).json({ application });
});
