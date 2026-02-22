'use client';

import { useState } from 'react';

interface PokerCardProps {
  value: string;
  isSelected: boolean;
  isRevealed: boolean;
  onClick: () => void;
}

export function PokerCard({ value, isSelected, isRevealed, onClick }: PokerCardProps) {
  const [isFlipping, setIsFlipping] = useState(false);

  const handleClick = () => {
    if (isRevealed) return;
    setIsFlipping(true);
    onClick();
    setTimeout(() => setIsFlipping(false), 300);
  };

  return (
    <button
      onClick={handleClick}
      disabled={isRevealed}
      className={`
        relative w-16 h-24 sm:w-20 sm:h-28 md:w-24 md:h-32 
        perspective-1000 transition-all duration-300
        ${isSelected ? 'scale-110' : 'hover:scale-105'}
        ${isRevealed ? 'cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <div
        className={`
          relative w-full h-full transition-transform duration-300
          transform-style-preserve-3d
          ${isFlipping ? 'rotate-y-180' : ''}
        `}
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipping ? 'rotateY(180deg)' : isRevealed ? 'rotateY(180deg)' : 'rotateY(0)',
        }}
      >
        <div
          className="absolute w-full h-full backface-hidden rounded-xl shadow-lg"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div
            className={`
              w-full h-full rounded-xl border-2 flex items-center justify-center
              transition-colors duration-200
              ${
                isSelected
                  ? 'border-blue-500 bg-blue-500 text-white'
                  : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-blue-400'
              }
            `}
          >
            <span className="text-2xl sm:text-3xl md:text-4xl font-bold">
              {value}
            </span>
          </div>
        </div>
        
        <div
          className="absolute w-full h-full backface-hidden rounded-xl shadow-lg"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div
            className={`
              w-full h-full rounded-xl border-2 flex items-center justify-center
              ${
                isSelected
                  ? 'border-blue-500 bg-blue-500'
                  : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
              }
            `}
          >
            <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
              {value}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
