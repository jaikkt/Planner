import {
  CreateRoomRequest,
  CreateRoomResponse,
  Room,
  CreateSuggestionRequest,
  SpinResponse,
} from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function fetchJSON<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  createRoom: (data: CreateRoomRequest): Promise<CreateRoomResponse> => {
    return fetchJSON('/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getRoom: (code: string): Promise<Room> => {
    return fetchJSON(`/rooms/${code}`);
  },

  createSuggestion: (
    code: string,
    data: CreateSuggestionRequest
  ): Promise<{ ok: boolean }> => {
    return fetchJSON(`/rooms/${code}/suggestions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  spin: (code: string, hostKey: string): Promise<SpinResponse> => {
    return fetchJSON(`/rooms/${code}/spin`, {
      method: 'POST',
      headers: {
        'X-Host-Key': hostKey,
      },
    });
  },

  reset: (code: string, hostKey: string): Promise<{ ok: boolean }> => {
    return fetchJSON(`/rooms/${code}/reset`, {
      method: 'POST',
      headers: {
        'X-Host-Key': hostKey,
      },
    });
  },
};
