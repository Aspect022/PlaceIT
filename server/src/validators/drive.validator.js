import { z } from 'zod';

const roundSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

export const driveSchema = z.object({
  body: z.object({
    companyId: z.string().optional(),
    companyName: z.string().min(2).optional(),
    title: z.string().min(2),
    description: z.string().min(10),
    ctc: z.string().min(1),
    jobType: z.enum(['FTE', 'Intern', 'Both']),
    eligibility: z.object({
      minCGPA: z.coerce.number().min(0).max(10).default(0),
      branches: z.array(z.string()).default([]),
      graduationYear: z.coerce.number().int(),
    }),
    rounds: z.array(roundSchema).default([]),
    status: z.enum(['upcoming', 'open', 'in_progress', 'completed']).default('upcoming'),
    applicationDeadline: z.coerce.date(),
  }),
});

export const driveIdSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});
