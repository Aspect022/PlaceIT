import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
  },
  { _id: false }
);

const driveSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    ctc: { type: String, required: true, trim: true },
    jobType: { type: String, enum: ['FTE', 'Intern', 'Both'], required: true },
    eligibility: {
      minCGPA: { type: Number, min: 0, max: 10, default: 0 },
      branches: [{ type: String, trim: true }],
      graduationYear: { type: Number, required: true },
    },
    rounds: [roundSchema],
    status: {
      type: String,
      enum: ['upcoming', 'open', 'in_progress', 'completed'],
      default: 'upcoming',
      index: true,
    },
    applicationDeadline: { type: Date, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

driveSchema.index({ status: 1, applicationDeadline: 1 });

export const Drive = mongoose.model('Drive', driveSchema);
