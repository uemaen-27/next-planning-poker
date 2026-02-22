'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { RoomState, RoomAction, Vote, User } from '@/types';
import type { Socket } from 'socket.io-client';

interface RoomContextType {
  state: RoomState;
  dispatch: React.Dispatch<RoomAction>;
  joinRoom: (roomCode: string, userId: string) => void;
  leaveRoom: (roomCode: string, userId: string) => void;
  submitVote: (roomCode: string, userId: string, value: string) => void;
  revealVotes: (roomCode: string) => void;
  startNewRound: (roomCode: string) => void;
}

const initialState: RoomState = {
  room: null,
  currentUser: null,
  isConnected: false,
  isReadyToReveal: false,
  error: null,
};

function roomReducer(state: RoomState, action: RoomAction): RoomState {
  switch (action.type) {
    case 'SET_ROOM':
      return { ...state, room: action.payload, error: null };
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.payload };
    case 'ADD_USER':
      if (!state.room) return state;
      return {
        ...state,
        room: {
          ...state.room,
          users: [...state.room.users, action.payload],
        },
      };
    case 'REMOVE_USER':
      if (!state.room) return state;
      return {
        ...state,
        room: {
          ...state.room,
          users: state.room.users.filter((u) => u.id !== action.payload),
        },
      };
    case 'UPDATE_VOTE':
      if (!state.room) return state;
      const existingVoteIndex = state.room.votes.findIndex(
        (v) => v.userId === action.payload.userId
      );
      if (existingVoteIndex >= 0) {
        const updatedVotes = [...state.room.votes];
        updatedVotes[existingVoteIndex] = action.payload;
        return {
          ...state,
          room: {
            ...state.room,
            votes: updatedVotes,
          },
        };
      }
      return {
        ...state,
        room: {
          ...state.room,
          votes: [...state.room.votes, action.payload],
        },
      };
    case 'CLEAR_VOTES':
      if (!state.room) return state;
      return {
        ...state,
        room: {
          ...state.room,
          votes: [],
        },
      };
    case 'SET_REVEALED':
      if (!state.room) return state;
      return {
        ...state,
        room: {
          ...state.room,
          isRevealed: action.payload,
        },
      };
    case 'SET_READY_TO_REVEAL':
      return { ...state, isReadyToReveal: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const RoomContext = createContext<RoomContextType | null>(null);

export function RoomProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(roomReducer, initialState);
  const socket = getSocket();

  useEffect(() => {
    const handleConnect = () => {
      dispatch({ type: 'SET_CONNECTED', payload: true });
    };

    const handleDisconnect = () => {
      dispatch({ type: 'SET_CONNECTED', payload: false });
    };

    const handleRoomState = (room: RoomState['room']) => {
      if (room) {
        dispatch({ type: 'SET_ROOM', payload: room });
        
        const votedUsers = new Set(room.votes.map((v) => v.userId));
        const allVoted = room.users.every((u) => votedUsers.has(u.id));
        dispatch({ type: 'SET_READY_TO_REVEAL', payload: allVoted && room.users.length > 0 });
      }
    };

    const handleUserJoined = (user: User) => {
      dispatch({ type: 'ADD_USER', payload: user });
    };

    const handleUserLeft = (userId: string) => {
      dispatch({ type: 'REMOVE_USER', payload: userId });
      
      if (state.room) {
        const votedUsers = new Set(state.room.votes.map((v) => v.userId));
        const remainingUsers = state.room.users.filter((u) => u.id !== userId);
        const allVoted = remainingUsers.every((u) => votedUsers.has(u.id));
        dispatch({ type: 'SET_READY_TO_REVEAL', payload: allVoted && remainingUsers.length > 0 });
      }
    };

    const handleVoteCast = (data: { userId: string; value: string }) => {
      if (!state.room) return;
      
      const existingVote = state.room.votes.find((v) => v.userId === data.userId);
      if (existingVote) {
        dispatch({
          type: 'UPDATE_VOTE',
          payload: { ...existingVote, value: data.value },
        });
      } else {
        dispatch({
          type: 'UPDATE_VOTE',
          payload: {
            id: `temp-${data.userId}`,
            value: data.value,
            userId: data.userId,
            roomId: state.room.id,
            createdAt: new Date(),
          },
        });
      }

      if (state.room) {
        const votedUsers = new Set(state.room.votes.map((v) => v.userId));
        votedUsers.add(data.userId);
        const allVoted = state.room.users.every((u) => votedUsers.has(u.id));
        dispatch({ type: 'SET_READY_TO_REVEAL', payload: allVoted && state.room.users.length > 0 });
      }
    };

    const handleVotesRevealed = (votes: Vote[]) => {
      if (!state.room) return;
      dispatch({ type: 'SET_REVEALED', payload: true });
      dispatch({
        type: 'SET_ROOM',
        payload: { ...state.room, votes, isRevealed: true },
      });
    };

    const handleRoundReset = () => {
      if (!state.room) return;
      dispatch({ type: 'CLEAR_VOTES' });
      dispatch({ type: 'SET_REVEALED', payload: false });
      dispatch({ type: 'SET_READY_TO_REVEAL', payload: false });
    };

    const handleRoomDeleted = () => {
      dispatch({ type: 'RESET' });
      window.location.href = '/';
    };

    const handleError = (message: string) => {
      dispatch({ type: 'SET_ERROR', payload: message });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('room-state', handleRoomState);
    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);
    socket.on('vote-cast', handleVoteCast);
    socket.on('votes-revealed', handleVotesRevealed);
    socket.on('round-reset', handleRoundReset);
    socket.on('room-deleted', handleRoomDeleted);
    socket.on('error', handleError);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('room-state', handleRoomState);
      socket.off('user-joined', handleUserJoined);
      socket.off('user-left', handleUserLeft);
      socket.off('vote-cast', handleVoteCast);
      socket.off('votes-revealed', handleVotesRevealed);
      socket.off('round-reset', handleRoundReset);
      socket.off('room-deleted', handleRoomDeleted);
      socket.off('error', handleError);
    };
  }, [socket, state.room]);

  const joinRoom = useCallback(
    (roomCode: string, userId: string) => {
      socket.emit('join-room', { roomCode, userId });
    },
    [socket]
  );

  const leaveRoom = useCallback(
    (roomCode: string, userId: string) => {
      socket.emit('leave-room', { roomCode, userId });
    },
    [socket]
  );

  const submitVote = useCallback(
    (roomCode: string, userId: string, value: string) => {
      socket.emit('vote', { roomCode, userId, value });
    },
    [socket]
  );

  const revealVotes = useCallback(
    (roomCode: string) => {
      socket.emit('reveal', { roomCode });
    },
    [socket]
  );

  const startNewRound = useCallback(
    (roomCode: string) => {
      socket.emit('new-round', { roomCode });
    },
    [socket]
  );

  return (
    <RoomContext.Provider
      value={{
        state,
        dispatch,
        joinRoom,
        leaveRoom,
        submitVote,
        revealVotes,
        startNewRound,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
}

export function useRoom() {
  const context = useContext(RoomContext);
  if (!context) {
    throw new Error('useRoom must be used within a RoomProvider');
  }
  return context;
}
