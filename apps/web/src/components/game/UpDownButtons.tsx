'use client';

import { useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useGame } from '@/store/game';
import { useBet } from '@/store/bet';
import { RoundDTO } from '@boomup/shared';

interface UpDownButtonsProps {
  round?: RoundDTO;
  disabled: boolean;
}

export function UpDownButtons({ round, disabled }: UpDownButtonsProps) {
  const { place } = useGame();
  const { amount } = useBet();
  const [isLoading, setIsLoading] = useState(false);

  const handleBet = async (side: 'UP' | 'DOWN') => {
    if (!round || disabled || isLoading) return;
    
    setIsLoading(true);
    try {
      await place(round.id, side, amount);
      // Show success message or update UI
    } catch (error) {
      console.error('Bet failed:', error);
      alert('Failed to place bet. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <button
        onClick={() => handleBet('DOWN')}
        disabled={disabled || isLoading}
        className="bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-bold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
      >
        <TrendingDown className="w-6 h-6" />
        <span>DOWN</span>
      </button>
      
      <button
        onClick={() => handleBet('UP')}
        disabled={disabled || isLoading}
        className="bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-bold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
      >
        <TrendingUp className="w-6 h-6" />
        <span>UP</span>
      </button>
    </div>
  );
}
