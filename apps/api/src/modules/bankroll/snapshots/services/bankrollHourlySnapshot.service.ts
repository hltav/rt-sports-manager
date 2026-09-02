// import { Injectable } from '@nestjs/common';
// import { PrismaService, Decimal } from './../../../../libs/database';
// import {
//   CreateHourlySnapshotDTO,
//   GetHourlySnapshotDTO,
// } from '../dto/hourlySnapshot.dto';
// import { Prisma } from 'src/generated/prisma/client';
// import {
//   DecimalLike,
//   PreviousHistoryData,
//   PreviousSnapshotRow,
// } from '../types/bankrollHourly.types';
// import { BankrollHistoryDTO } from '../../z.dto/history/bankrollHistory.dto';

// @Injectable()
// export class BankrollHourlySnapshotService {
//   constructor(private readonly prisma: PrismaService) {}

//   async createManySnapshots(
//     inputs: CreateHourlySnapshotDTO[],
//   ): Promise<number> {
//     if (inputs.length === 0) return 0;

//     const bankrollIds = [...new Set(inputs.map((i) => i.bankrollId))];

//     // Busca o último snapshot com cumulativeUnits não-nulo para cada bankroll
//     const latestSnapshots = await this.prisma.hourlySnapshot.findMany({
//       where: {
//         bankrollId: { in: bankrollIds },
//         cumulativeUnits: { not: null }, // ← ignora os nulos
//       },
//       orderBy: { bucketStart: 'desc' },
//       distinct: ['bankrollId'],
//       select: { bankrollId: true, cumulativeUnits: true },
//     });

//     const cumulativeMap = new Map(
//       latestSnapshots.map((s) => [
//         s.bankrollId,
//         new Decimal(s.cumulativeUnits!.toString()),
//       ]),
//     );

//     // Para bankrolls sem nenhum cumulativeUnits salvo, soma todo o histórico existente
//     const bankrollsWithoutCumulative = bankrollIds.filter(
//       (id) => !cumulativeMap.has(id),
//     );

//     if (bankrollsWithoutCumulative.length > 0) {
//       // Busca o menor bucketStart de cada bankroll nos inputs atuais
//       const minBucketByBankroll = new Map<number, Date>();
//       for (const input of inputs) {
//         if (!bankrollsWithoutCumulative.includes(input.bankrollId)) continue;
//         const current = minBucketByBankroll.get(input.bankrollId);
//         if (!current || input.bucketStart < current) {
//           minBucketByBankroll.set(input.bankrollId, input.bucketStart);
//         }
//       }

//       // Busca a soma histórica de cada bankroll individualmente (antes do seu próprio bucket)
//       const historicalSums = await Promise.all(
//         Array.from(minBucketByBankroll.entries()).map(
//           ([bankrollId, minBucket]) =>
//             this.prisma.hourlySnapshot
//               .aggregate({
//                 where: {
//                   bankrollId,
//                   bucketStart: { lt: minBucket },
//                 },
//                 _sum: { unitsChange: true },
//               })
//               .then((result) => ({
//                 bankrollId,
//                 sum: new Decimal(result._sum.unitsChange?.toString() ?? '0'),
//               })),
//         ),
//       );

//       for (const { bankrollId, sum } of historicalSums) {
//         cumulativeMap.set(bankrollId, sum);
//       }
//     }

//     // Ordena por bucketStart para acumular corretamente dentro do batch
//     const sorted = [...inputs].sort(
//       (a, b) => a.bucketStart.getTime() - b.bucketStart.getTime(),
//     );

//     const data = sorted.map((input) => {
//       const prev = cumulativeMap.get(input.bankrollId) ?? new Decimal(0);
//       const cumulative = prev.plus(new Decimal(input.unitsChange.toString()));
//       cumulativeMap.set(input.bankrollId, cumulative);

