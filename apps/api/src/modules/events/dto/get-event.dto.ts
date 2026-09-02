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

export const GetBetLegSchema = z.object({
  id: z.number(),
  betId: z.number(),
  externalMatchId: z.number().nullable().optional(),
  apiSportsEventId: z.string().nullable().optional(),
  tsdbEventId: z.string().nullable().optional(),
  sport: z.string(),
  league: z.string(),
  eventDescription: z.string(),
  eventDate: z.date().nullable().optional(),
  homeTeam: z.string().nullable().optional(),
  awayTeam: z.string().nullable().optional(),
  homeTeamBadge: z.string().nullable().optional(),
  awayTeamBadge: z.string().nullable().optional(),
  leagueBadge: z.string().nullable().optional(),
  market: z.string(),
  marketCategory: z.string(),
  marketSub: z.string().nullable().optional(),
  selection: z.string(),
  odd: decimalSchema,
  status: z.nativeEnum(BetLegStatus),
  settledAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type GetBetLegDTO = SafeInfer<typeof GetBetLegSchema>;

export const GetBetSchema = z.object({
  id: z.number(),
  bankrollId: z.number(),
  userId: z.number(),
  betType: z.nativeEnum(BetType),
  status: z.nativeEnum(BetStatus),
  result: z.nativeEnum(BetResult).nullable().optional(),
  stake: decimalSchema,
  totalOdds: decimalSchema,
  potentialReturn: decimalSchema,
  actualReturn: optionalDecimal,
  bankrollBalance: decimalSchema,
  unitValue: decimalSchema,
  stakeInUnits: decimalSchema,
  profit: optionalDecimal,
  roi: optionalDecimal,
  isWin: z.boolean().nullable().optional(),
  placedAt: z.date(),
  settledAt: z.date().nullable().optional(),
  confidence: z.number().nullable().optional(),
  expectedValue: optionalDecimal,
  isLive: z.boolean(),
  tags: z.any().nullable().optional(),
  notes: z.string().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  legs: z.array(GetBetLegSchema),
});

export type GetBetDTO = SafeInfer<typeof GetBetSchema>;

export const GetBetWithMatchSchema = GetBetSchema;

export type GetBetWithMatchDTO = SafeInfer<typeof GetBetWithMatchSchema>;

export const GetBetListItemSchema = GetBetSchema.pick({
  id: true,
  betType: true,
  status: true,
  result: true,
  stake: true,
  totalOdds: true,
  potentialReturn: true,
  actualReturn: true,
  profit: true,
  roi: true,
  placedAt: true,
  settledAt: true,
  isLive: true,
  legs: true,
});

export type GetBetListItemDTO = SafeInfer<typeof GetBetListItemSchema>;

export const GetBetsPaginatedSchema = z.object({
  data: z.array(GetBetListItemSchema),
  meta: z.object({
    total: z.number(),
    page: z.number(),
    perPage: z.number(),
    totalPages: z.number(),
  }),
  summary: z
    .object({
      totalStaked: decimalSchema,
      totalReturned: decimalSchema,
      totalProfit: decimalSchema,
      roi: decimalSchema,
      winRate: z.number(),
      totalBets: z.number(),
      wonBets: z.number(),
      lostBets: z.number(),
      openBets: z.number(),
    })
    .optional(),
});

export type GetBetsPaginatedDTO = SafeInfer<typeof GetBetsPaginatedSchema>;

export const BetFiltersSchema = z.object({
  bankrollId: z.number().optional(),
  userId: z.number().optional(),
  sport: z.string().optional(),
  league: z.string().optional(),
  market: z.string().optional(),
  status: z.nativeEnum(BetStatus).optional(),
  result: z.nativeEnum(BetResult).optional(),
  betType: z.nativeEnum(BetType).optional(),
  isLive: z.boolean().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  minOdd: z.number().optional(),
  maxOdd: z.number().optional(),
  minStake: z.number().optional(),
  maxStake: z.number().optional(),
  page: z.number().min(1).default(1),
  perPage: z.number().min(1).max(100).default(20),
  sortBy: z
    .enum(['placedAt', 'settledAt', 'stake', 'totalOdds', 'profit', 'roi'])
    .default('placedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type BetFiltersDTO = SafeInfer<typeof BetFiltersSchema>;
