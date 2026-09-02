import { describe, expect, it } from 'vitest';
import type { Bankroll } from '../../lib/api/bankrolls';
import { removeDeletedBankroll } from './bankrollDeletion';

const bankrolls: Bankroll[] = [
  { id: 1, name: 'Principal' },
  { id: 2, name: 'Reserva' },
  { id: 3, name: 'Exchange' },
];

describe('bankroll deletion helpers', () => {
  it('removes the deleted bankroll from the local list after API success', () => {
    expect(removeDeletedBankroll(bankrolls, 2)).toEqual([
      { id: 1, name: 'Principal' },
      { id: 3, name: 'Exchange' },
    ]);
  });

  it('keeps the current list unchanged when the deleted id is absent', () => {
    expect(removeDeletedBankroll(bankrolls, 99)).toEqual(bankrolls);
  });
});
