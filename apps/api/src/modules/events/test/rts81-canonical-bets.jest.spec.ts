/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/require-await */
import { describe, expect, it, jest } from '@jest/globals';
import {
  BetLegStatus,
  BetResult,
  BetStatus,
  BetType,
} from 'src/generated/prisma/client';
import { Decimal } from '../../../libs/database';
import { CreateBetSchema, UpdateBetSchema } from '../dto/create-event.dto';
import { CreateBetService } from '../services/createBet.service';
import { DeleteBetService } from '../services/deleteBet.service';

type BetLegPayload = Record<string, unknown>;
type CreateBetPayload = Record<string, unknown>;

const leg = (overrides: BetLegPayload = {}): BetLegPayload => ({
  apiSportsEventId: `event-${Math.random()}`,
  sport: 'Soccer',
  league: 'Serie A',
  eventDescription: 'Home vs Away',
  eventDate: new Date('2026-08-26T12:00:00.000Z'),
  homeTeam: 'Home',
  awayTeam: 'Away',
  market: 'Resultado Final',
  marketCategory: 'Resultado',
  selection: 'Home',
  odd: new Decimal(2),
  ...overrides,
});

const createBet = (overrides: CreateBetPayload = {}): CreateBetPayload => ({
  bankrollId: 10,
  betType: BetType.SINGLE,
  stake: new Decimal(1),
  legs: [leg()],
  ...overrides,
});

function makeCreateService() {
  const tx = {
    bankroll: {
      findUnique: jest.fn(async (..._args: any[]) => ({
        balance: new Decimal(1000),
        unidValue: new Decimal(10),
      })),
    },
    externalMatch: {
      findUnique: jest.fn(async (..._args: any[]) => null),
      create: jest.fn(async ({ data }: any) => ({
        id: Math.floor(Math.random() * 10000),
        ...data,
        homeTeamBadge: data.homeTeamBadge ?? null,
        awayTeamBadge: data.awayTeamBadge ?? null,
        leagueBadge: data.leagueBadge ?? null,
      })),
    },
    bets: {
      create: jest.fn(async ({ data }: any) => ({
        id: 99,
        ...data,
        legs: data.legs.create.map((createdLeg: any, index: number) => ({
          id: index + 1,
          betId: 99,
          ...createdLeg,
        })),
      })),
    },
  };
  const prisma = {
    $transaction: jest.fn((callback: any) => callback(tx)),
  };
  const updateBankrollService = {
    updateBankrollByEvent: jest.fn(async (..._args: any[]) => ({
      newBalance: new Decimal(990),
      type: 'BET_PLACED',
      monetaryChange: new Decimal(-10),
    })),
  };

  return {
    tx,
    updateBankrollService,
    service: new CreateBetService(prisma as any, updateBankrollService as any),
  };
}