//       return {
//         ...input,
//         balance: new Decimal(input.balance.toString()),
//         unidValue: new Decimal(input.unidValue.toString()),
//         hourlyProfit: new Decimal(input.hourlyProfit.toString()),
//         hourlyROI: new Decimal(input.hourlyROI.toString()),
//         unitsChange: new Decimal(input.unitsChange.toString()),
//         peakBalance: new Decimal(input.peakBalance.toString()),
//         maxDrawdown: new Decimal(input.maxDrawdown.toString()),
//         hourlyDrawdown: new Decimal(input.hourlyDrawdown.toString()),
//         drawdownPercent: new Decimal(input.drawdownPercent.toString()),
//         winRate: new Decimal(input.winRate.toString()),
//         cumulativeUnits: cumulative,
//       };
//     });

//     await this.prisma.hourlySnapshot.createMany({ data, skipDuplicates: true });
//     return data.length;
//   }

//   async findAll(bankrollId: number): Promise<GetHourlySnapshotDTO[]> {
//     const snapshots = await this.prisma.hourlySnapshot.findMany({
//       where: { bankrollId },
//       orderBy: { bucketStart: 'asc' },
//     });

//     return snapshots.map(({ cumulativeUnits, ...rest }) => ({
//       ...rest,
//       cumulativeUnits: cumulativeUnits ?? undefined,
//     }));
//   }

//   async upsertSnapshot(input: CreateHourlySnapshotDTO): Promise<void> {
//     const { bankrollId, bucketStart, unitsChange } = input;

//     const previous = await this.prisma.hourlySnapshot.findFirst({
//       where: {
//         bankrollId,
//         bucketStart: { lt: bucketStart },
//       },
//       orderBy: { bucketStart: 'desc' },
//       select: { cumulativeUnits: true, bucketStart: true },
//     });

//     const prevCumulative = previous?.cumulativeUnits
//       ? new Decimal(previous.cumulativeUnits.toString())
//       : new Decimal(0);

//     const cumulativeUnits = prevCumulative.plus(unitsChange);

//     await this.prisma.hourlySnapshot.upsert({
//       where: {
//         bankrollId_bucketStart: { bankrollId, bucketStart },
//       },
//       create: {
//         ...input,
//         cumulativeUnits,
//       },
//       update: {
//         ...input,
//         cumulativeUnits,
//       },
//     });

//     await this.recalculateCumulativeUnitsFrom(bankrollId, bucketStart);
//   }

//   async fetchBucketContext(
//     bankrollIds: number[],
//     bucketStart: Date,
//     start: Date,
//   ): Promise<{
//     previousHistoryMap: Map<number, PreviousHistoryData>;
//     previousSnapshotMap: Map<number, PreviousSnapshotRow>;
//   }> {
//     const [previousHistories, previousSnapshots] = await Promise.all([
//       this.prisma.$queryRaw<
//         Array<PreviousHistoryData & { bankrollId: number }>
//       >`
//       SELECT DISTINCT ON ("bankrollId")
//         "bankrollId", "balanceAfter", "unidValueAfter"
//       FROM "bankroll_histories"
//       WHERE "bankrollId" IN (${Prisma.join(bankrollIds)})
//         AND "date" < ${start}
//       ORDER BY "bankrollId", "date" DESC, "id" DESC
//     `,
//       this.prisma.$queryRaw<
//         Array<PreviousSnapshotRow & { bankrollId: number }>
//       >`
//   SELECT DISTINCT ON ("bankrollId")
//     "bankrollId", "balance", "unidValue", "hourlyProfit", "hourlyROI",
//     "unitsChange", "peakBalance", "maxDrawdown", "hourlyDrawdown",
//     "drawdownPercent", "betsPlaced", "betsWon", "betsLost", "winRate",
//     "cumulativeUnits"   -- ← adicionar aqui
//   FROM "snapshots_hourly"
//   WHERE "bankrollId" IN (${Prisma.join(bankrollIds)})
//     AND "bucketStart" < ${bucketStart}
//   ORDER BY "bankrollId", "bucketStart" DESC
// `,
//     ]);

//     return {
//       previousHistoryMap: new Map(
//         previousHistories.map((p) => [p.bankrollId, p]),
//       ),
//       previousSnapshotMap: new Map(
//         previousSnapshots.map((p) => [p.bankrollId, p]),
//       ),
//     };
//   }

//   async recalculateCumulativeUnitsFrom(
//     bankrollId: number,
//     fromBucket: Date,
//   ): Promise<void> {
//     const anchor = await this.prisma.hourlySnapshot.findUnique({
//       where: {
//         bankrollId_bucketStart: { bankrollId, bucketStart: fromBucket },
//       },
//       select: { cumulativeUnits: true },
//     });

