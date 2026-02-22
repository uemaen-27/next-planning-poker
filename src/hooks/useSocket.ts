'use client';

import { useRoom } from '@/context/RoomContext';

export function useSocket() {
  const { state, joinRoom, leaveRoom, submitVote, revealVotes, startNewRound } = useRoom();

  return {
    room: state.room,
    currentUser: state.currentUser,
    isConnected: state.isConnected,
    isReadyToReveal: state.isReadyToReveal,
    error: state.error,
    joinRoom,
    leaveRoom,
    submitVote,
    revealVotes,
    startNewRound,
  };
}
