import { z } from 'zod';

export const announcementSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    body: z.string().min(5),
    attachmentUrl: z.string().url().optional().or(z.literal('')),
  }),
});