//     if (!anchor) return;

//     const subsequent = await this.prisma.hourlySnapshot.findMany({
//       where: {
//         bankrollId,
//         bucketStart: { gt: fromBucket },
//       },
//       orderBy: { bucketStart: 'asc' },
//       select: { id: true, unitsChange: true, bucketStart: true },
//     });

//     if (subsequent.length === 0) return;

//     let running = new Decimal(anchor.cumulativeUnits?.toString() ?? '0');

//     const updates = subsequent.map((snap) => {
//       running = running.plus(snap.unitsChange.toString());
//       return {
//         id: snap.id,
//         cumulativeUnits: running,
//       };
//     });

//     await this.prisma.$transaction(
//       updates.map(({ id, cumulativeUnits }) =>
//         this.prisma.hourlySnapshot.update({
//           where: { id },
//           data: { cumulativeUnits },
//         }),
//       ),
//     );
//   }

//   async recalculateAll(bankrollId: number): Promise<void> {
//     const snapshots = await this.prisma.hourlySnapshot.findMany({
//       where: { bankrollId },
//       orderBy: { bucketStart: 'asc' },
//       select: { id: true, unitsChange: true },
//     });

//     let running = new Decimal(0);

//     const updates = snapshots.map((snap) => {
//       running = running.plus(snap.unitsChange.toString());
//       return {
//         id: snap.id,
//         cumulativeUnits: running,
//       };
//     });

//     await this.prisma.$transaction(
//       updates.map(({ id, cumulativeUnits }) =>
//         this.prisma.hourlySnapshot.update({
//           where: { id },
//           data: { cumulativeUnits },
//         }),
//       ),
//     );
//   }

//   async getCurrentCumulativeUnits(bankrollId: number): Promise<Decimal> {
//     const latest = await this.prisma.hourlySnapshot.findFirst({
//       where: { bankrollId },
//       orderBy: { bucketStart: 'desc' },
//       select: { cumulativeUnits: true },
//     });

//     return latest?.cumulativeUnits
//       ? new Decimal(latest.cumulativeUnits.toString())
//       : new Decimal(0);
//   }

//   public calculateMetrics(
//     hourlyHistories: BankrollHistoryDTO[],
//     previousHistory: PreviousHistoryData,
//   ) {
//     const ZERO = new Decimal(0);

//     const balanceStart = previousHistory?.balanceAfter ?? ZERO;
//     const balanceEnd = hourlyHistories.at(-1)?.balanceAfter ?? balanceStart;

//     const unidValueStart = previousHistory?.unidValueAfter ?? ZERO;
//     const unidValueEnd =
//       hourlyHistories.at(-1)?.unidValueAfter ?? unidValueStart;

//     const BET_TYPES = [
//       'BET_PLACED',
//       'BET_WIN',
//       'BET_LOSS',
//       'BET_VOID',
//     ] as const;

//     const hourlyProfit = hourlyHistories
//       .filter((h) => BET_TYPES.includes(h.type as (typeof BET_TYPES)[number]))
//       .reduce((acc, h) => acc.plus(h.amount), ZERO);

//     const hourlyROI = balanceStart.isZero()
//       ? ZERO
//       : hourlyProfit.dividedBy(balanceStart).times(100);

//     const unitsChange =
//       unidValueStart.isZero() || unidValueEnd.isZero()
//         ? ZERO
//         : balanceEnd
//             .dividedBy(unidValueEnd)
//             .minus(balanceStart.dividedBy(unidValueStart));

//     let peakBalance = balanceStart;
//     let maxDrawdown = ZERO;

//     for (const h of hourlyHistories) {
//       if (h.balanceAfter.greaterThan(peakBalance)) {
//         peakBalance = h.balanceAfter;
//       }

//       const drawdown = peakBalance.minus(h.balanceAfter);
//       if (drawdown.greaterThan(maxDrawdown)) {
//         maxDrawdown = drawdown;
//       }
//     }

//     const hourlyDrawdown = peakBalance.minus(balanceEnd);

