import { asyncHandler } from '../utils/async-handler.js';
import { Application } from '../models/application.model.js';
import { Company } from '../models/company.model.js';
import { Drive } from '../models/drive.model.js';
import { User } from '../models/user.model.js';

export const dashboard = asyncHandler(async (req, res) => {
  const [totalStudents, placedStudents, activeDrives, pendingShortlists, pendingCompanies] =
    await Promise.all([
      User.countDocuments({ role: 'student' }),
      Application.distinct('studentId', { status: 'offer' }).then((ids) => ids.length),
      Drive.countDocuments({ status: { $in: ['open', 'in_progress'] } }),
      Application.countDocuments({ status: 'applied' }),
      Company.countDocuments({ isApproved: false }),
    ]);

  const departmentBreakdown = await User.aggregate([
    { $match: { role: 'student' } },
    {
      $lookup: {
        from: 'applications',
        localField: '_id',
        foreignField: 'studentId',
        as: 'applications',
      },
    },
    {
      $group: {
        _id: '$department',
        total: { $sum: 1 },
        placed: {
          $sum: {
            $cond: [{ $in: ['offer', '$applications.status'] }, 1, 0],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const driveSummary = await Drive.aggregate([
    {
      $lookup: {
        from: 'applications',
        localField: '_id',
        foreignField: 'driveId',
        as: 'applications',
      },
    },
    {
      $lookup: {
        from: 'companies',
        localField: 'companyId',
        foreignField: '_id',
        as: 'company',
      },
    },
    { $unwind: '$company' },
    {
      $project: {
        title: 1,
        status: 1,
        applicationDeadline: 1,
        companyName: '$company.name',
        applicantCount: { $size: '$applications' },
        offerCount: {
          $size: {
            $filter: {
              input: '$applications',
              as: 'application',
              cond: { $eq: ['$$application.status', 'offer'] },
            },
          },
        },
      },
    },
    { $sort: { applicationDeadline: 1 } },
    { $limit: 10 },
  ]);

  res.json({
    totals: { totalStudents, placedStudents, activeDrives, pendingShortlists, pendingCompanies },
    departmentBreakdown,
    driveSummary,
  });
});

export const pendingCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find({ isApproved: false })
    .populate('hrUserId', 'name email isApproved')
    .sort({ createdAt: -1 });

  res.json({ companies });
});

export const setCompanyApproval = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(
    req.params.id,
    { isApproved: req.body.isApproved },
    { new: true }
  );

  if (company) {
    await User.findByIdAndUpdate(company.hrUserId, { isApproved: req.body.isApproved });
  }

  res.json({ company });
});
