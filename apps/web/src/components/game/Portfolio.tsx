'use client';

import { TrendingUp, TrendingDown, DollarSign, Clock } from 'lucide-react';

export function Portfolio() {
  // Mock data for demo
  const mockPortfolio = {
    balance: 125000.00,
    totalProfit: 2500.00,
    openPositions: 3,
    totalStake: 150.00
  };

  const recentTransactions = [
    { type: 'BUY', pair: 'BTC/USDT', amount: 50.00, time: '2 min ago', profit: '+5.20' },
    { type: 'SELL', pair: 'ETH/USDT', amount: 30.00, time: '5 min ago', profit: '-2.10' },
    { type: 'BUY', pair: 'BTC/USDT', amount: 25.00, time: '8 min ago', profit: '+1.80' },
    { type: 'SELL', pair: 'ETH/USDT', amount: 45.00, time: '12 min ago', profit: '+3.40' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Portfolio Header */}
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Portfolio</h3>
      </div>

      {/* Portfolio Summary */}
      <div className="p-4 space-y-4">
        {/* Balance */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total Balance</span>
            <span className="text-2xl font-bold text-gray-900">
              ${mockPortfolio.balance.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm text-gray-600">Total Profit</span>
            <span className={`text-lg font-semibold ${mockPortfolio.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {mockPortfolio.totalProfit >= 0 ? '+' : ''}${mockPortfolio.totalProfit.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{mockPortfolio.openPositions}</div>
            <div className="text-sm text-blue-600">Open Positions</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">${mockPortfolio.totalStake}</div>
            <div className="text-sm text-green-600">Total Stake</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2">
          <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition-colors">
            Deposit
          </button>
          <button className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition-colors">
            Withdraw
          </button>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="border-t border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h4 className="text-sm font-medium text-gray-900">Recent Transactions</h4>
        </div>
        <div className="p-4">
          <div className="space-y-3">
            {recentTransactions.map((tx, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  {tx.type === 'BUY' ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600" />
                  )}
                  <div>
                    <div className="text-sm font-medium text-gray-900">{tx.pair}</div>
                    <div className="text-xs text-gray-500">{tx.time}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">${tx.amount}</div>
                  <div className={`text-xs ${tx.profit.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.profit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
