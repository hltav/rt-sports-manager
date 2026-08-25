import { apiRequest } from './client';

export type MatchItem = {
  id: number;
  sport?: string;
  league?: string;
  homeTeam?: string;
  awayTeam?: string;
  eventDescription?: string;
  date?: string;
  eventDate?: string;
  [key: string]: unknown;
};

type MatchListResponse = MatchItem[] | { data?: MatchItem[] };

export async function listMatches(): Promise<MatchItem[]> {
  const response = await apiRequest<MatchListResponse>('/matches');
  return Array.isArray(response) ? response : (response.data ?? []);
}
