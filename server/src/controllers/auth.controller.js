import bcrypt from 'bcryptjs';
import { ApiError } from '../utils/api-error.js';
import { asyncHandler } from '../utils/async-handler.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { User } from '../models/user.model.js';
import { Company } from '../models/company.model.js';

function publicUser(user) {
  const json = user.toObject();
  delete json.passwordHash;
  delete json.refreshTokenHash;
  return json;
}

async function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await user.save();
  return { accessToken, refreshToken };
}

export const register = asyncHandler(async (req, res) => {
  const existing = await User.findOne({ email: req.body.email });
  if (existing) {
    throw new ApiError(409, 'An account already exists for this email');
  }

  if (req.body.role === 'hr' && !req.body.companyName) {
    throw new ApiError(400, 'Company name is required for HR registration');
  }

  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const isApproved = req.body.role === 'student';

  const user = await User.create({
    ...req.body,
    passwordHash,
    isApproved,
  });

  if (user.role === 'hr') {
    await Company.create({
      name: req.body.companyName,
      website: req.body.companyWebsite,
      hrUserId: user.id,
      isApproved: false,
    });
  }

  const tokens = await issueTokens(user);
  res.status(201).json({ user: publicUser(user), ...tokens });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const matches = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tokens = await issueTokens(user);
  res.json({ user: publicUser(user), ...tokens });
});

export const refresh = asyncHandler(async (req, res) => {
  const payload = verifyRefreshToken(req.body.refreshToken);
  const user = await User.findById(payload.sub);

  if (!user?.refreshTokenHash) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const matches = await bcrypt.compare(req.body.refreshToken, user.refreshTokenHash);
  if (!matches) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const tokens = await issueTokens(user);
  res.json({ user: publicUser(user), ...tokens });
});
