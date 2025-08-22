'use client';

interface ParticipationBarProps {
  pools?: { up: string; down: string };
}

export function ParticipationBar({ pools }: ParticipationBarProps) {
  // Mock data for demo to match screenshot
  const mockPools = {
    up: { percentage: 64, players: 267, amount: 268 },
    down: { percentage: 36, players: 132, amount: 268 }
  };

  const displayPools = pools ? {
    up: { percentage: 64, players: 267, amount: 268 },
    down: { percentage: 36, players: 132, amount: 268 }
  } : mockPools;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex h-12 bg-gray-200 rounded-lg overflow-hidden">
        {/* DOWN section */}
        <div 
          className="bg-red-500 flex items-center justify-center text-white text-sm font-medium transition-all duration-300"
          style={{ width: `${displayPools.down.percentage}%` }}
        >
          <span className="text-center">
            <div>{displayPools.down.percentage}%</div>
            <div className="text-xs">{displayPools.down.players} Players</div>
            <div className="text-xs">${displayPools.down.amount}</div>
          </span>
        </div>
        
        {/* UP section */}
        <div 
          className="bg-green-500 flex items-center justify-center text-white text-sm font-medium transition-all duration-300"
          style={{ width: `${displayPools.up.percentage}%` }}
        >
          <span className="text-center">
            <div>{displayPools.up.percentage}%</div>
            <div className="text-xs">{displayPools.up.players} Players</div>
            <div className="text-xs">${displayPools.up.amount}</div>
          </span>
        </div>
      </div>
    </div>
  );
}
