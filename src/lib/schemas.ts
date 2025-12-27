
import { z } from 'zod';

export const AppUserSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  name: z.string(), // Username
  fullname: z.string(),
  role: z.enum(['admin', 'AJK']),
  password: z.string().optional(),
});

export const DonationSchema = z.object({
  id: z.string(),
  note: z.string(),
  value: z.number(),
  timestamp: z.number(),
});
