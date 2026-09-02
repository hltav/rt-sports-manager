import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BetLeg, Bets, Prisma } from 'src/generated/prisma/client';
import { PrismaService, Decimal } from './../../../libs/database';
import { UpdateBankrollService } from './../../../modules/bankroll/core/services/update-bankroll.service';
import {
  BetLegInputDTO,
  CreateBetDTO,
  CreateBetSchema,
} from '../dto/create-event.dto';

export type BetWithLegs = Bets & { legs: BetLeg[] };

@Injectable()
export class CreateBetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly updateBankrollService: UpdateBankrollService,
  ) {}

  async createBet(data: CreateBetDTO, userId: number): Promise<BetWithLegs> {
    const parsed = CreateBetSchema.parse(data);

    return this.prisma.$transaction(async (tx) => {
      const bankroll = await tx.bankroll.findUnique({
        where: { id: parsed.bankrollId, userId },
        select: { balance: true, unidValue: true },
      });

      if (!bankroll) {
        throw new NotFoundException('Bankroll not found');
      }

      const stakeInUnits = new Decimal(parsed.stake);
      const monetaryStake = stakeInUnits.mul(bankroll.unidValue);
      const totalOdds = parsed.legs.reduce(
        (acc, leg) => acc.mul(new Decimal(leg.odd)),
        new Decimal(1),
      );
      const potentialReturn = monetaryStake.mul(totalOdds);

      const resolvedLegs = await Promise.all(
        parsed.legs.map((leg) => this.resolveLeg(tx, leg, userId)),
      );

      const firstLeg = resolvedLegs[0];
      if (!firstLeg) {
        throw new BadRequestException('Aposta deve conter ao menos uma leg');
      }

      const bet = await tx.bets.create({
        data: {
          bankrollId: parsed.bankrollId,
          userId,
          betType: parsed.betType,
          status: parsed.status,
          result: parsed.result ?? null,
          stake: stakeInUnits,
          totalOdds,
          potentialReturn,
          actualReturn: parsed.actualReturn
            ? new Decimal(parsed.actualReturn)
            : null,
          bankrollBalance: bankroll.balance,
          unitValue: bankroll.unidValue,
          stakeInUnits,
          profit: parsed.profit ? new Decimal(parsed.profit) : null,
          roi: parsed.roi ? new Decimal(parsed.roi) : null,
          isWin: parsed.isWin ?? null,
          settledAt: parsed.settledAt ?? null,
          confidence: parsed.confidence ?? null,
          expectedValue: parsed.expectedValue
            ? new Decimal(parsed.expectedValue)
            : null,
          isLive: parsed.isLive ?? false,
          tags: parsed.tags ?? Prisma.JsonNull,
          notes: parsed.notes ?? null,
          legs: {
            create: resolvedLegs.map((leg) => ({
              externalMatchId: leg.externalMatchId,
              apiSportsEventId: leg.apiSportsEventId,
              tsdbEventId: leg.tsdbEventId,
              sport: leg.sport,
              league: leg.league,
              eventDescription: leg.eventDescription,
              eventDate: leg.eventDate,
              homeTeam: leg.homeTeam,
              awayTeam: leg.awayTeam,
              homeTeamBadge: leg.homeTeamBadge,
              awayTeamBadge: leg.awayTeamBadge,
              leagueBadge: leg.leagueBadge,
              market: leg.market,
              marketCategory: leg.marketCategory,
              marketSub: leg.marketSub,
              selection: leg.selection,
              odd: new Decimal(leg.odd),
              status: leg.status,
              settledAt: leg.settledAt,
            })),
          },
        },
        include: { legs: true },
      });

      await this.updateBankrollService.updateBankrollByEvent(
        {
          bankrollId: parsed.bankrollId,
          type: 'BET_PLACED',
          amount: monetaryStake.neg(),
          stake: stakeInUnits,
          odd: totalOdds,
          potentialReturn,
          betId: bet.id,
          eventName: firstLeg.eventDescription,
          description: `Aposta ${parsed.betType}: ${firstLeg.eventDescription}`,
        },
        tx,
      );

      return bet;
    });
  }

  async resolveLeg(
    tx: Prisma.TransactionClient,
    leg: BetLegInputDTO,
    userId: number,
  ) {
    if (leg.externalMatchId) {
      const match = await tx.externalMatch.findUnique({
        where: { id: leg.externalMatchId },
      });

      if (!match) {
        throw new NotFoundException('ExternalMatch not found');
      }

      return {
        externalMatchId: match.id,
        apiSportsEventId: match.apiSportsEventId,
        tsdbEventId: match.tsdbEventId,
        sport: match.sport,
        league: match.league,
        eventDescription: `${match.homeTeam} vs ${match.awayTeam}`,
        eventDate: match.eventDate,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        homeTeamBadge: match.homeTeamBadge,
        awayTeamBadge: match.awayTeamBadge,
        leagueBadge: match.leagueBadge,
        market: leg.market,
        marketCategory: leg.marketCategory,
        marketSub: leg.marketSub ?? null,
        selection: leg.selection,
        odd: new Decimal(leg.odd),
        status: leg.status,
        settledAt: leg.settledAt ?? null,
      };
    }

    const apiSportsEventId =
      leg.apiSportsEventId || `manual_${Date.now()}_${userId}_${Math.random()}`;
    let externalMatch = await tx.externalMatch.findUnique({
      where: { apiSportsEventId },
    });

    if (!externalMatch) {
      externalMatch = await tx.externalMatch.create({
        data: {
          apiSportsEventId,
          tsdbEventId: leg.tsdbEventId ?? null,
          apiSource: leg.apiSportsEventId ? 'api-sports' : 'manual',
          sport: leg.sport,
          league: leg.league,
          leagueBadge: leg.leagueBadge ?? null,
          homeTeam: leg.homeTeam ?? 'TBD',
          awayTeam: leg.awayTeam ?? 'TBD',
          homeTeamBadge: leg.homeTeamBadge ?? null,
          awayTeamBadge: leg.awayTeamBadge ?? null,
          eventDate: leg.eventDate ?? new Date(),
          lastSyncAt: new Date(),
          syncAttempts: 0,
        },
      });
    }

    return {
      externalMatchId: externalMatch.id,
      apiSportsEventId: externalMatch.apiSportsEventId,
      tsdbEventId: externalMatch.tsdbEventId,
      sport: externalMatch.sport,
      league: externalMatch.league,
      eventDescription: leg.eventDescription,
      eventDate: externalMatch.eventDate,
      homeTeam: externalMatch.homeTeam,
      awayTeam: externalMatch.awayTeam,
      homeTeamBadge: externalMatch.homeTeamBadge,
      awayTeamBadge: externalMatch.awayTeamBadge,
      leagueBadge: externalMatch.leagueBadge,
      market: leg.market,
      marketCategory: leg.marketCategory,
      marketSub: leg.marketSub ?? null,
      selection: leg.selection,
      odd: new Decimal(leg.odd),
      status: leg.status,
      settledAt: leg.settledAt ?? null,
    };
  }
}
