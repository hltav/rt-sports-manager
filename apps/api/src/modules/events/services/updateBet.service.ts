import { Injectable, NotFoundException } from '@nestjs/common';
import { BetResult, BetStatus, Prisma } from 'src/generated/prisma/client';
import { PrismaService, Decimal } from './../../../libs/database';
import { UpdateBankrollService } from './../../../modules/bankroll/core/services/update-bankroll.service';
import { UpdateBetDTO, UpdateBetSchema } from '../dto/create-event.dto';
import { BetWithLegs, CreateBetService } from './createBet.service';

@Injectable()
export class UpdateBetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly updateBankrollService: UpdateBankrollService,
    private readonly createBetService: CreateBetService,
  ) {}

  async updateBet(data: UpdateBetDTO): Promise<BetWithLegs> {
    const parsed = UpdateBetSchema.parse(data);

    return this.prisma.$transaction(async (tx) => {
      const existingBet = await tx.bets.findUnique({
        where: { id: parsed.id },
        include: { legs: true, bankroll: { select: { unidValue: true } } },
      });

      if (!existingBet) {
        throw new NotFoundException(`Bet with ID ${parsed.id} not found`);
      }

      const updateData: Prisma.BetsUpdateInput = {};
      const previousResult = existingBet.result;
      const previousStatus = existingBet.status;
      let stakeInUnits = new Decimal(existingBet.stake);
      let totalOdds = new Decimal(existingBet.totalOdds);

      if (parsed.betType !== undefined) updateData.betType = parsed.betType;
      if (parsed.status !== undefined) updateData.status = parsed.status;
      if (parsed.result !== undefined) updateData.result = parsed.result;
      if (parsed.settledAt !== undefined)
        updateData.settledAt = parsed.settledAt;
      if (parsed.confidence !== undefined)
        updateData.confidence = parsed.confidence;
      if (parsed.expectedValue !== undefined)
        updateData.expectedValue = parsed.expectedValue;
      if (parsed.isLive !== undefined) updateData.isLive = parsed.isLive;
      if (parsed.tags !== undefined)
        updateData.tags = parsed.tags ?? Prisma.JsonNull;
      if (parsed.notes !== undefined) updateData.notes = parsed.notes;

      if (parsed.legs !== undefined) {
        const nextBetType = parsed.betType ?? existingBet.betType;

        if (nextBetType === 'SINGLE' && parsed.legs.length !== 1) {
          throw new NotFoundException('SINGLE deve conter exatamente 1 leg');
        }

        if (nextBetType === 'MULTIPLE' && parsed.legs.length < 2) {
          throw new NotFoundException('MULTIPLE deve conter 2 ou mais legs');
        }

        totalOdds = parsed.legs.reduce(
          (acc, leg) => acc.mul(new Decimal(leg.odd)),
          new Decimal(1),
        );
        updateData.totalOdds = totalOdds;

        await tx.betLeg.deleteMany({ where: { betId: existingBet.id } });
        for (const leg of parsed.legs) {
          const resolved = await this.createBetService.resolveLeg(
            tx,
            leg,
            existingBet.userId,
          );
          await tx.betLeg.create({
            data: {
              betId: existingBet.id,
              externalMatchId: resolved.externalMatchId,
              apiSportsEventId: resolved.apiSportsEventId,
              tsdbEventId: resolved.tsdbEventId,
              sport: resolved.sport,
              league: resolved.league,
              eventDescription: resolved.eventDescription,
              eventDate: resolved.eventDate,
              homeTeam: resolved.homeTeam,
              awayTeam: resolved.awayTeam,
              homeTeamBadge: resolved.homeTeamBadge,
              awayTeamBadge: resolved.awayTeamBadge,
              leagueBadge: resolved.leagueBadge,
              market: resolved.market,
              marketCategory: resolved.marketCategory,
              marketSub: resolved.marketSub,
              selection: resolved.selection,
              odd: new Decimal(resolved.odd),
              status: resolved.status,
              settledAt: resolved.settledAt,
            },
          });
        }
      }

      if (parsed.stake !== undefined) {
        const nextStake = new Decimal(parsed.stake);
        const diff = nextStake.sub(stakeInUnits);
        stakeInUnits = nextStake;

        updateData.stake = stakeInUnits;
        updateData.stakeInUnits = stakeInUnits;

        if (!diff.isZero()) {
          await this.updateBankrollService.updateBankrollByEvent(
            {
              bankrollId: existingBet.bankrollId,
              type: diff.gte(0) ? 'BET_PLACED' : 'BET_VOID',
              amount: diff.mul(existingBet.bankroll.unidValue).neg(),
              stake: diff.abs(),
              odd: totalOdds,
              potentialReturn: stakeInUnits
                .mul(existingBet.bankroll.unidValue)
                .mul(totalOdds),
              betId: existingBet.id,
              eventName: `Ticket ${existingBet.id}`,
              description: `Ajuste de stake do ticket ${existingBet.id}`,
            },
            tx,
          );
        }
      }

      updateData.potentialReturn = stakeInUnits
        .mul(existingBet.bankroll.unidValue)
        .mul(totalOdds);

      if (parsed.actualReturn !== undefined && parsed.actualReturn !== null) {
        const actualReturn = new Decimal(parsed.actualReturn);
        const monetaryStake = stakeInUnits.mul(existingBet.bankroll.unidValue);
        const profit = actualReturn.sub(monetaryStake);
        const roi = monetaryStake.gt(0)
          ? profit.div(monetaryStake).mul(100)
          : new Decimal(0);

        updateData.actualReturn = actualReturn;
        updateData.profit = profit;
        updateData.roi = roi;
      }

      if (parsed.result !== undefined) {
        updateData.isWin = parsed.result === BetResult.WON;
        updateData.status = parsed.status ?? BetStatus.SETTLED;
      }

      const updatedBet = await tx.bets.update({
        where: { id: parsed.id },
        data: updateData,
        include: { legs: true },
      });

      const resultChanged =
        parsed.result !== undefined && parsed.result !== previousResult;
      const cashedOut =
        parsed.status === BetStatus.CASHED_OUT &&
        previousStatus !== BetStatus.CASHED_OUT;

      if (resultChanged) {
        await this.applySettlementMovement(tx, updatedBet);
      } else if (cashedOut) {
        await this.updateBankrollService.updateBankrollByEvent(
          {
            bankrollId: updatedBet.bankrollId,
            type: 'BET_CASHOUT',
            amount: updatedBet.actualReturn ?? new Decimal(0),
            stake: updatedBet.stake,
            odd: updatedBet.totalOdds,
            potentialReturn: updatedBet.potentialReturn,
            betId: updatedBet.id,
            eventName: `Ticket ${updatedBet.id}`,
            description: `Cashout do ticket ${updatedBet.id}`,
          },
          tx,
        );
      }

      return updatedBet;
    });
  }

  private async applySettlementMovement(
    tx: Prisma.TransactionClient,
    bet: BetWithLegs,
  ): Promise<void> {
    if (bet.result === BetResult.WON) {
      await this.updateBankrollService.updateBankrollByEvent(
        {
          bankrollId: bet.bankrollId,
          type: 'BET_WIN',
          amount: bet.actualReturn ?? new Decimal(0),
          stake: bet.stake,
          odd: bet.totalOdds,
          potentialReturn: bet.potentialReturn,
          betId: bet.id,
          eventName: `Ticket ${bet.id}`,
          description: `Aposta vencedora`,
        },
        tx,
      );
      return;
    }

    if (bet.result === BetResult.LOST) {
      await this.updateBankrollService.updateBankrollByEvent(
        {
          bankrollId: bet.bankrollId,
          type: 'BET_LOSS',
          amount: new Decimal(0),
          stake: bet.stake,
          betId: bet.id,
          eventName: `Ticket ${bet.id}`,
          description: `Aposta perdida`,
        },
        tx,
      );
      return;
    }

    if (bet.result === BetResult.VOID) {
      await this.updateBankrollService.updateBankrollByEvent(
        {
          bankrollId: bet.bankrollId,
          type: 'BET_VOID',
          amount: bet.stake.mul(bet.unitValue),
          stake: bet.stake,
          odd: bet.totalOdds,
          potentialReturn: bet.potentialReturn,
          betId: bet.id,
          eventName: `Ticket ${bet.id}`,
          description: `Aposta anulada`,
        },
        tx,
      );
    }
  }
}
