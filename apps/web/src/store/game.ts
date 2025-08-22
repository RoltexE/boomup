import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { WSRoomUpdate, WSPrice, Side } from '@boomup/shared';

interface GameState {
  price: number | null;
  round?: WSRoomUpdate['round'];
  pools?: WSRoomUpdate['pools'];
  timeLeftMs?: number;
  socket?: Socket;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  join: (marketId: string, durationSec: number) => void;
  leave: (marketId: string, durationSec: number) => void;
  place: (roundId: string, side: Side, stake: number) => Promise<void>;
}

export const useGame = create<GameState>((set, get) => ({
  price: null,
  isConnected: false,

  connect() {
    if (get().socket) return;

    const socket = io(`${process.env.NEXT_PUBLIC_WS_URL}/game`, {
      transports: ['websocket'],
      withCredentials: true,
    });

    socket.on('connect', () => {
      set({ isConnected: true });
      console.log('Connected to game server');
    });

    socket.on('disconnect', () => {
      set({ isConnected: false });
      console.log('Disconnected from game server');
    });

    socket.on('price', (data: WSPrice) => {
      set({ price: data.price });
    });

    socket.on('round:update', (data: WSRoomUpdate) => {
      set({
        round: data.round,
        pools: data.pools,
        timeLeftMs: data.timeLeftMs,
      });
    });

    set({ socket });
  },

  disconnect() {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: undefined, isConnected: false });
    }
  },

  join(marketId, durationSec) {
    const { socket } = get();
    if (socket) {
      socket.emit('room:join', { marketId, durationSec });
    }
  },

  leave(marketId, durationSec) {
    const { socket } = get();
    if (socket) {
      socket.emit('room:leave', { marketId, durationSec });
    }
  },

  async place(roundId, side, stake) {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/rounds/${roundId}/positions`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ side, stake }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to place position');
      }

      // Refresh user balance
      const authResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
        credentials: 'include',
      });
      
      if (authResponse.ok) {
        const user = await authResponse.json();
        // Update auth store
        // This would ideally be done through a shared state or event system
      }
    } catch (error) {
      console.error('Error placing position:', error);
      throw error;
    }
  },
}));
