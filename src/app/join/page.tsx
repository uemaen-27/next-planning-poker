'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function JoinForm() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const roomCodeFromUrl = searchParams.get('code') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalCode = roomCodeFromUrl || code.trim().toUpperCase();
    
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!finalCode) {
      setError('Please enter a room code');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const { joinRoom } = await import('@/lib/actions');
      const result = await joinRoom(finalCode, name.trim());
      sessionStorage.setItem(`user-${finalCode}`, result.userId);
      router.push(`/room/${finalCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join room');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {roomCodeFromUrl && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Room Code
          </label>
          <div className="mt-1 block w-full px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white font-mono font-bold text-center text-lg">
            {roomCodeFromUrl}
          </div>
        </div>
      )}

      {!roomCodeFromUrl && (
        <div>
          <label htmlFor="code" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Room Code
          </label>
          <input
            type="text"
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter room code"
            className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-mono font-bold text-center text-lg"
            disabled={isLoading}
            maxLength={8}
          />
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Your Name
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          disabled={isLoading}
          maxLength={50}
        />
      </div>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
      >
        {isLoading ? 'Joining...' : 'Join Room'}
      </button>
    </form>
  );
}

export default function JoinPage() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Join Room
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Enter your name to join the planning session
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
          <Suspense fallback={<div className="text-center py-8">Loading...</div>}>
            <JoinForm />
          </Suspense>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
          >
            ← Create a new room
          </Link>
        </div>
      </div>
    </div>
  );
}
