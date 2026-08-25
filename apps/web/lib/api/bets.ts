import { apiRequest } from './client';

export type Bet = {
  id: number;
  userId?: number;
  bankrollId: number;
  externalMatchId?: number;
  sport?: string;
  league?: string;
  eventDescription?: string;
  eventDate?: string;
  market?: string;
  marketCategory?: string;
  selection?: string;
  odd?: string | number;
  stake?: string | number;
  potentialReturn?: string | number | null;
  actualReturn?: string | number | null;
  result?: string;
  notes?: string | null;
  createdAt?: string;
  [key: string]: unknown;
};

export type BetPayload = {
  bankrollId: number;
  externalMatchId: number;
  sport: string;
  league: string;
  eventDescription: string;
  market: string;
  marketCategory: string;
  selection: string;
  odd: number;
  stake: number;
  unitValue: number;
  potentialReturn?: number;
  eventDate?: string;
  result?: string;
  notes?: string;
};

export function listBets(): Promise<Bet[]> {
  return apiRequest<Bet[]>('/bets');
}

export function listBetsWithFilters(filters: {
  bankrollId?: number;
  result?: string;
  sport?: string;
}): Promise<Bet[]> {
  const params = new URLSearchParams();
  if (filters.bankrollId) params.set('bankrollId', String(filters.bankrollId));
  if (filters.result) params.set('result', filters.result);
  if (filters.sport) params.set('sport', filters.sport);
  const query = params.toString();
  return apiRequest<Bet[]>(`/bets/filters${query ? `?${query}` : ''}`);
}

export function getBet(id: number): Promise<Bet> {
  return apiRequest<Bet>(`/bets/${id}`);
}

export function createBet(payload: BetPayload): Promise<Bet> {
  return apiRequest<Bet>('/bets', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBet(
  payload: Partial<BetPayload> & { id: number; userId: number },
): Promise<Bet> {
  return apiRequest<Bet>('/bets', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBet(
  id: number,
): Promise<{ message: string; deletedBet: Bet }> {
  return apiRequest<{ message: string; deletedBet: Bet }>(`/bets/${id}`, {
    method: 'DELETE',
  });
}

export function voidBet(id: number, reason?: string): Promise<Bet> {
  return apiRequest<Bet>(`/bets/${id}/void`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}
