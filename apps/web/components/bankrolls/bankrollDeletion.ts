import type { Bankroll } from '../../lib/api/bankrolls';

export function removeDeletedBankroll(
  bankrolls: Bankroll[],
  deletedId: number,
): Bankroll[] {
  return bankrolls.filter((bankroll) => bankroll.id !== deletedId);
}