describe('RTS-81 canonical betting domain', () => {
  it('accepts SINGLE with exactly one leg and rejects invalid cardinality', () => {
    expect(() => CreateBetSchema.parse(createBet())).not.toThrow();

    expect(() => CreateBetSchema.parse(createBet({ legs: [] }))).toThrow(
      /SINGLE deve conter exatamente 1 leg/,
    );

    expect(() =>
      CreateBetSchema.parse(createBet({ legs: [leg(), leg()] })),
    ).toThrow(/SINGLE deve conter exatamente 1 leg/);
  });

  it('accepts MULTIPLE with 2+ legs and rejects fewer legs', () => {
    expect(() =>
      CreateBetSchema.parse(
        createBet({ betType: BetType.MULTIPLE, legs: [leg(), leg()] }),
      ),
    ).not.toThrow();

    expect(() =>
      CreateBetSchema.parse(
        createBet({
          betType: BetType.MULTIPLE,
          legs: [leg(), leg(), leg()],
        }),
      ),
    ).not.toThrow();

    expect(() =>
      CreateBetSchema.parse(
        createBet({ betType: BetType.MULTIPLE, legs: [leg()] }),
      ),
    ).toThrow(/MULTIPLE deve conter 2 ou mais legs/);
  });

  it('rejects financial fields inside BetLeg payloads', () => {
    expect(() =>
      CreateBetSchema.parse({
        ...createBet(),
        legs: [{ ...leg(), stake: new Decimal(1) }],
      }),
    ).toThrow(/Unrecognized key/);

    expect(() =>
      CreateBetSchema.parse({
        ...createBet(),
        legs: [{ ...leg(), payout: new Decimal(20) }],
      }),
    ).toThrow(/Unrecognized key/);
  });

  it('validates update cardinality when bet type and legs are provided', () => {
    expect(() =>
      UpdateBetSchema.parse({
        id: 1,
        betType: BetType.SINGLE,
        legs: [leg()],
      }),
    ).not.toThrow();

    expect(() =>
      UpdateBetSchema.parse({
        id: 1,
        betType: BetType.MULTIPLE,
        legs: [leg()],
      }),
    ).toThrow(/MULTIPLE deve conter 2 ou mais legs/);
  });

  it('creates SINGLE as one ticket, one leg, one BET_PLACED movement', async () => {
    const { service, tx, updateBankrollService } = makeCreateService();

    const result = await service.createBet(createBet() as any, 7);

    expect(result.betType).toBe(BetType.SINGLE);
    expect(result.legs).toHaveLength(1);
    expect(result.totalOdds.toString()).toBe('2');
    expect(result.potentialReturn.toString()).toBe('20');
    expect(tx.bets.create).toHaveBeenCalledTimes(1);
    expect(updateBankrollService.updateBankrollByEvent).toHaveBeenCalledTimes(
      1,
    );
    expect(updateBankrollService.updateBankrollByEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'BET_PLACED',
        betId: 99,
        stake: new Decimal(1),
      }),
      tx,
    );
    expect(result.legs[0]).not.toHaveProperty('stake');
    expect(result.legs[0]).not.toHaveProperty('payout');
  });

  it('creates MULTIPLE with composed total odds and only one BET_PLACED movement', async () => {
    const { service, updateBankrollService } = makeCreateService();

    const result = await service.createBet(
      createBet({
        betType: BetType.MULTIPLE,
        stake: new Decimal(2),
        legs: [leg({ odd: new Decimal(1.5) }), leg({ odd: new Decimal(2) })],
      }) as any,
      7,
    );

    expect(result.betType).toBe(BetType.MULTIPLE);
    expect(result.legs).toHaveLength(2);
    expect(result.totalOdds.toString()).toBe('3');
    expect(result.potentialReturn.toString()).toBe('60');
    expect(updateBankrollService.updateBankrollByEvent).toHaveBeenCalledTimes(
      1,
    );
  });

  it('allows leg WON, LOST and VOID states without ticket-level financial fields', () => {
    for (const status of [
      BetLegStatus.WON,
      BetLegStatus.LOST,
      BetLegStatus.VOID,
    ]) {
      const parsed = CreateBetSchema.parse(
        createBet({ legs: [leg({ status })] }),
      );

      expect(parsed.legs[0].status).toBe(status);
      expect(parsed.legs[0]).not.toHaveProperty('stake');
      expect(parsed.legs[0]).not.toHaveProperty('payout');
    }
  });

  it('voids a ticket with one BET_VOID refund related to the Bet', async () => {
    const existingBet = {
      id: 123,
      bankrollId: 10,
      userId: 7,
      status: BetStatus.OPEN,
      result: null,
      stake: new Decimal(2),
      unitValue: new Decimal(10),
      totalOdds: new Decimal(2),
      potentialReturn: new Decimal(40),
      notes: null,
      legs: [leg()],
    };
    const tx = {
      bets: {
        findUnique: jest.fn(async (..._args: any[]) => existingBet),
        update: jest.fn(async ({ data }: any) => ({
          ...existingBet,
          ...data,
          status: BetStatus.SETTLED,
          result: BetResult.VOID,
        })),
      },
    };
    const prisma = { $transaction: jest.fn((callback: any) => callback(tx)) };
    const updateBankrollService = {
      updateBankrollByEvent: jest.fn(async (..._args: any[]) => ({})),
    };
    const service = new DeleteBetService(
      prisma as any,
      updateBankrollService as any,
    );

    const result = await service.voidBet(123, 'match cancelled');

    expect(result.result).toBe(BetResult.VOID);
    expect(result.actualReturn).toStrictEqual(new Decimal(20));
    expect(updateBankrollService.updateBankrollByEvent).toHaveBeenCalledTimes(
      1,
    );
    expect(updateBankrollService.updateBankrollByEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'BET_VOID',
        betId: 123,
        amount: new Decimal(20),
      }),
      tx,
    );
  });
});
