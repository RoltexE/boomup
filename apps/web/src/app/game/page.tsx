'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { useGame } from '@/store/game';
import { Header } from '@/components/game/Header';
import { PositionsPanel } from '@/components/game/PositionsPanel';
import { GameInterface } from '@/components/game/GameInterface';
import { Leaderboard } from '@/components/game/Leaderboard';
import { Portfolio } from '@/components/game/Portfolio';

export default function GamePage() {
  const { user, checkAuth } = useAuth();
  const { connect, disconnect, join } = useGame();
  const router = useRouter();
  const [selectedDuration, setSelectedDuration] = useState(15);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    // Connect to WebSocket
    connect();

    // Join the selected duration room
    join('BTCUSDT', selectedDuration);

    return () => {
      disconnect();
    };
  }, [user, router, connect, disconnect, join, selectedDuration]);

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      
      <div className="flex gap-6 p-6 max-w-7xl mx-auto">
        {/* Left Panel - Positions */}
        <div className="w-80 flex-shrink-0">
          <PositionsPanel />
        </div>

        {/* Main Game Interface */}
        <div className="flex-1">
          <GameInterface 
            selectedDuration={selectedDuration}
            onDurationChange={setSelectedDuration}
          />
        </div>

        {/* Right Panel - Portfolio */}
        <div className="w-80 flex-shrink-0">
          <Portfolio />
        </div>
      </div>

      {/* Bottom Section - Leaderboard */}
      <div className="p-6 max-w-7xl mx-auto">
        <Leaderboard />
      </div>
    </div>
  );
}
