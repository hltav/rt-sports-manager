import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { MatchStatus, Result } from 'src/generated/prisma/client';
import { analyzeVencedorAntecipado } from './../../../../../shared/results/analysis';
import { EventLiveScoreDTO } from './../../../../../shared/thesportsdb-api/schemas/live/eventLiveScore.schema';
import { BetWithExternalMatchDetails } from '../types/betWithExternal.types';
import { PrismaService } from './../../../../../libs/database';
import { BetSettlementService } from '../../betSettlement.service';
import { EventDataResolverService } from '../../eventDataResolver.service';
import { QueueService } from './../../../../../libs/services/queue/queue.service';

@Injectable()
export class EarlyWinnerUpdateService {
  private readonly logger = new Logger(EarlyWinnerUpdateService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dataResolver: EventDataResolverService,
    private readonly settlementService: BetSettlementService,
    @Inject(forwardRef(() => QueueService))
    private readonly queueService: QueueService,
  ) {}

  async updateEarlyWinnerBets(): Promise<number> {
    const bets = await this.prisma.bets.findMany({
      where: {
        status: 'OPEN',
        betType: 'SINGLE',
        legs: {
          some: {
            market: { contains: 'Resultado Antecipado', mode: 'insensitive' },
            externalMatch: {
              is: {
                status: {
                  notIn: [MatchStatus.SCHEDULED, MatchStatus.NOT_STARTED],
                },
              },
            },
          },
        },
      },
      select: {
        id: true,
        legs: {
          take: 1,
          select: {
            externalMatch: {
              select: { id: true },
            },
          },
        },
      },
    });

    const betsByMatchId = new Map<number, number[]>();
    for (const bet of bets) {
      const matchId = bet.legs[0]?.externalMatch?.id;
      if (!matchId) continue;

      if (!betsByMatchId.has(matchId)) betsByMatchId.set(matchId, []);
      betsByMatchId.get(matchId)!.push(bet.id);
    }

    if (betsByMatchId.size === 0) return 0;

    const { queued } =
      await this.queueService.enqueueEarlyWinnerBatch(betsByMatchId);

    this.logger.log(`📬 ${queued} early-winner jobs enqueued`);
    return queued;
  }

  async processEarlyWinnerGroupByIds(
    _matchId: number,
    betIds: number[],
  ): Promise<number> {
    const bets = await this.prisma.bets.findMany({
      where: { id: { in: betIds }, betType: 'SINGLE', status: 'OPEN' },
      include: {
        legs: {
          include: {
            externalMatch: {
              include: { externalMatchDetails: true },
            },
          },
        },
      },
    });

    if (!bets.length) return 0;
    return this.processGroup(bets as BetWithExternalMatchDetails[]);
  }

  private async processGroup(
    eventBets: BetWithExternalMatchDetails[],
  ): Promise<number> {
    let processed = 0;

    for (const bet of eventBets) {
      const leg = bet.legs[0];
      const externalMatch = leg?.externalMatch;
      if (!leg || !externalMatch) continue;

      const tsdbEventId = externalMatch.tsdbEventId;
      const resolved = tsdbEventId
        ? await this.dataResolver.resolveEventData(leg.sport, tsdbEventId)
        : null;

      const canonicalStatus = resolved?.canonicalStatus ?? externalMatch.status;
      const homeScore = Number(
        resolved?.event.intHomeScore ?? externalMatch.homeScoreFT ?? 0,
      );
      const awayScore = Number(
        resolved?.event.intAwayScore ?? externalMatch.awayScoreFT ?? 0,
      );

      const analysis = analyzeVencedorAntecipado(
        leg.selection,
        homeScore,
        awayScore,
        canonicalStatus,
      );

      if (!analysis.shouldUpdate || analysis.result === Result.pending) {
        continue;
      }

      const eventData: EventLiveScoreDTO = {
        ...leg,
        intHomeScore: homeScore.toString(),
        intAwayScore: awayScore.toString(),
        strStatus: canonicalStatus,
        homeScoreHT: externalMatch.homeScoreHT ?? 0,
        awayScoreHT: externalMatch.awayScoreHT ?? 0,
        homeScoreFT: homeScore,
        awayScoreFT: awayScore,
        optionMarket: leg.selection,
      } as unknown as EventLiveScoreDTO;

      const settled = await this.settlementService.settleBet(
        bet,
        eventData,
        analysis,
      );

      if (settled) processed++;
    }

    return processed;
  }
}
