import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BetResult, BetStatus } from 'src/generated/prisma/client';
import { PrismaService, Decimal } from './../../../libs/database';
import { UpdateBankrollService } from './../../../modules/bankroll/core/services/update-bankroll.service';
import { BetWithLegs } from './createBet.service';

@Injectable()
export class DeleteBetService {
  constructor(
    private prisma: PrismaService,
    private updateBankrollService: UpdateBankrollService,
  ) {}

  async deleteBet(
    betId: number,
  ): Promise<{ message: string; deletedBet: BetWithLegs }> {
    return this.prisma.$transaction(async (tx) => {
      const existingBet = await tx.bets.findUnique({
        where: { id: betId },
        include: { legs: true },
      });

      if (!existingBet) {
        throw new NotFoundException(`Bet with ID ${betId} not found`);
      }

      if (existingBet.status !== BetStatus.OPEN) {
        throw new BadRequestException(
          'Cannot delete a settled bet. Please void it instead.',
        );
      }

      await this.updateBankrollService.updateBankrollByEvent(
        {
          bankrollId: existingBet.bankrollId,
          type: 'BET_VOID',
          amount: existingBet.stake.mul(existingBet.unitValue),
          stake: existingBet.stake,
          odd: existingBet.totalOdds,
          potentialReturn: existingBet.potentialReturn,
          betId: existingBet.id,
          eventName: `Ticket ${existingBet.id}`,
          description: `Aposta deletada (aberta): ticket ${existingBet.id}`,
        },
        tx,
      );

      const deletedBet = await tx.bets.delete({
        where: { id: betId },
        include: { legs: true },
      });

      return {
        message: 'Bet deleted successfully and stake refunded to bankroll',
        deletedBet,
      };
    });
  }

  async deleteBets(betIds: number[]): Promise<{
    message: string;
    deletedCount: number;
    errors: Array<{ betId: number; error: string }>;
  }> {
    const errors: Array<{ betId: number; error: string }> = [];
    let deletedCount = 0;

    for (const betId of betIds) {
      try {
        await this.deleteBet(betId);
        deletedCount++;
      } catch (error) {
        errors.push({
          betId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return {
      message: `${deletedCount} bet(s) deleted successfully`,
      deletedCount,
      errors,
    };
  }

  async voidBet(betId: number, reason?: string): Promise<BetWithLegs> {
    return this.prisma.$transaction(async (tx) => {
      const existingBet = await tx.bets.findUnique({
        where: { id: betId },
        include: { legs: true },
      });

      if (!existingBet) {
        throw new NotFoundException(`Bet with ID ${betId} not found`);
      }

      const voidedBet = await tx.bets.update({
        where: { id: betId },
        data: {
          status: BetStatus.SETTLED,
          result: BetResult.VOID,
          isWin: null,
          actualReturn: existingBet.stake.mul(existingBet.unitValue),
          profit: new Decimal(0),
          roi: new Decimal(0),
          settledAt: new Date(),
          notes: reason
            ? `${existingBet.notes ? existingBet.notes + ' | ' : ''}VOID: ${reason}`
            : existingBet.notes,
        },
        include: { legs: true },
      });

      await this.updateBankrollService.updateBankrollByEvent(
        {
          bankrollId: existingBet.bankrollId,
          type: 'BET_VOID',
          amount: existingBet.stake.mul(existingBet.unitValue),
          stake: existingBet.stake,
          odd: existingBet.totalOdds,
          potentialReturn: existingBet.potentialReturn,
          betId: existingBet.id,
          eventName: `Ticket ${existingBet.id}`,
          description: reason
            ? `Aposta anulada: ticket ${existingBet.id} - Motivo: ${reason}`
            : `Aposta anulada: ticket ${existingBet.id}`,
        },
        tx,
      );

      return voidedBet;
    });
  }
}
