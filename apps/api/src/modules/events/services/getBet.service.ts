import { Injectable, NotFoundException } from '@nestjs/common';
import { BetResult, BetStatus, Prisma } from 'src/generated/prisma/client';
import { PrismaService } from './../../../libs/database';
import { BetWithLegs } from './createBet.service';

@Injectable()
export class GetBetService {
  constructor(private prisma: PrismaService) {}

  async getBetById(id: number): Promise<BetWithLegs> {
    const bet = await this.prisma.bets.findUnique({
      where: { id },
      include: { legs: true },
    });

    if (!bet) {
      throw new NotFoundException(`Bet with ID ${id} not found`);
    }

    return bet;
  }

  async getBetsByUser(userId: number): Promise<BetWithLegs[]> {
    return await this.prisma.bets.findMany({
      where: { userId },
      include: { legs: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBetsByBankroll(bankrollId: number): Promise<BetWithLegs[]> {
    return await this.prisma.bets.findMany({
      where: { bankrollId },
      include: { legs: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBetsWithFilters(filters: {
    userId?: number;
    bankrollId?: number;
    status?: BetStatus;
    result?: BetResult;
    sport?: string;
  }): Promise<BetWithLegs[]> {
    const where: Prisma.BetsWhereInput = {
      userId: filters.userId,
      bankrollId: filters.bankrollId,
      status: filters.status,
      result: filters.result,
    };

    if (filters.sport) {
      where.legs = {
        some: {
          sport: filters.sport,
        },
      };
    }

    return await this.prisma.bets.findMany({
      where,
      include: { legs: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
