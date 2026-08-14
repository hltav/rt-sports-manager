// import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
// import { Cron } from '@nestjs/schedule';
// import { PrismaService } from './../../../libs/database';
// import { DateTime } from 'luxon';
// import { BankrollHourlySnapshotService } from '../snapshots/services/bankrollHourlySnapshot.service';
// import { CreateHourlySnapshotDTO } from '../snapshots/dto/hourlySnapshot.dto';
// import { BankrollHistoryDTO } from '../z.dto/history/bankrollHistory.dto';
// import { QueueService } from './../../../libs/services/queue/queue.service';
// import {
//   PreviousHistoryData,
//   PreviousSnapshotRow,
// } from '../snapshots/types/bankrollHourly.types';

// @Injectable()
// export class BankrollHourlySnapshotJob {
//   private readonly logger = new Logger(BankrollHourlySnapshotJob.name);
//   private static readonly BATCH_SIZE = 500;
//   private static readonly TIME_ZONE = 'America/Sao_Paulo';
//   private static readonly LOOKBACK_HOURS = 2;

//   constructor(
//     private readonly prisma: PrismaService,
//     private readonly snapshotService: BankrollHourlySnapshotService,
//     @Inject(forwardRef(() => QueueService))
//     private readonly queueService: QueueService,
//   ) {}

//   @Cron('0 7 * * * *', {
//     name: 'hourly-bankroll-snapshot',
//     timeZone: BankrollHourlySnapshotJob.TIME_ZONE,
//   })
//   async handleHourlySnapshot(): Promise<void> {
//     const buckets = this.buildBuckets(BankrollHourlySnapshotJob.LOOKBACK_HOURS);
//     const { queued } = await this.queueService.enqueueHourlyBuckets(
//       buckets.map((b) => ({
//         bucketStart: b.bucketStart.toISOString(),
//         start: b.start.toISOString(),
//         end: b.end.toISOString(),
//       })),
//     );
//     this.logger.log(`📬 ${queued} hourly-snapshot jobs enqueued`);
//   }

//   async runHourlyLookbackNow(
//     lookbackHours = BankrollHourlySnapshotJob.LOOKBACK_HOURS,
//   ): Promise<{ processed: number }> {
//     const buckets = this.buildBuckets(lookbackHours);
//     this.logger.warn(`🧨 RUN NOW | buckets=${buckets.length}`);

//     for (const b of buckets) {
//       await this.processBucket(b.bucketStart, b.start, b.end);
//     }

//     return { processed: buckets.length };
//   }

//   async processBucket(
//     bucketStart: Date,
//     start: Date,
//     end: Date,
//   ): Promise<void> {
//     this.logger.log(
//       `🧱 Bucket: ${bucketStart.toISOString()} [${start.toISOString()} -> ${end.toISOString()})`,
//     );

//     try {
//       const existingIds = await this.getExistingBankrollIds(bucketStart);
//       let lastId = 0;
//       let totalCreated = 0;
//       let totalSkipped = 0;

//       while (true) {
//         const bankrolls = await this.prisma.bankroll.findMany({
//           where: { id: { gt: lastId } },
//           orderBy: { id: 'asc' },
//           take: BankrollHourlySnapshotJob.BATCH_SIZE,
//           select: { id: true },
//         });

//         if (bankrolls.length === 0) break;
//         lastId = bankrolls[bankrolls.length - 1].id;

//         const bankrollIds = bankrolls
//           .map((b) => b.id)
//           .filter((id) => !existingIds.has(id));
//         if (bankrollIds.length === 0) continue;

//         const [hourlyHistories, { previousHistoryMap, previousSnapshotMap }] =
//           await Promise.all([
//             this.prisma.bankrollHistory.findMany({
//               where: {
//                 bankrollId: { in: bankrollIds },
//                 date: { gte: start, lt: end },
//               },
//               orderBy: { date: 'asc' },
//             }),
//             this.snapshotService.fetchBucketContext(
//               bankrollIds,
//               bucketStart,
//               start,
//             ),
//           ]);

//         const historyMap = hourlyHistories.reduce<
//           Record<number, BankrollHistoryDTO[]>
//         >((acc, h) => {
//           (acc[h.bankrollId] ??= []).push(h);
//           return acc;
//         }, {});

//         const snapshots: CreateHourlySnapshotDTO[] = [];

//         for (const { id } of bankrolls) {
//           if (!bankrollIds.includes(id)) continue;

//           try {
//             const metrics = this.snapshotService.calculateMetrics(
//               historyMap[id] ?? [],
//               (previousHistoryMap.get(id) ??
//                 null) as PreviousHistoryData | null,
//             );

//             const prevSnapshot = (previousSnapshotMap.get(id) ??
//               null) as PreviousSnapshotRow | null;

