import { Injectable, Logger } from '@nestjs/common';
import { BetStatus, MatchStatus } from 'src/generated/prisma/client';
import { EventMarketAnalysis } from './../../../../../shared/results/analysis';
import { BetWithExternalMatch } from '../types/betWithExternal.types';

@Injectable()
export class CanFinalizeBetService {
  private readonly logger = new Logger(CanFinalizeBetService.name);

  constructor() {}

  public canFinalizeBet(
    bet: BetWithExternalMatch,
    eventStatus: MatchStatus,
    analysis: EventMarketAnalysis,
  ): boolean {
    if (!analysis.shouldUpdate || bet.status !== BetStatus.OPEN) {
      return false;
    }

    const leg = bet.legs[0];
    if (!leg) return false;

    const isFirstHalfMarket =
      leg.market.includes('1º Tempo') || leg.market.includes('HT');
    // 1. Se a partida terminou, TUDO pode ser finalizado
    if (eventStatus === MatchStatus.FINISHED) {
      return true;
    }
    // 2. Se está no intervalo, mercados de 1º tempo podem ser finalizados
    if (isFirstHalfMarket && eventStatus === MatchStatus.HALF_TIME) {
      return true;
    }
    // 3. Finalização antecipada (ex: Mais de 1.5 gols e já saiu 2 gols no 1º tempo)
    if (analysis.isFinalizableEarly) {
      return true;
    }

    return false;
  }
}