//     const drawdownPercent = peakBalance.isZero()
//       ? ZERO
//       : hourlyDrawdown.dividedBy(peakBalance).times(100);

//     const betsPlaced = hourlyHistories.filter(
//       (h) => h.type === 'BET_PLACED',
//     ).length;
//     const betsWon = hourlyHistories.filter((h) => h.type === 'BET_WIN').length;
//     const betsLost = hourlyHistories.filter(
//       (h) => h.type === 'BET_LOSS',
//     ).length;

//     const winRate =
//       betsPlaced > 0
//         ? new Decimal(betsWon).dividedBy(betsPlaced).times(100)
//         : ZERO;

//     return {
//       balance: balanceEnd,
//       unidValue: unidValueEnd,
//       hourlyProfit,
//       hourlyROI,
//       unitsChange,
//       peakBalance,
//       maxDrawdown,
//       hourlyDrawdown,
//       drawdownPercent,
//       betsPlaced,
//       betsWon,
//       betsLost,
//       winRate,
//     };
//   }

//   public isEqualToPrevious(
//     curr: Omit<CreateHourlySnapshotDTO, 'bankrollId' | 'bucketStart'>,
//     prev: NonNullable<PreviousSnapshotRow>,
//   ): boolean {
//     // Se o snapshot anterior ainda não tem cumulativeUnits calculado,
//     // nunca pular — precisa ser criado para registrar o cumulative
//     if (prev.cumulativeUnits === null || prev.cumulativeUnits === undefined) {
//       return false;
//     }

//     const toDecimal = (v: DecimalLike): Decimal =>
//       v instanceof Decimal ? v : new Decimal(v);

//     return (
//       toDecimal(curr.balance).equals(prev.balance) &&
//       toDecimal(curr.unidValue).equals(prev.unidValue) &&
//       toDecimal(curr.hourlyProfit).equals(prev.hourlyProfit) &&
//       toDecimal(curr.hourlyROI).equals(prev.hourlyROI) &&
//       toDecimal(curr.unitsChange).equals(prev.unitsChange) &&
//       toDecimal(curr.peakBalance).equals(prev.peakBalance) &&
//       toDecimal(curr.maxDrawdown).equals(prev.maxDrawdown) &&
//       toDecimal(curr.hourlyDrawdown).equals(prev.hourlyDrawdown) &&
//       toDecimal(curr.drawdownPercent).equals(prev.drawdownPercent) &&
//       curr.betsPlaced === prev.betsPlaced &&
//       curr.betsWon === prev.betsWon &&
//       curr.betsLost === prev.betsLost &&
//       toDecimal(curr.winRate).equals(prev.winRate)
//     );
//   }
// }

import { Injectable } from '@nestjs/common';
import { PrismaService, Decimal } from './../../../../libs/database';
import {
  CreateHourlySnapshotDTO,
  GetHourlySnapshotDTO,
} from '../dto/hourlySnapshot.dto';
import { Prisma } from 'src/generated/prisma/client';
import {
  DecimalLike,
  PreviousHistoryData,
  PreviousSnapshotRow,
} from '../types/bankrollHourly.types';
import { BankrollHistoryDTO } from '../../z.dto/history/bankrollHistory.dto';

@Injectable()
export class BankrollHourlySnapshotService {
  constructor(private readonly prisma: PrismaService) {}