//             if (
//               prevSnapshot &&
//               this.snapshotService.isEqualToPrevious(metrics, prevSnapshot)
//             ) {
//               totalSkipped++;
//               continue;
//             }

//             snapshots.push({
//               bankrollId: id,
//               bucketStart,
//               ...metrics,
//             } satisfies CreateHourlySnapshotDTO);
//           } catch (err) {
//             this.logger.error(`❌ Bankroll ${id}:`, err);
//           }
//         }

//         totalCreated +=
//           await this.snapshotService.createManySnapshots(snapshots);
//       }

//       this.logger.log(
//         `✅ ${bucketStart.toISOString()}: ${totalCreated} criados | ${totalSkipped} pulados`,
//       );
//     } catch (err) {
//       this.logger.error(`💥 Bucket ${bucketStart.toISOString()}:`, err);
//     }
//   }

//   // ─── Helpers privados ───────────────────────────────────────────────────────

//   private buildBuckets(
//     lookbackHours: number,
//   ): { bucketStart: Date; start: Date; end: Date }[] {
//     const endBase = DateTime.now()
//       .setZone(BankrollHourlySnapshotJob.TIME_ZONE)
//       .startOf('hour');

//     return Array.from({ length: lookbackHours }, (_, i) => {
//       const end = endBase.minus({ hours: i });
//       const start = end.minus({ hours: 1 });
//       return {
//         bucketStart: start.toJSDate(), // ← DateTime → Date nativo
//         start: start.toJSDate(),
//         end: end.toJSDate(),
//       };
//     });
//   }

//   private async getExistingBankrollIds(
//     bucketStart: Date,
//   ): Promise<Set<number>> {
//     const existing = await this.prisma.hourlySnapshot.findMany({
//       where: { bucketStart },
//       select: { bankrollId: true },
//     });
//     return new Set(existing.map((s) => s.bankrollId));
//   }
// }

import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from './../../../libs/database';
import { DateTime } from 'luxon';
import { BankrollHourlySnapshotService } from '../snapshots/services/bankrollHourlySnapshot.service';
import { CreateHourlySnapshotDTO } from '../snapshots/dto/hourlySnapshot.dto';
import { BankrollHistoryDTO } from '../z.dto/history/bankrollHistory.dto';
import { QueueService } from './../../../libs/services/queue/queue.service';
import { PreviousSnapshotRow } from '../snapshots/types/bankrollHourly.types';

@Injectable()
export class BankrollHourlySnapshotJob {
  private readonly logger = new Logger(BankrollHourlySnapshotJob.name);
  private static readonly BATCH_SIZE = 500;
  private static readonly TIME_ZONE = 'America/Sao_Paulo';
  private static readonly LOOKBACK_HOURS = 2;

  /**
   * Horas âncora: mesmo sem mudanças, um snapshot é gerado a cada 3h
   * para garantir visibilidade da evolução diária do usuário.
   * Intervalo mínimo entre snapshots âncora (em horas).
   */
  private static readonly ANCHOR_INTERVAL_HOURS = 3;

  constructor(
    private readonly prisma: PrismaService,
    private readonly snapshotService: BankrollHourlySnapshotService,
    @Inject(forwardRef(() => QueueService))
    private readonly queueService: QueueService,
  ) {}

  @Cron('0 7 * * * *', {
    name: 'hourly-bankroll-snapshot',
    timeZone: BankrollHourlySnapshotJob.TIME_ZONE,
  })
  async handleHourlySnapshot(): Promise<void> {
    const buckets = this.buildBuckets(BankrollHourlySnapshotJob.LOOKBACK_HOURS);
    const { queued } = await this.queueService.enqueueHourlyBuckets(
      buckets.map((b) => ({
        bucketStart: b.bucketStart.toISOString(),
        start: b.start.toISOString(),
        end: b.end.toISOString(),
      })),
    );
    this.logger.log(`📬 ${queued} hourly-snapshot jobs enqueued`);
  }

  async runHourlyLookbackNow(
    lookbackHours = BankrollHourlySnapshotJob.LOOKBACK_HOURS,
  ): Promise<{ processed: number }> {
    const buckets = this.buildBuckets(lookbackHours);
    this.logger.warn(`🧨 RUN NOW | buckets=${buckets.length}`);

    for (const b of buckets) {
      await this.processBucket(b.bucketStart, b.start, b.end);
    }

    return { processed: buckets.length };
  }

