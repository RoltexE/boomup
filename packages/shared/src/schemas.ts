import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const placePositionSchema = z.object({
  side: z.enum(['UP', 'DOWN']),
  stake: z.number().positive().max(1000000),
});

export const marketSchema = z.object({
  symbol: z.string(),
});

export const roundQuerySchema = z.object({
  duration: z.string().transform(Number).pipe(z.number().min(1)),
});

export const positionQuerySchema = z.object({
  state: z.enum(['OPEN', 'HISTORY']).optional(),
  page: z.string().transform(Number).pipe(z.number().min(1)).optional(),
  perPage: z.string().transform(Number).pipe(z.number().min(1).max(100)).optional(),
});

export const leaderboardQuerySchema = z.object({
  period: z.enum(['24h', '7d', '30d']).optional(),
});
