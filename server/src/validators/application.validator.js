import { z } from 'zod';

export const updateStatusSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    status: z.enum(['applied', 'shortlisted', 'r1', 'r2', 'r3', 'offer', 'rejected']),
    feedback: z.string().optional(),
  }),
});