  async processBucket(
    bucketStart: Date,
    start: Date,
    end: Date,
  ): Promise<void> {
    this.logger.log(
      `🧱 Bucket: ${bucketStart.toISOString()} [${start.toISOString()} -> ${end.toISOString()})`,
    );

    try {
      const existingIds = await this.getExistingBankrollIds(bucketStart);
      let lastId = 0;
      let totalCreated = 0;
      let totalSkipped = 0;
      let totalAnchored = 0;

      while (true) {
        const bankrolls = await this.prisma.bankroll.findMany({
          where: { id: { gt: lastId } },
          orderBy: { id: 'asc' },
          take: BankrollHourlySnapshotJob.BATCH_SIZE,
          select: { id: true },
        });

        if (bankrolls.length === 0) break;
        lastId = bankrolls[bankrolls.length - 1].id;

        const bankrollIds = bankrolls
          .map((b) => b.id)
          .filter((id) => !existingIds.has(id));
        if (bankrollIds.length === 0) continue;

        const [hourlyHistories, { previousHistoryMap, previousSnapshotMap }] =
          await Promise.all([
            this.prisma.bankrollHistory.findMany({
              where: {
                bankrollId: { in: bankrollIds },
                date: { gte: start, lt: end },
              },
              orderBy: { date: 'asc' },
            }),
            this.snapshotService.fetchBucketContext(
              bankrollIds,
              bucketStart,
              start,
            ),
          ]);

        const historyMap = hourlyHistories.reduce<
          Record<number, BankrollHistoryDTO[]>
        >((acc, h) => {
          (acc[h.bankrollId] ??= []).push(h);
          return acc;
        }, {});

        const snapshots: CreateHourlySnapshotDTO[] = [];

        for (const { id } of bankrolls) {
          if (!bankrollIds.includes(id)) continue;

          try {
            const metrics = this.snapshotService.calculateMetrics(
              historyMap[id] ?? [],
              previousHistoryMap.get(id) ?? null,
            );

            const prevSnapshot = previousSnapshotMap.get(id) ?? null;

            if (
              prevSnapshot &&
              this.snapshotService.isEqualToPrevious(metrics, prevSnapshot)
            ) {
              // ── Sem mudanças: só gera se for um ponto âncora de 3h ──────────
              if (!this.shouldGenerateAnchor(bucketStart, prevSnapshot)) {
                totalSkipped++;
                continue;
              }
              totalAnchored++;
              // Deixa passar e empurra o snapshot âncora
            }

            snapshots.push({
              bankrollId: id,
              bucketStart,
              ...metrics,
            } satisfies CreateHourlySnapshotDTO);
          } catch (err) {
            this.logger.error(`❌ Bankroll ${id}:`, err);
          }
        }

        totalCreated +=
          await this.snapshotService.createManySnapshots(snapshots);
      }

      this.logger.log(
        `✅ ${bucketStart.toISOString()}: ${totalCreated} criados | ${totalSkipped} pulados | ${totalAnchored} âncoras`,
      );
    } catch (err) {
      this.logger.error(`💥 Bucket ${bucketStart.toISOString()}:`, err);
    }
  }

  // ─── Helpers privados ───────────────────────────────────────────────────────

  /**
   * Decide se um snapshot âncora deve ser gerado mesmo sem mudanças.
   *
   * Regra: o bucket atual deve estar a pelo menos ANCHOR_INTERVAL_HOURS
   * do último snapshot salvo para esse bankroll.
   *
   * Isso garante pontos em 0h, 3h, 6h, 9h, 12h, 15h, 18h e 21h
   * (ou a qualquer múltiplo de 3h após o último snapshot com mudança).
   */
  private shouldGenerateAnchor(
    bucketStart: Date,
    prevSnapshot: PreviousSnapshotRow,
  ): boolean {
    if (!prevSnapshot.bucketStart) {
      // Sem data anterior conhecida → gera por segurança
      return true;
    }

    const prevDt = DateTime.fromJSDate(
      prevSnapshot.bucketStart instanceof Date
        ? prevSnapshot.bucketStart
        : new Date(prevSnapshot.bucketStart),
    ).setZone(BankrollHourlySnapshotJob.TIME_ZONE);

    const currDt = DateTime.fromJSDate(bucketStart).setZone(
      BankrollHourlySnapshotJob.TIME_ZONE,
    );

    const diffHours = currDt.diff(prevDt, 'hours').hours;

    return diffHours >= BankrollHourlySnapshotJob.ANCHOR_INTERVAL_HOURS;
  }

  private buildBuckets(
    lookbackHours: number,
  ): { bucketStart: Date; start: Date; end: Date }[] {
    const endBase = DateTime.now()
      .setZone(BankrollHourlySnapshotJob.TIME_ZONE)
      .startOf('hour');

    return Array.from({ length: lookbackHours }, (_, i) => {
      const end = endBase.minus({ hours: i });
      const start = end.minus({ hours: 1 });
      return {
        bucketStart: start.toJSDate(),
        start: start.toJSDate(),
        end: end.toJSDate(),
      };
    });
  }

  private async getExistingBankrollIds(
    bucketStart: Date,
  ): Promise<Set<number>> {
    const existing = await this.prisma.hourlySnapshot.findMany({
      where: { bucketStart },
      select: { bankrollId: true },
    });
    return new Set(existing.map((s) => s.bankrollId));
  }
}
