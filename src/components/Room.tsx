'use client';

import { useEffect, useState } from 'react';
import { useRoom } from '@/context/RoomContext';
import { getRoomByCode, submitVote, revealVotes, startNewRound, getUserById } from '@/lib/actions';
import { ParticipantList } from './ParticipantList';
import { CardDeck } from './CardDeck';
import { VoteResults } from './VoteResults';
import { CopyLinkButton } from './CopyLinkButton';
import { CardValue } from '@/types';
import { useRouter } from 'next/navigation';

interface RoomProps {
  roomCode: string;
  userId: string;
}

export function Room({ roomCode }: RoomProps) {
  const { state, dispatch, joinRoom, leaveRoom, submitVote: submitVoteSocket, revealVotes: revealVotesSocket, startNewRound: startNewRoundSocket } = useRoom();
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; isModerator: boolean } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const initRoom = async () => {
      try {
        const room = await getRoomByCode(roomCode);
        if (!room) {
          router.push('/');
          return;
        }

        const userId = sessionStorage.getItem(`user-${roomCode}`);
        if (!userId) {
          router.push('/');
          return;
        }

        const user = await getUserById(userId);
        if (!user || user.roomId !== room.id) {
          router.push('/');
          return;
        }

        setCurrentUser({ id: user.id, name: user.name, isModerator: user.isModerator });
        dispatch({ type: 'SET_ROOM', payload: room });
        dispatch({ type: 'SET_CURRENT_USER', payload: user });
        
        joinRoom(roomCode, userId);
        setIsLoading(false);
      } catch {
        router.push('/');
      }
    };

    initRoom();

    return () => {
      const userId = sessionStorage.getItem(`user-${roomCode}`);
      if (userId) {
        leaveRoom(roomCode, userId);
      }
    };
  }, [roomCode, dispatch, joinRoom, leaveRoom, router]);

  const handleSelectCard = async (value: CardValue) => {
    setSelectedCard(value);
    
    if (currentUser && state.room) {
      submitVoteSocket(roomCode, currentUser.id, value);
      
      await submitVote(state.room.id, currentUser.id, value);
    }
  };

  const handleReveal = async () => {
    if (!state.room) return;
    
    revealVotesSocket(roomCode);
    await revealVotes(state.room.id);
  };

  const handleNewRound = async () => {
    if (!state.room) return;
    
    setSelectedCard(null);
    startNewRoundSocket(roomCode);
    await startNewRound(state.room.id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!state.room || !currentUser) {
    return null;
  }

  const isModerator = currentUser.isModerator;
  const hasVoted = state.room.votes.some((v) => v.userId === currentUser.id && v.value);
  const allUsersVoted = state.room.users.every((u) =>
    state.room?.votes.some((v) => v.userId === u.id && v.value)
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              Room: {roomCode}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Welcome, {currentUser.name}!
            </p>
          </div>
          <CopyLinkButton roomCode={roomCode} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <ParticipantList
              users={state.room.users}
              votes={state.room.votes}
              currentUserId={currentUser.id}
              isRevealed={state.room.isRevealed}
            />
          </div>

          <div className="lg:col-span-2 space-y-6">
            {!state.room.isRevealed && (
              <CardDeck
                selectedValue={selectedCard}
                onSelectCard={handleSelectCard}
                isRevealed={state.room.isRevealed}
              />
            )}

            {state.room.isRevealed && (
              <VoteResults
                votes={state.room.votes.map((v) => ({
                  ...v,
                  user: state.room!.users.find((u) => u.id === v.userId) || { name: 'Unknown' },
                }))}
                isRevealed={state.room.isRevealed}
              />
            )}

            {allUsersVoted && !state.room.isRevealed && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-center">
                <p className="text-green-700 dark:text-green-300 font-medium">
                  All users have voted! Ready to reveal.
                </p>
              </div>
            )}

            {!hasVoted && !state.room.isRevealed && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 text-center">
                <p className="text-yellow-700 dark:text-yellow-300">
                  Please select a card to vote.
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {isModerator && allUsersVoted && !state.room.isRevealed && (
                <button
                  onClick={handleReveal}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                  Reveal Cards
                </button>
              )}

              {isModerator && state.room.isRevealed && (
                <button
                  onClick={handleNewRound}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                  Start New Round
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
