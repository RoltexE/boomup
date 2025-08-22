'use client';

import { useState } from 'react';
import { Trophy, TrendingUp, TrendingDown } from 'lucide-react';

export function Leaderboard() {
  const [activeTab, setActiveTab] = useState<'positions' | 'history' | 'leaderboard'>('leaderboard');

  // Mock data for demo to match screenshot
  const mockData = [
    { player: 'Kin******', pair: 'BTC/USDT', amount: '102,000', time: '26 Sec' },
    { player: 'Kin******', pair: 'BTC/USDT', amount: '98,500', time: '15 Sec' },
    { player: 'Kin******', pair: 'BTC/USDT', amount: '87,200', time: '45 Sec' },
    { player: 'Kin******', pair: 'BTC/USDT', amount: '76,800', time: '32 Sec' },
    { player: 'Kin******', pair: 'BTC/USDT', amount: '65,400', time: '18 Sec' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('positions')}
          className={`px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'positions'
              ? 'text-gray-700 border-b-2 border-gray-700'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Positions
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'history'
              ? 'text-gray-700 border-b-2 border-gray-700'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          History
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'leaderboard'
              ? 'text-green-600 border-b-2 border-green-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Leaderboard
        </button>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'leaderboard' && (
          <div>
            <div className="space-y-3">
              {mockData.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-900">{item.player}</span>
                    <span className="text-sm text-gray-600">{item.pair}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-900">${item.amount}</span>
                    <span className="text-sm text-gray-600">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'positions' && (
          <div className="text-center py-8">
            <p className="text-gray-500">Positions tab content</p>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="text-center py-8">
            <p className="text-gray-500">History tab content</p>
          </div>
        )}
      </div>
    </div>
  );
}
