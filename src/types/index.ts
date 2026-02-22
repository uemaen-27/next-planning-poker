export interface User {
  id: string;
  name: string;
  roomId: string;
  isModerator: boolean;
  createdAt: Date;
}

export interface Room {
  id: string;
  code: string;
  isRevealed: boolean;
  createdAt: Date;
  users: User[];
  votes: Vote[];
}

export interface Vote {
  id: string;
  value: string;
  userId: string;
  roomId: string;
  createdAt: Date;
}

export interface RoomState {
  room: Room | null;
  currentUser: User | null;
  isConnected: boolean;
  isReadyToReveal: boolean;
  error: string | null;
}

export type RoomAction =
  | { type: 'SET_ROOM'; payload: Room }
  | { type: 'SET_CURRENT_USER'; payload: User }
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'REMOVE_USER'; payload: string }
  | { type: 'UPDATE_VOTE'; payload: Vote }
  | { type: 'CLEAR_VOTES' }
  | { type: 'SET_REVEALED'; payload: boolean }
  | { type: 'SET_READY_TO_REVEAL'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET' };

export type CardValue = '0' | '1' | '2' | '3' | '5' | '8' | '13' | '21' | '34' | '55' | '89' | '?' | '☕';

export const FIBONACCI_CARDS: CardValue[] = ['0', '1', '2', '3', '5', '8', '13', '21', '34', '55', '89', '?', '☕'];

export interface SocketEvents {
  'join-room': (data: { roomCode: string; userId: string }) => void;
  'leave-room': (data: { roomCode: string; userId: string }) => void;
  'user-joined': (user: User) => void;
  'user-left': (userId: string) => void;
  'vote': (data: { roomCode: string; userId: string; value: string }) => void;
  'vote-cast': (data: { userId: string; value: string }) => void;
  'reveal': (roomCode: string) => void;
  'votes-revealed': (votes: Vote[]) => void;
  'new-round': (roomCode: string) => void;
  'round-reset': () => void;
  'room-deleted': () => void;
  'room-state': (room: Room) => void;
  'error': (message: string) => void;
}
