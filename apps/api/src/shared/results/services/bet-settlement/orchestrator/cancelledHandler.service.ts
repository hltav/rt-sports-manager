import { Injectable, Logger } from '@nestjs/common';
import { BetWithExternalMatch } from '../types/betWithExternal.types';
import { PrismaService } from '../../../../../libs/database';
import { BetResult, MatchStatus } from 'src/generated/prisma/client';
import { EventsService } from 'src/modules/events/events.service';

@Injectable()
export class CancelledHandlerService {
  private readonly logger = new Logger(CancelledHandlerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  async handleCancelledOrPostponed(
    bet: BetWithExternalMatch,
    eventStatus: MatchStatus,
    tsdbEventId: string,
  ): Promise<void> {
    await this.eventsService.updateBet({
      id: bet.id,
      userId: bet.userId,
      result: BetResult.VOID,
      actualReturn: bet.stake,
      settledAt: new Date(),
    });

    // Atualiza o status no banco se existir externalMatchId
    const primaryLeg = bet.legs[0];
    if (primaryLeg?.externalMatchId) {
      await this.prisma.externalMatch.update({
        where: { id: primaryLeg.externalMatchId },
        data: {
          status:
            eventStatus === MatchStatus.POSTPONED
              ? MatchStatus.POSTPONED
              : MatchStatus.CANCELLED,
        },
      });

      this.logger.debug(
        `✅ Updated externalMatch ${primaryLeg.externalMatchId} (TSDB: ${tsdbEventId}) → ${eventStatus}`,
      );
    }
  }
}
