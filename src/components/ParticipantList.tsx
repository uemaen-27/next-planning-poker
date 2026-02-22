'use client';

import { ModeratorBadge } from './ModeratorBadge';
import { Vote } from '@/types';

interface ParticipantListProps {
  users: Array<{
    id: string;
    name: string;
    isModerator: boolean;
  }>;
  votes: Vote[];
  currentUserId?: string;
  isRevealed: boolean;
}

export function ParticipantList({
  users,
  votes,
  currentUserId,
  isRevealed,
}: ParticipantListProps) {
  const getVoteForUser = (userId: string) => {
    const vote = votes.find((v) => v.userId === userId);
    if (!vote) return null;
    
    if (!isRevealed) {
      return vote.value ? '✓' : null;
    }
    
    return vote.value;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Participants ({users.length})
      </h3>
      <ul className="space-y-3">
        {users.map((user) => {
          const vote = getVoteForUser(user.id);
          const hasVoted = votes.some((v) => v.userId === user.id && v.value);

          return (
            <li
              key={user.id}
              className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-700"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900 dark:text-white">
                  {user.name}
                  {user.id === currentUserId && ' (you)'}
                </span>
                {user.isModerator && <ModeratorBadge />}
              </div>
              <div className="flex items-center gap-2">
                {hasVoted ? (
                  <span
                    className={`min-w-[2rem] h-8 flex items-center justify-center rounded font-mono text-lg transition-all duration-300 ${
                      isRevealed
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    }`}
                  >
                    {vote}
                  </span>
                ) : (
                  <span className="text-gray-400 text-sm">Waiting...</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
