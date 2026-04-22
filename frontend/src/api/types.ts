export interface Suggestion {
  id: string;
  roomCode: string;
  userName: string;
  title: string;
  category: string;
  link: string;
  note?: string;
  createdAt: string;
}

export interface Room {
  code: string;
  status: 'open' | 'picked';
  pickedSuggestion: Suggestion | null;
  suggestions: Suggestion[];
}

export interface CreateRoomRequest {
  hostKey: string;
}

export interface CreateRoomResponse {
  code: string;
}

export interface CreateSuggestionRequest {
  userName: string;
  title: string;
  category: string;
  link: string;
  note?: string;
}

export interface SpinResponse {
  pickedSuggestion: Suggestion;
}
