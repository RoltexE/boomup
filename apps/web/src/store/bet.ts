import { create } from 'zustand';

interface BetState {
  amount: number;
  setAmount: (amount: number) => void;
  increment: () => void;
  decrement: () => void;
}

export const useBet = create<BetState>((set, get) => ({
  amount: 20,
  
  setAmount: (amount: number) => {
    set({ amount: Math.max(10, Math.min(1000, amount)) });
  },
  
  increment: () => {
    const { amount } = get();
    set({ amount: Math.min(amount + 10, 1000) });
  },
  
  decrement: () => {
    const { amount } = get();
    set({ amount: Math.max(amount - 10, 10) });
  },
}));
