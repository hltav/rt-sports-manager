import type { Bankroll, BankrollMetadataPayload } from '../../lib/api/bankrolls';

export type BankrollEditDraft = {
  name: string;
  bookmaker: string;
};

export type BankrollEditErrors = Partial<Record<keyof BankrollEditDraft, string>>;

export function getBankrollUnitValue(bankroll: Bankroll): string | number | undefined {
  return bankroll.unidValue ?? bankroll.unitValue;
}

export function getBankrollEditDraft(bankroll: Bankroll): BankrollEditDraft {
  return {
    name: bankroll.name,
    bookmaker: bankroll.bookmaker ?? '',
  };
}

export function validateBankrollEditDraft(
  draft: BankrollEditDraft,
): BankrollEditErrors {
  const errors: BankrollEditErrors = {};
  const name = draft.name.trim();
  const bookmaker = draft.bookmaker.trim();

  if (!name) {
    errors.name = 'Informe o nome da banca.';
  }

  if (name.length > 100) {
    errors.name = 'O nome deve ter no maximo 100 caracteres.';
  }

  if (bookmaker.length > 100) {
    errors.bookmaker = 'A bookmaker deve ter no maximo 100 caracteres.';
  }

  return errors;
}

export function hasBankrollEditErrors(errors: BankrollEditErrors): boolean {
  return Boolean(errors.name || errors.bookmaker);
}

export function buildBankrollMetadataPayload(
  draft: BankrollEditDraft,
): BankrollMetadataPayload {
  return {
    name: draft.name.trim(),
    bookmaker: draft.bookmaker.trim(),
  };
}

export function mergeUpdatedBankroll(
  bankrolls: Bankroll[],
  updated: Bankroll,
): Bankroll[] {
  return bankrolls.map((bankroll) =>
    bankroll.id === updated.id ? { ...bankroll, ...updated } : bankroll,
  );
}
