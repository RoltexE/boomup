'use client';

import { Minus, Plus, DollarSign } from 'lucide-react';
import { useBet } from '@/store/bet';

export function AmountStepper() {
  const { amount, increment, decrement } = useBet();

  return (
    <div>
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-8 h-8 bg-gray-600 rounded-lg">
          <DollarSign className="w-4 h-4 text-white" />
        </div>
        
        <button
          onClick={decrement}
          className="w-8 h-8 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
        >
          <Minus className="w-4 h-4 text-gray-600" />
        </button>
        
        <div className="flex-1 text-center">
          <span className="text-lg font-semibold text-gray-900">${amount.toFixed(2)}</span>
        </div>
        
        <button
          onClick={increment}
          className="w-8 h-8 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
        >
          <Plus className="w-4 h-4 text-gray-600" />
        </button>
      </div>
    </div>
  );
}
