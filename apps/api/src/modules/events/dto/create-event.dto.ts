import { z } from 'zod';
import {
  BetLegStatus,
  BetResult,
  BetStatus,
  BetType,
} from 'src/generated/prisma/client';
import { decimalSchema } from '../../../libs/common/dto/decimalSchema.interface';
import { SafeInfer } from '../../../types/zod';

const optionalDecimal = decimalSchema.optional().nullable();

export const BetLegInputSchema = z
  .object({
    externalMatchId: z.number().int().positive().optional().nullable(),
    apiSportsEventId: z.string().trim().optional().nullable(),
    tsdbEventId: z.string().trim().optional().nullable(),
    sport: z.string().trim().min(1, 'Esporte é obrigatório'),
    league: z.string().trim().min(1, 'Liga é obrigatória'),
    eventDescription: z
      .string()
      .trim()
      .min(1, 'Descrição do evento é obrigatória')
      .max(255),
    eventDate: z.coerce.date().optional().nullable(),
    homeTeam: z.string().trim().optional().nullable(),
    awayTeam: z.string().trim().optional().nullable(),
    homeTeamBadge: z.string().trim().optional().nullable(),
    awayTeamBadge: z.string().trim().optional().nullable(),
    leagueBadge: z.string().trim().optional().nullable(),
    market: z.string().trim().min(1, 'Mercado é obrigatório'),
    marketCategory: z
      .string()
      .trim()
      .min(1, 'Categoria do mercado é obrigatória'),
    marketSub: z.string().trim().optional().nullable(),
    selection: z.string().trim().min(1, 'Seleção é obrigatória'),
    odd: z.preprocess(
      (val) => Number(val),
      decimalSchema.refine((v) => v.greaterThan(1)),
    ),
    status: z.nativeEnum(BetLegStatus).optional().default(BetLegStatus.OPEN),
    settledAt: z.coerce.date().optional().nullable(),
  })
  .strict();

export type BetLegInputDTO = SafeInfer<typeof BetLegInputSchema>;

export const CreateBetSchema = z
  .object({
    bankrollId: z.number().int().positive(),
    betType: z.nativeEnum(BetType).optional().default(BetType.SINGLE),
    stake: z.preprocess(
      (val) => Number(val),
      decimalSchema.refine((v) => v.greaterThan(0)),
    ),
    actualReturn: optionalDecimal,
    bankrollBalance: optionalDecimal,
    unitValue: decimalSchema.optional(),
    stakeInUnits: optionalDecimal,
    status: z.nativeEnum(BetStatus).optional().default(BetStatus.OPEN),
    result: z.nativeEnum(BetResult).optional().nullable(),
    profit: optionalDecimal,
    roi: optionalDecimal,
    isWin: z.boolean().optional().nullable(),
    settledAt: z.coerce.date().optional().nullable(),
    confidence: z.number().int().min(1).max(10).optional().nullable(),
    expectedValue: optionalDecimal,
    isLive: z.boolean().optional().default(false),
    tags: z.array(z.string()).optional().nullable(),
    notes: z.string().optional().nullable(),
    legs: z.array(BetLegInputSchema),
  })
  .superRefine((data, ctx) => {
    if (data.betType === BetType.SINGLE && data.legs.length !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['legs'],
        message: 'SINGLE deve conter exatamente 1 leg',
      });
    }

    if (data.betType === BetType.MULTIPLE && data.legs.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['legs'],
        message: 'MULTIPLE deve conter 2 ou mais legs',
      });
    }
  });

export type CreateBetDTO = SafeInfer<typeof CreateBetSchema>;

export const UpdateBetSchema = z
  .object({
    id: z.number().int().positive(),
    userId: z.number().int().positive().optional(),
    betType: z.nativeEnum(BetType).optional(),
    status: z.nativeEnum(BetStatus).optional(),
    result: z.nativeEnum(BetResult).optional().nullable(),
    stake: z.preprocess((val) => Number(val), decimalSchema).optional(),
    actualReturn: optionalDecimal,
    settledAt: z.coerce.date().optional().nullable(),
    confidence: z.number().int().min(1).max(10).optional().nullable(),
    expectedValue: optionalDecimal,
    isLive: z.boolean().optional(),
    tags: z.array(z.string()).optional().nullable(),
    notes: z.string().optional().nullable(),
    legs: z.array(BetLegInputSchema).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.legs || !data.betType) return;

    if (data.betType === BetType.SINGLE && data.legs.length !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['legs'],
        message: 'SINGLE deve conter exatamente 1 leg',
      });
    }

    if (data.betType === BetType.MULTIPLE && data.legs.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['legs'],
        message: 'MULTIPLE deve conter 2 ou mais legs',
      });
    }
  });

export type UpdateBetDTO = SafeInfer<typeof UpdateBetSchema>;

export const SettleBetSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  result: z.nativeEnum(BetResult),
  actualReturn: decimalSchema.refine(
    (v) => v.greaterThanOrEqualTo(0),
    'Retorno não pode ser negativo',
  ),
  settledAt: z
    .date()
    .optional()
    .default(() => new Date()),
});

export type SettleBetDTO = SafeInfer<typeof SettleBetSchema>;
