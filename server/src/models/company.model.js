import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    website: { type: String, trim: true },
    hrUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    logoUrl: { type: String },
    isApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

companySchema.index({ hrUserId: 1 });

export const Company = mongoose.model('Company', companySchema);
