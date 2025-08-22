'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/store/auth';
import { TrendingUp, TrendingDown, Clock, DollarSign } from 'lucide-react';
import { PositionDTO } from '@boomup/shared';

export function PositionsPanel() {
  const { user } = useAuth();
  const [positions, setPositions] = useState<PositionDTO[]>([]);
  const [activeTab, setActiveTab] = useState<'positions' | 'history'>('positions');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPositions();
  }, [activeTab]);

  const fetchPositions = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/rounds/me/positions?state=${activeTab === 'positions' ? 'OPEN' : 'HISTORY'}`,
        { credentials: 'include' }
      );
      
      if (response.ok) {
        const data = await response.json();
        setPositions(data.positions || []);
      }
    } catch (error) {
      console.error('Error fetching positions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Mock data for demo to match screenshot
  const mockPositions: PositionDTO[] = [
    {
      id: '1',
      roundId: 'round1',
      side: 'UP',
      status: 'OPEN',
      stake: '10',
      payout: undefined,
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      roundId: 'round2',
      side: 'DOWN',
      status: 'SETTLED',
      stake: '10',
      payout: '10.00',
      createdAt: new Date().toISOString()
    },
    {
      id: '3',
      roundId: 'round3',
      side: 'UP',
      status: 'SETTLED',
      stake: '10',
      payout: '10.00',
      createdAt: new Date().toISOString()
    },
    {
      id: '4',
      roundId: 'round4',
      side: 'DOWN',
      status: 'SETTLED',
      stake: '10',
      payout: undefined,
      createdAt: new Date().toISOString()
    },
    {
      id: '5',
      roundId: 'round5',
      side: 'UP',
      status: 'SETTLED',
      stake: '10',
      payout: undefined,
      createdAt: new Date().toISOString()
    }
  ];

  const displayPositions = positions.length > 0 ? positions : mockPositions;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-green-100 text-green-800';
      case 'SETTLED':
        return 'bg-red-100 text-red-800';
      case 'CASHED_OUT':
        return 'bg-yellow-100 text-yellow-800';
      case 'REFUNDED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'Open';
      case 'SETTLED':
        return 'Closed';
      case 'CASHED_OUT':
        return 'Cashed Out';
      case 'REFUNDED':
        return 'Refunded';
      default:
        return status;
    }
  };

  const formatTimeLeft = (createdAt: string) => {
    // For demo purposes, show a random time
    const times = ['0:08', '0:34', '0:15', '0:22', '0:45'];
    return times[Math.floor(Math.random() * times.length)];
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('positions')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'positions'
                ? 'bg-green-100 text-green-700'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Positions
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'history'
                ? 'bg-green-100 text-green-700'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            History
          </button>
        </div>
      </div>

      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading positions...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayPositions.map((position, index) => (
              <div key={position.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {position.side === 'UP' ? (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-600" />
                    )}
                    <span className="text-sm font-medium">BTC/USDT</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(position.status)}`}>
                    {getStatusText(position.status)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                  <div>
                    <p className="text-gray-500">Open 43,561</p>
                    <p className="font-medium">Amount 10 BTC/USDT</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-500">Profits</p>
                    <p className="font-medium">
                      {position.payout ? `$${position.payout}` : 'Calculating..'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      Time Left: {formatTimeLeft(position.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

