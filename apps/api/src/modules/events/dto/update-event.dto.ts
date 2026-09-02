import { z } from 'zod';
import { Result } from 'src/generated/prisma/client';
import { decimalSchema } from '../../../libs/common/dto/decimalSchema.interface';
import { SafeInfer } from '../../../types/zod';

export const UpdateEventSchema = z.object({
  bankrollId: z.number().optional(),
  event: z.string().optional(),
  market: z.string().optional(),
  amount: decimalSchema.optional(),
  result: z.nativeEnum(Result).optional(),
  userId: z.number(),
  intHomeScore: z.string().optional(),
  intAwayScore: z.string().optional(),
  homeScoreHT: z.number().optional(),
  awayScoreHT: z.number().optional(),
  homeScoreFT: z.number().optional(),
  awayScoreFT: z.number().optional(),
});
export type UpdateEventDTO = SafeInfer<typeof UpdateEventSchema>;
