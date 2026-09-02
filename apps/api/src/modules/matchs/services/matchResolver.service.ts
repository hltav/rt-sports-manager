import { Injectable } from '@nestjs/common';
import { CreateBetDTO } from '../../../libs';
import { PrismaService } from '../../../libs/database';

@Injectable()
export class MatchResolverService {
  constructor(private readonly prisma: PrismaService) {}

  async resolveOrCreateFromBet(data: CreateBetDTO) {
    const leg = data.legs[0];
    if (!leg?.apiSportsEventId) return null;

    const existing = await this.prisma.externalMatch.findUnique({
      where: { apiSportsEventId: leg.apiSportsEventId },
    });

    if (existing) return existing;

    // ⚠️ Criação mínima (SEM placar)
    return this.prisma.externalMatch.create({
      data: {
        apiSportsEventId: leg.apiSportsEventId,
        tsdbEventId: leg.tsdbEventId ?? leg.apiSportsEventId,
        apiSource: 'api-sports',
        sport: leg.sport,
        league: leg.league,
        homeTeam: leg.homeTeam!,
        awayTeam: leg.awayTeam!,
        eventDate: leg.eventDate ?? new Date(),
        status: 'SCHEDULED',
      },
    });
  }
}
