import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true },
    description: { type: String, trim: true },
    link: { type: String, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    refreshTokenHash: { type: String },
    role: { type: String, enum: ['student', 'officer', 'hr'], required: true },
    collegeId: { type: String, trim: true },
    department: { type: String, trim: true },
    branch: { type: String, trim: true },
    graduationYear: { type: Number },
    cgpa: { type: Number, min: 0, max: 10 },
    phone: { type: String, trim: true },
    skills: [{ type: String, trim: true }],
    projects: [projectSchema],
    resumeUrl: { type: String },
    isApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, department: 1 });

export const User = mongoose.model('User', userSchema);
