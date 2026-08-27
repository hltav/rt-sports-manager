import { describe, expect, it } from 'vitest';
import type { Bet } from '../../lib/api/bets';
import {
  getBetResultLabel,
  groupBetsByResult,
  isFinalizedBet,
} from './eventGrouping';

function bet(id: number, result?: string): Bet {
  return {
    id,
    bankrollId: 1,
    result,
  };
}

describe('event grouping', () => {
  it('keeps pending bets separated from finalized contract results', () => {
    const grouped = groupBetsByResult([
      bet(1, 'pending'),
      bet(2, 'win'),
      bet(3, 'lose'),
      bet(4, 'void'),
      bet(5, 'half_win'),
    ]);

    expect(grouped.pending.map((item) => item.id)).toEqual([1]);
    expect(grouped.finalized.map((item) => item.id)).toEqual([2, 3, 4, 5]);
  });

  it('handles empty lists', () => {
    expect(groupBetsByResult([])).toEqual({ pending: [], finalized: [] });
  });

  it('does not classify missing or unknown results as finalized', () => {
    expect(isFinalizedBet(bet(1))).toBe(false);
    expect(isFinalizedBet(bet(2, 'suspended'))).toBe(false);

    const grouped = groupBetsByResult([bet(1), bet(2, 'suspended')]);

    expect(grouped.pending.map((item) => item.id)).toEqual([1, 2]);
    expect(grouped.finalized).toEqual([]);
  });

  it('uses pending as the display fallback for absent results', () => {
    expect(getBetResultLabel(bet(1))).toBe('pending');
    expect(getBetResultLabel(bet(2, ''))).toBe('pending');
    expect(getBetResultLabel(bet(3, 'win'))).toBe('win');
  });
});
