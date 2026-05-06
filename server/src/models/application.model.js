import mongoose from 'mongoose';

const roundFeedbackSchema = new mongoose.Schema(
  {
    round: { type: Number, required: true },
    note: { type: String, trim: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'r1', 'r2', 'r3', 'offer', 'rejected'],
      default: 'applied',
      index: true,
    },
    currentRound: { type: Number, default: 0 },
    roundFeedback: [roundFeedbackSchema],
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

applicationSchema.index({ studentId: 1, driveId: 1 }, { unique: true });
applicationSchema.index({ driveId: 1, status: 1 });

export const Application = mongoose.model('Application', applicationSchema);