  async createManySnapshots(
    inputs: CreateHourlySnapshotDTO[],
  ): Promise<number> {
    if (inputs.length === 0) return 0;

    const bankrollIds = [...new Set(inputs.map((i) => i.bankrollId))];

    // Busca o último snapshot com cumulativeUnits não-nulo para cada bankroll
    const latestSnapshots = await this.prisma.hourlySnapshot.findMany({
      where: {
        bankrollId: { in: bankrollIds },
        cumulativeUnits: { not: null }, // ← ignora os nulos
      },
      orderBy: { bucketStart: 'desc' },
      distinct: ['bankrollId'],
      select: { bankrollId: true, cumulativeUnits: true },
    });

    const cumulativeMap = new Map(
      latestSnapshots.map((s) => [
        s.bankrollId,
        new Decimal(s.cumulativeUnits!.toString()),
      ]),
    );

    // Para bankrolls sem nenhum cumulativeUnits salvo, soma todo o histórico existente
    const bankrollsWithoutCumulative = bankrollIds.filter(
      (id) => !cumulativeMap.has(id),
    );

    if (bankrollsWithoutCumulative.length > 0) {
      // Busca o menor bucketStart de cada bankroll nos inputs atuais
      const minBucketByBankroll = new Map<number, Date>();
      for (const input of inputs) {
        if (!bankrollsWithoutCumulative.includes(input.bankrollId)) continue;
        const current = minBucketByBankroll.get(input.bankrollId);
        if (!current || input.bucketStart < current) {
          minBucketByBankroll.set(input.bankrollId, input.bucketStart);
        }
      }

      // Busca a soma histórica de cada bankroll individualmente (antes do seu próprio bucket)
      const historicalSums = await Promise.all(
        Array.from(minBucketByBankroll.entries()).map(
          ([bankrollId, minBucket]) =>
            this.prisma.hourlySnapshot
              .aggregate({
                where: {
                  bankrollId,
                  bucketStart: { lt: minBucket },
                },
                _sum: { unitsChange: true },
              })
              .then((result) => ({
                bankrollId,
                sum: new Decimal(result._sum.unitsChange?.toString() ?? '0'),
              })),
        ),
      );

      for (const { bankrollId, sum } of historicalSums) {
        cumulativeMap.set(bankrollId, sum);
      }
    }

    // Ordena por bucketStart para acumular corretamente dentro do batch
    const sorted = [...inputs].sort(
      (a, b) => a.bucketStart.getTime() - b.bucketStart.getTime(),
    );

    const data = sorted.map((input) => {
      const prev = cumulativeMap.get(input.bankrollId) ?? new Decimal(0);
      const cumulative = prev.plus(new Decimal(input.unitsChange.toString()));
      cumulativeMap.set(input.bankrollId, cumulative);

      return {
        ...input,
        balance: new Decimal(input.balance.toString()),
        unidValue: new Decimal(input.unidValue.toString()),
        hourlyProfit: new Decimal(input.hourlyProfit.toString()),
        hourlyROI: new Decimal(input.hourlyROI.toString()),
        unitsChange: new Decimal(input.unitsChange.toString()),
        peakBalance: new Decimal(input.peakBalance.toString()),
        maxDrawdown: new Decimal(input.maxDrawdown.toString()),
        hourlyDrawdown: new Decimal(input.hourlyDrawdown.toString()),
        drawdownPercent: new Decimal(input.drawdownPercent.toString()),
        winRate: new Decimal(input.winRate.toString()),
        cumulativeUnits: cumulative,
      };
    });

    await this.prisma.hourlySnapshot.createMany({ data, skipDuplicates: true });
    return data.length;
  }

  async findAll(bankrollId: number): Promise<GetHourlySnapshotDTO[]> {
    const snapshots = await this.prisma.hourlySnapshot.findMany({
      where: { bankrollId },
      orderBy: { bucketStart: 'asc' },
    });

    return snapshots.map(({ cumulativeUnits, ...rest }) => ({
      ...rest,
      cumulativeUnits: cumulativeUnits ?? undefined,
    }));
  }

  async upsertSnapshot(input: CreateHourlySnapshotDTO): Promise<void> {
    const { bankrollId, bucketStart, unitsChange } = input;

    const previous = await this.prisma.hourlySnapshot.findFirst({
      where: {
        bankrollId,
        bucketStart: { lt: bucketStart },
      },
      orderBy: { bucketStart: 'desc' },
      select: { cumulativeUnits: true, bucketStart: true },
    });

    const prevCumulative = previous?.cumulativeUnits
      ? new Decimal(previous.cumulativeUnits.toString())
      : new Decimal(0);

    const cumulativeUnits = prevCumulative.plus(unitsChange);

    await this.prisma.hourlySnapshot.upsert({
      where: {
        bankrollId_bucketStart: { bankrollId, bucketStart },
      },
      create: {
        ...input,
        cumulativeUnits,
      },
      update: {
        ...input,
        cumulativeUnits,
      },
    });

    await this.recalculateCumulativeUnitsFrom(bankrollId, bucketStart);
  }

