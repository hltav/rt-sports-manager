import { describe, expect, it } from 'vitest';
import type { Bankroll } from '../../lib/api/bankrolls';
import {
  buildBankrollMetadataPayload,
  getBankrollEditDraft,
  getBankrollUnitValue,
  hasBankrollEditErrors,
  mergeUpdatedBankroll,
  validateBankrollEditDraft,
} from './bankrollEditing';

const bankroll: Bankroll = {
  id: 7,
  name: 'Principal',
  bookmaker: 'Bet House',
  balance: '1250.50',
  unidValue: '25.00',
  initialBalance: '1000.00',
  totalDeposited: '300.00',
  totalWithdrawn: '50.00',
  totalStaked: '700.00',
  totalReturned: '820.00',
};

describe('bankroll editing helpers', () => {
  it('builds an edit draft from the current bankroll metadata', () => {
    expect(getBankrollEditDraft(bankroll)).toEqual({
      name: 'Principal',
      bookmaker: 'Bet House',
    });
  });

  it('uses unitValue as fallback when unidValue is absent', () => {
    expect(getBankrollUnitValue({ ...bankroll, unidValue: undefined })).toBe(
      undefined,
    );
    expect(
      getBankrollUnitValue({
        ...bankroll,
        unidValue: undefined,
        unitValue: '10.00',
      }),
    ).toBe('10.00');
  });

  it('validates invalid edit input before saving', () => {
    const errors = validateBankrollEditDraft({
      name: ' ',
      bookmaker: 'x'.repeat(101),
    });

    expect(errors.name).toBe('Informe o nome da banca.');
    expect(errors.bookmaker).toBe(
      'A bookmaker deve ter no maximo 100 caracteres.',
    );
    expect(hasBankrollEditErrors(errors)).toBe(true);
  });

  it('builds a metadata-only payload for PATCH', () => {
    const payload = buildBankrollMetadataPayload({
      name: '  Principal 2026  ',
      bookmaker: '  Exchange  ',
    });

    expect(payload).toEqual({
      name: 'Principal 2026',
      bookmaker: 'Exchange',
    });
    expect('balance' in payload).toBe(false);
    expect('unidValue' in payload).toBe(false);
    expect('initialBalance' in payload).toBe(false);
    expect('totalDeposited' in payload).toBe(false);
  });

  it('updates only the matching bankroll after a successful save', () => {
    const updated = { ...bankroll, name: 'Principal 2026' };
    const other = { ...bankroll, id: 8, name: 'Reserva' };
    const result = mergeUpdatedBankroll([bankroll, other], updated);

    expect(result[0].name).toBe('Principal 2026');
    expect(result[1].name).toBe('Reserva');
  });
});
