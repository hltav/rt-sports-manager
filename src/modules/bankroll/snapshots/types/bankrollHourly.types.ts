// import { Decimal } from './../../../../libs/database/prisma/decimal';

// export type PreviousHistoryData = {
//   bankrollId: number;
//   balanceAfter: Decimal;
//   unidValueAfter: Decimal;
// } | null;

// export type PreviousSnapshotRow = {
//   bankrollId: number;
//   balance: Decimal;
//   unidValue: Decimal;
//   hourlyProfit: Decimal;
//   hourlyROI: Decimal;
//   unitsChange: Decimal;
//   peakBalance: Decimal;
//   maxDrawdown: Decimal;
//   hourlyDrawdown: Decimal;
//   drawdownPercent: Decimal;
//   betsPlaced: number;
//   betsWon: number;
//   betsLost: number;
//   winRate: Decimal;
//   cumulativeUnits?: Decimal;
// } | null;

// export type DecimalLike = Decimal | string | number;

import { Decimal } from '../../../../libs/database';

export type DecimalLike = Decimal | string | number;

export type PreviousHistoryData = {
  balanceAfter: Decimal;
  unidValueAfter: Decimal;
};

/**
 * Linha retornada pela query raw de contexto do bucket anterior.
 *
 * `bucketStart` é obrigatório: usado pelo job para calcular o intervalo
 * desde o último snapshot e decidir se deve gerar um snapshot âncora
 * (mesmo sem mudanças) a cada 3 horas.
 */
export type PreviousSnapshotRow = {
  bucketStart: Date;
  balance: DecimalLike;
  unidValue: DecimalLike;
  hourlyProfit: DecimalLike;
  hourlyROI: DecimalLike;
  unitsChange: DecimalLike;
  peakBalance: DecimalLike;
  maxDrawdown: DecimalLike;
  hourlyDrawdown: DecimalLike;
  drawdownPercent: DecimalLike;
  betsPlaced: number;
  betsWon: number;
  betsLost: number;
  winRate: DecimalLike;
  cumulativeUnits: DecimalLike | null | undefined;
};