  async fetchBucketContext(
    bankrollIds: number[],
    bucketStart: Date,
    start: Date,
  ): Promise<{
    previousHistoryMap: Map<number, PreviousHistoryData>;
    previousSnapshotMap: Map<number, PreviousSnapshotRow>;
  }> {
    const [previousHistories, previousSnapshots] = await Promise.all([
      this.prisma.$queryRaw<
        Array<PreviousHistoryData & { bankrollId: number }>
      >`
      SELECT DISTINCT ON ("bankrollId")
        "bankrollId", "balanceAfter", "unidValueAfter"
      FROM "bankroll_histories"
      WHERE "bankrollId" IN (${Prisma.join(bankrollIds)})
        AND "date" < ${start}
      ORDER BY "bankrollId", "date" DESC, "id" DESC
    `,
      this.prisma.$queryRaw<
        Array<PreviousSnapshotRow & { bankrollId: number }>
      >`
  SELECT DISTINCT ON ("bankrollId")
    "bankrollId", "bucketStart", "balance", "unidValue", "hourlyProfit", "hourlyROI",
    "unitsChange", "peakBalance", "maxDrawdown", "hourlyDrawdown",
    "drawdownPercent", "betsPlaced", "betsWon", "betsLost", "winRate",
    "cumulativeUnits"
  FROM "snapshots_hourly"
  WHERE "bankrollId" IN (${Prisma.join(bankrollIds)})
    AND "bucketStart" < ${bucketStart}
  ORDER BY "bankrollId", "bucketStart" DESC
`,
    ]);

    return {
      previousHistoryMap: new Map(
        previousHistories.map((p) => [p.bankrollId, p]),
      ),
      previousSnapshotMap: new Map(
        previousSnapshots.map((p) => [p.bankrollId, p]),
      ),
    };
  }

  async recalculateCumulativeUnitsFrom(
    bankrollId: number,
    fromBucket: Date,
  ): Promise<void> {
    const anchor = await this.prisma.hourlySnapshot.findUnique({
      where: {
        bankrollId_bucketStart: { bankrollId, bucketStart: fromBucket },
      },
      select: { cumulativeUnits: true },
    });

    if (!anchor) return;

    const subsequent = await this.prisma.hourlySnapshot.findMany({
      where: {
        bankrollId,
        bucketStart: { gt: fromBucket },
      },
      orderBy: { bucketStart: 'asc' },
      select: { id: true, unitsChange: true, bucketStart: true },
    });

    if (subsequent.length === 0) return;

    let running = new Decimal(anchor.cumulativeUnits?.toString() ?? '0');

    const updates = subsequent.map((snap) => {
      running = running.plus(snap.unitsChange.toString());
      return {
        id: snap.id,
        cumulativeUnits: running,
      };
    });

    await this.prisma.$transaction(
      updates.map(({ id, cumulativeUnits }) =>
        this.prisma.hourlySnapshot.update({
          where: { id },
          data: { cumulativeUnits },
        }),
      ),
    );
  }

  async recalculateAll(bankrollId: number): Promise<void> {
    const snapshots = await this.prisma.hourlySnapshot.findMany({
      where: { bankrollId },
      orderBy: { bucketStart: 'asc' },
      select: { id: true, unitsChange: true },
    });

    let running = new Decimal(0);

    const updates = snapshots.map((snap) => {
      running = running.plus(snap.unitsChange.toString());
      return {
        id: snap.id,
        cumulativeUnits: running,
      };
    });

    await this.prisma.$transaction(
      updates.map(({ id, cumulativeUnits }) =>
        this.prisma.hourlySnapshot.update({
          where: { id },
          data: { cumulativeUnits },
        }),
      ),
    );
  }

  async getCurrentCumulativeUnits(bankrollId: number): Promise<Decimal> {
    const latest = await this.prisma.hourlySnapshot.findFirst({
      where: { bankrollId },
      orderBy: { bucketStart: 'desc' },
      select: { cumulativeUnits: true },
    });

    return latest?.cumulativeUnits
      ? new Decimal(latest.cumulativeUnits.toString())
      : new Decimal(0);
  }

