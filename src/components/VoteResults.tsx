'use client';

import { Vote } from '@/types';

interface VoteResultsProps {
  votes: (Vote & { user: { name: string } })[];
  isRevealed: boolean;
}

export function VoteResults({ votes, isRevealed }: VoteResultsProps) {
  if (!isRevealed || votes.length === 0) {
    return null;
  }

  const numericVotes = votes
    .map((v) => v.value)
    .filter((v) => v !== '?' && v !== '☕');

  const average =
    numericVotes.length > 0
      ? numericVotes.reduce((sum, v) => sum + parseInt(v, 10), 0) / numericVotes.length
      : 0;

  const hasNonNumeric = votes.some((v) => v.value === '?' || v.value === '☕');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Vote Results
      </h3>
      
      <div className="space-y-2 mb-4">
        {votes.map((vote) => (
          <div
            key={vote.id}
            className="flex items-center justify-between p-2 rounded bg-gray-50 dark:bg-gray-700"
          >
            <span className="text-gray-700 dark:text-gray-300">{vote.user.name}</span>
            <span className="font-mono font-bold text-lg text-blue-600 dark:text-blue-400">
              {vote.value}
            </span>
          </div>
        ))}
      </div>

      {numericVotes.length > 0 && (
        <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400">Average:</span>
            <span className="text-2xl font-bold text-green-600 dark:text-green-400">
              {average.toFixed(1)}
            </span>
          </div>
        </div>
      )}

      {hasNonNumeric && (
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          * Non-numeric votes (? and ☕) are excluded from average calculation
        </p>
      )}
    </div>
  );
}
