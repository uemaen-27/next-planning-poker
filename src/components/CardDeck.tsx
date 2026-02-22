'use client';

import { PokerCard } from './PokerCard';
import { FIBONACCI_CARDS, CardValue } from '@/types';

interface CardDeckProps {
  selectedValue: string | null;
  onSelectCard: (value: CardValue) => void;
  isRevealed: boolean;
}

export function CardDeck({ selectedValue, onSelectCard, isRevealed }: CardDeckProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Choose Your Card
      </h3>
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
        {FIBONACCI_CARDS.map((value) => (
          <PokerCard
            key={value}
            value={value}
            isSelected={selectedValue === value}
            isRevealed={isRevealed}
            onClick={() => onSelectCard(value)}
          />
        ))}
      </div>
    </div>
  );
}
