import type { Bet } from '../../lib/api/bets';

const FINAL_BET_RESULTS = new Set([
  'win',
  'lose',
  'draw',
  'cashout',
  'returned',
  'void',
  'half_win',
  'half_lose',
]);

export type GroupedBets = {
  pending: Bet[];
  finalized: Bet[];
};

export function isFinalizedBet(bet: Pick<Bet, 'result'>): boolean {
  return typeof bet.result === 'string' && FINAL_BET_RESULTS.has(bet.result);
}

export function getBetResultLabel(bet: Pick<Bet, 'result'>): string {
  return typeof bet.result === 'string' && bet.result.trim()
    ? bet.result
    : 'pending';
}

export function groupBetsByResult(bets: Bet[]): GroupedBets {
  return bets.reduce<GroupedBets>(
    (groups, bet) => {
      if (isFinalizedBet(bet)) {
        groups.finalized.push(bet);
      } else {
        groups.pending.push(bet);
      }

      return groups;
    },
    { pending: [], finalized: [] },
  );
}
