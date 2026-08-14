import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { Result, MatchStatus } from '@prisma/client';
import { analyzeVencedorAntecipado } from './../../../../../shared/results/analysis';
import { EventLiveScoreDTO } from './../../../../../shared/thesportsdb-api/schemas/live/eventLiveScore.schema';
import { BetWithExternalMatchDetails } from '../types/betWithExternal.types';
import { PrismaService } from './../../../../../libs/database';
import { BetSettlementService } from '../../betSettlement.service';
import { EventDataResolverService } from '../../eventDataResolver.service';
import { EarlyWinnerEventsAnalyzerService } from './earlyWinnerEventsAnalyzer.service';
import { ValidateEventService } from '../settlement/validateEvent.service';
import { QueueService } from './../../../../../libs/services/queue/queue.service';

@Injectable()
export class EarlyWinnerUpdateService {
  private readonly logger = new Logger(EarlyWinnerUpdateService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dataResolver: EventDataResolverService,
    private readonly settlementService: BetSettlementService,
    private readonly eventsAnalyzer: EarlyWinnerEventsAnalyzerService,
    private readonly validateEventService: ValidateEventService,
    @Inject(forwardRef(() => QueueService))
    private readonly queueService: QueueService,
  ) {}

  // ─── CHAMADO PELO CRON — apenas enfileira ────────────────────────────────────

  async updateEarlyWinnerBets(): Promise<number> {
    this.logger.debug(
      '⚡ Queueing early-winner bets (market="Resultado Antecipado")',
    );

    const bets = await this.prisma.bets.findMany({
      where: {
        result: Result.pending,
        market: { contains: 'Resultado Antecipado', mode: 'insensitive' },
        externalMatch: {
          is: {
            status: {
              notIn: [MatchStatus.SCHEDULED, MatchStatus.NOT_STARTED],
            },
          },
        },
      },
      select: {
        id: true,
        externalMatch: {
          select: {
            id: true,
            tsdbEventId: true,
            status: true,
          },
        },
      },
    });

    if (!bets.length) return 0;

    // ─── Separação inicial (igual antes, mas só com IDs) ─────────────────────
    const betsByMatchId = new Map<number, number[]>();

    for (const bet of bets) {
      const matchId = bet.externalMatch?.id;
      if (!matchId) continue;

      if (!betsByMatchId.has(matchId)) {
        betsByMatchId.set(matchId, []);
      }

      betsByMatchId.get(matchId)!.push(bet.id);
    }

    if (betsByMatchId.size === 0) return 0;

    const { queued } =
      await this.queueService.enqueueEarlyWinnerBatch(betsByMatchId);

    this.logger.log(`📬 ${queued} early-winner jobs enqueued`);

    return queued;
  }

  // ─── CHAMADO PELO WORKER — processa um grupo por vez ────────────────────────

  async processEarlyWinnerGroupByIds(
    matchId: number,
    betIds: number[],
  ): Promise<number> {
    const bets = await this.prisma.bets.findMany({
      where: { id: { in: betIds } },
      include: {
        externalMatch: {
          include: { externalMatchDetails: true },
        },
      },
    });

    if (!bets.length) return 0;

    return this.processGroup(matchId, bets as BetWithExternalMatchDetails[]);
  }

  // ─── LÓGICA DE PROCESSAMENTO (loop original movido para ca — sem mudanca na logica) ──

