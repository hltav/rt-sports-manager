import { apiRequest } from './client';

export type AddressPayload = {
  direction?: string | null;
  houseNumber?: string | null;
  neighborhood?: string | null;
  city?: string;
  state?: string;
  country?: string;
};

export type ClientData = {
  id?: number;
  gender?: string | null;
  cpf?: string | null;
  image?: string | null;
  phone?: string | null;
  userId?: number | null;
  address?: AddressPayload | null;
};

export type ClientDataPayload = Omit<ClientData, 'id'>;

export function getMyClientData(): Promise<ClientData> {
  return apiRequest<ClientData>('/client-data/me');
}

export function upsertClientData(
  payload: ClientDataPayload,
): Promise<ClientData> {
  return apiRequest<ClientData>('/client-data', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateClientData(
  payload: Partial<ClientDataPayload>,
): Promise<ClientData> {
  return apiRequest<ClientData>('/client-data', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
