import { z } from 'zod';

const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  link: z.string().url().optional().or(z.literal('')),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    collegeId: z.string().optional(),
    department: z.string().optional(),
    branch: z.string().optional(),
    graduationYear: z.coerce.number().int().optional(),
    cgpa: z.coerce.number().min(0).max(10).optional(),
    phone: z.string().optional(),
    skills: z.array(z.string().min(1)).optional(),
    projects: z.array(projectSchema).optional(),
  }),
});

export const approvalSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({ isApproved: z.boolean() }),
});