  private async processGroup(
    matchId: number,
    eventBets: BetWithExternalMatchDetails[],
  ): Promise<number> {
    const betRef = eventBets[0];
    const externalMatch = betRef.externalMatch;
    const details = externalMatch.externalMatchDetails;

    if (!details) {
      this.logger.warn(
        `No externalMatchDetails for externalMatch ${externalMatch.id}`,
      );
      return 0;
    }

    const homeTeamId = details.homeTeamId;
    const awayTeamId = details.awayTeamId;
    const isFinished = externalMatch.status === MatchStatus.FINISHED;
    let processed = 0;

    // ✅ FINISHED → processa pelo DB (não precisa TSDB)
    if (isFinished) {
      const homeScoreFT = externalMatch.homeScoreFT ?? 0;
      const awayScoreFT = externalMatch.awayScoreFT ?? 0;

      this.logger.debug(
        `🏁 Event ${matchId} FINISHED in DB, analyzing for early winner`,
      );

      for (const bet of eventBets) {
        const shouldAnalyze = this.eventsAnalyzer.shouldAnalyzeEvents(
          bet.selection,
          homeScoreFT,
          awayScoreFT,
        );

        this.logger.debug(
          `Bet ${bet.id} (${bet.selection}): ${shouldAnalyze.reason}`,
        );

        if (!shouldAnalyze.shouldAnalyze && shouldAnalyze.immediateResult) {
          const eventData: EventLiveScoreDTO = {
            ...bet,
            intHomeScore: homeScoreFT.toString(),
            intAwayScore: awayScoreFT.toString(),
            strStatus: externalMatch.status,
            homeScoreHT: externalMatch.homeScoreHT ?? 0,
            awayScoreHT: externalMatch.awayScoreHT ?? 0,
            homeScoreFT,
            awayScoreFT,
            optionMarket: bet.selection,
          } as EventLiveScoreDTO;

          const settlementAnalysis = {
            shouldUpdate: true,
            result: shouldAnalyze.immediateResult as Result,
            reason: shouldAnalyze.reason,
          };

          await this.settlementService.settleBet(
            bet,
            eventData,
            settlementAnalysis,
          );
          processed++;
          continue;
        }

        const events = this.eventsAnalyzer.extractEventsFromDetails(
          details.events,
        );

        if (events.length === 0) {
          this.logger.warn(
            `No events found for match ${externalMatch.id}, bet ${bet.id}`,
          );
          continue;
        }

        const analysis = this.eventsAnalyzer.analyzeEarlyWinner(
          events,
          homeTeamId,
          awayTeamId,
        );

        const betCheck = this.eventsAnalyzer.checkBetEarlyWinner(
          bet.selection,
          analysis,
        );

        this.logger.debug(
          `Bet ${bet.id} events analysis: ${betCheck.isWinner ? '✅ WIN' : '❌ LOSE'} - ${betCheck.reason}`,
        );

        const eventData: EventLiveScoreDTO = {
          ...bet,
          intHomeScore: homeScoreFT.toString(),
          intAwayScore: awayScoreFT.toString(),
          strStatus: externalMatch.status,
          homeScoreHT: externalMatch.homeScoreHT ?? 0,
          awayScoreHT: externalMatch.awayScoreHT ?? 0,
          homeScoreFT,
          awayScoreFT,
          optionMarket: bet.selection,
        } as EventLiveScoreDTO;

        const settlementAnalysis = {
          shouldUpdate: true,
          result: betCheck.isWinner ? Result.win : Result.lose,
          reason: betCheck.reason,
        };

        await this.settlementService.settleBet(
          bet,
          eventData,
          settlementAnalysis,
        );
        processed++;
      }

      return processed;
    }

    // ─── NÃO finished → precisa TSDB pra buscar dados live ─────────────────
    const tsdbEventId = externalMatch.tsdbEventId;
    if (!tsdbEventId) {
      this.logger.debug(
        `⏳ Skipping early-winner bets for ${matchId}: no TSDB ID and match not FINISHED`,
      );
      return 0;
    }

    const resolved = await this.dataResolver.resolveEventData(
      betRef.sport,
      tsdbEventId,
    );

    if (!resolved) {
      this.logger.debug(`No data found for event ${tsdbEventId}`);
      return 0;
    }

    const { event: liveEvent, canonicalStatus } = resolved;

    const isOngoing =
      canonicalStatus === MatchStatus.LIVE ||
      canonicalStatus === MatchStatus.FIRST_HALF ||
      canonicalStatus === MatchStatus.HALF_TIME ||
      canonicalStatus === MatchStatus.SECOND_HALF;

    const isNotStarted =
      canonicalStatus === MatchStatus.NOT_STARTED ||
      canonicalStatus === MatchStatus.SCHEDULED;

    if (!isOngoing && !isNotStarted) {
      this.logger.debug(
        `Event ${tsdbEventId} is ${canonicalStatus}, skipping early-winner check`,
      );
      return 0;
    }

    const homeTeam = liveEvent.strHomeTeam;
    const awayTeam = liveEvent.strAwayTeam;
    const homeScore = Number(liveEvent.intHomeScore ?? 0);
    const awayScore = Number(liveEvent.intAwayScore ?? 0);

    this.logger.debug(
      `📊 Event ${tsdbEventId} status: ${canonicalStatus} | ${homeTeam} ${homeScore}-${awayScore} ${awayTeam}`,
    );

    const results = await Promise.allSettled(
      eventBets.map(async (bet) => {
        const eventData: EventLiveScoreDTO = {
          ...bet,
          intHomeScore: homeScore.toString(),
          intAwayScore: awayScore.toString(),
          strStatus: canonicalStatus,
          homeScoreHT: 0,
          awayScoreHT: 0,
          homeScoreFT: homeScore,
          awayScoreFT: awayScore,
          optionMarket: bet.selection,
        } as EventLiveScoreDTO;

        const validation =
          this.validateEventService.validateEventData(eventData);

        if (!validation.isValid) {
          this.logger.debug(
            `Bet ${bet.id} validation failed: ${validation.reason}`,
          );
          return 0;
        }

        const analysis = analyzeVencedorAntecipado(
          bet.selection,
          homeScore,
          awayScore,
          canonicalStatus,
        );

        this.logger.debug(
          `Analyzing bet ${bet.id}: market="${bet.market}", selection="${bet.selection}", ` +
            `${homeTeam} ${homeScore}-${awayScore} ${awayTeam}, shouldUpdate=${analysis.shouldUpdate}`,
        );

        if (!analysis.shouldUpdate) return 0;

        const settled = await this.settlementService.settleBet(
          bet,
          eventData,
          analysis,
        );

        return settled ? 1 : 0;
      }),
    );

    processed += results.reduce((sum, r) => {
      if (r.status === 'fulfilled') return sum + r.value;
      this.logger.warn(
        `Early-winner bet processing failed: ${String(r.reason)}`,
      );
      return sum;
    }, 0);

    return processed;
  }
}