  public calculateMetrics(
    hourlyHistories: BankrollHistoryDTO[],
    previousHistory: PreviousHistoryData | null,
  ) {
    const ZERO = new Decimal(0);

    const balanceStart = previousHistory?.balanceAfter ?? ZERO;
    const balanceEnd = hourlyHistories.at(-1)?.balanceAfter ?? balanceStart;

    const unidValueStart = previousHistory?.unidValueAfter ?? ZERO;
    const unidValueEnd =
      hourlyHistories.at(-1)?.unidValueAfter ?? unidValueStart;

    const BET_TYPES = [
      'BET_PLACED',
      'BET_WIN',
      'BET_LOSS',
      'BET_VOID',
    ] as const;

    const hourlyProfit = hourlyHistories
      .filter((h) => BET_TYPES.includes(h.type as (typeof BET_TYPES)[number]))
      .reduce((acc, h) => acc.plus(h.amount), ZERO);

    const hourlyROI = balanceStart.isZero()
      ? ZERO
      : hourlyProfit.dividedBy(balanceStart).times(100);

    const unitsChange =
      unidValueStart.isZero() || unidValueEnd.isZero()
        ? ZERO
        : balanceEnd
            .dividedBy(unidValueEnd)
            .minus(balanceStart.dividedBy(unidValueStart));

    let peakBalance = balanceStart;
    let maxDrawdown = ZERO;

    for (const h of hourlyHistories) {
      if (h.balanceAfter.greaterThan(peakBalance)) {
        peakBalance = h.balanceAfter;
      }

      const drawdown = peakBalance.minus(h.balanceAfter);
      if (drawdown.greaterThan(maxDrawdown)) {
        maxDrawdown = drawdown;
      }
    }

    const hourlyDrawdown = peakBalance.minus(balanceEnd);

    const drawdownPercent = peakBalance.isZero()
      ? ZERO
      : hourlyDrawdown.dividedBy(peakBalance).times(100);

    const betsPlaced = hourlyHistories.filter(
      (h) => h.type === 'BET_PLACED',
    ).length;
    const betsWon = hourlyHistories.filter((h) => h.type === 'BET_WIN').length;
    const betsLost = hourlyHistories.filter(
      (h) => h.type === 'BET_LOSS',
    ).length;

    const winRate =
      betsPlaced > 0
        ? new Decimal(betsWon).dividedBy(betsPlaced).times(100)
        : ZERO;

    return {
      balance: balanceEnd,
      unidValue: unidValueEnd,
      hourlyProfit,
      hourlyROI,
      unitsChange,
      peakBalance,
      maxDrawdown,
      hourlyDrawdown,
      drawdownPercent,
      betsPlaced,
      betsWon,
      betsLost,
      winRate,
    };
  }

  public isEqualToPrevious(
    curr: Omit<CreateHourlySnapshotDTO, 'bankrollId' | 'bucketStart'>,
    prev: NonNullable<PreviousSnapshotRow>,
  ): boolean {
    // Se o snapshot anterior ainda não tem cumulativeUnits calculado,
    // nunca pular — precisa ser criado para registrar o cumulative
    if (prev.cumulativeUnits === null || prev.cumulativeUnits === undefined) {
      return false;
    }

    const toDecimal = (v: DecimalLike): Decimal =>
      v instanceof Decimal ? v : new Decimal(v);

    return (
      toDecimal(curr.balance).equals(prev.balance) &&
      toDecimal(curr.unidValue).equals(prev.unidValue) &&
      toDecimal(curr.hourlyProfit).equals(prev.hourlyProfit) &&
      toDecimal(curr.hourlyROI).equals(prev.hourlyROI) &&
      toDecimal(curr.unitsChange).equals(prev.unitsChange) &&
      toDecimal(curr.peakBalance).equals(prev.peakBalance) &&
      toDecimal(curr.maxDrawdown).equals(prev.maxDrawdown) &&
      toDecimal(curr.hourlyDrawdown).equals(prev.hourlyDrawdown) &&
      toDecimal(curr.drawdownPercent).equals(prev.drawdownPercent) &&
      curr.betsPlaced === prev.betsPlaced &&
      curr.betsWon === prev.betsWon &&
      curr.betsLost === prev.betsLost &&
      toDecimal(curr.winRate).equals(prev.winRate)
    );
  }
}
