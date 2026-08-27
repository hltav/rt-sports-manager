import { apiRequest } from './client';

export type Bankroll = {
  id: number;
  name: string;
  balance?: string | number;
  unidValue?: string | number;
  unitValue?: string | number;
  bookmaker?: string | null;
  initialBalance?: string | number | null;
  totalDeposited?: string | number | null;
  totalWithdrawn?: string | number | null;
  totalStaked?: string | number | null;
  totalReturned?: string | number | null;
  createdAt?: string;
  updatedAt?: string;
};

export type BankrollPayload = {
  name: string;
  balance: number;
  unidValue: number;
  bookmaker?: string;
  initialBalance?: number;
};

export type BankrollMetadataPayload = {
  name: string;
  bookmaker?: string;
};

export type BankrollHistory = {
  id: number;
  bankrollId?: number;
  balance?: string | number;
  profit?: string | number | null;
  roi?: string | number | null;
  createdAt?: string;
  date?: string;
  [key: string]: unknown;
};

export type BankrollOperation = {
  id: number;
  type: string;
  amount: string | number;
  description?: string | null;
  date?: string;
};

export type BankrollGoal = {
  id: number;
  description: string;
  targetProfit: string | number;
  currentValue?: string | number | null;
  period?: string | null;
  deadline?: string | null;
  isActive?: boolean;
};

export type BankrollStats = {
  totalBets?: number;
  wonBets?: number;
  lostBets?: number;
  pendingBets?: number;
  winRate?: string | number;
  roi?: string | number;
  totalProfit?: string | number;
  avgStake?: string | number;
  avgOdds?: string | number;
  currentStreak?: number;
  [key: string]: unknown;
};

export function listBankrolls(): Promise<Bankroll[]> {
  return apiRequest<Bankroll[]>('/bankrolls');
}

export function getBankroll(id: number): Promise<Bankroll> {
  return apiRequest<Bankroll>(`/bankrolls/${id}/bank`);
}

export function createBankroll(payload: BankrollPayload): Promise<Bankroll> {
  return apiRequest<Bankroll>('/bankrolls', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBankroll(
  id: number,
  payload: Partial<BankrollPayload> | BankrollMetadataPayload,
): Promise<Bankroll> {
  return apiRequest<Bankroll>(`/bankrolls/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteBankroll(id: number): Promise<Bankroll> {
  return apiRequest<Bankroll>(`/bankrolls/${id}`, {
    method: 'DELETE',
  });
}

export function getBankrollHistory(id: number): Promise<BankrollHistory[]> {
  return apiRequest<BankrollHistory[]>(`/bankrolls/${id}/history`);
}

export function listOperations(
  bankrollId: number,
): Promise<BankrollOperation[]> {
  return apiRequest<BankrollOperation[]>(`/bankrolls/${bankrollId}/operations`);
}

export function createOperation(
  bankrollId: number,
  payload: {
    type: string;
    amount: number;
    description?: string;
    date?: string;
  },
): Promise<BankrollOperation> {
  return apiRequest<BankrollOperation>(`/bankrolls/${bankrollId}/operations`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteOperation(
  bankrollId: number,
  operationId: number,
): Promise<null> {
  return apiRequest<null>(
    `/bankrolls/${bankrollId}/operations/${operationId}`,
    {
      method: 'DELETE',
    },
  );
}

export function listGoals(bankrollId: number): Promise<BankrollGoal[]> {
  return apiRequest<BankrollGoal[]>(`/bankrolls/${bankrollId}/goals`);
}

export function createGoal(
  bankrollId: number,
  payload: {
    description: string;
    targetProfit: number;
    period?: string;
    deadline?: string;
  },
): Promise<BankrollGoal> {
  return apiRequest<BankrollGoal>(`/bankrolls/${bankrollId}/goals`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function achieveGoal(
  bankrollId: number,
  goalId: number,
): Promise<BankrollGoal> {
  return apiRequest<BankrollGoal>(
    `/bankrolls/${bankrollId}/goals/${goalId}/achieve`,
    {
      method: 'PUT',
    },
  );
}

export function deleteGoal(bankrollId: number, goalId: number): Promise<null> {
  return apiRequest<null>(`/bankrolls/${bankrollId}/goals/${goalId}`, {
    method: 'DELETE',
  });
}

export function getBankrollStats(bankrollId: number): Promise<BankrollStats> {
  return apiRequest<BankrollStats>(`/bankrolls/${bankrollId}/stats`);
}
