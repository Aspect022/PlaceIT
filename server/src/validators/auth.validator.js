import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    role: z.enum(['student', 'officer', 'hr']).default('student'),
    companyName: z.string().min(2).optional(),
    companyWebsite: z.string().url().optional(),
    collegeId: z.string().optional(),
    department: z.string().optional(),
    branch: z.string().optional(),
    graduationYear: z.coerce.number().int().optional(),
    cgpa: z.coerce.number().min(0).max(10).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1),
  }),
});
