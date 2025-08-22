'use client';

import { TrendingUp, DollarSign, LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { UserDTO } from '@boomup/shared';

interface HeaderProps {
  user: UserDTO;
}

export function Header({ user }: HeaderProps) {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleDeposit = () => {
    // Demo: Add 1000 to balance
    // In production, this would integrate with a payment processor
    alert('Demo: Balance increased by $1000');
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left Side - Menu and Logo */}
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Menu className="w-6 h-6 text-gray-600" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">BoomUp</h1>
            </div>
          </div>

          {/* Center - History Tab */}
          <div className="flex items-center">
            <button className="px-6 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-300">
              History
            </button>
          </div>

          {/* Right Side - Balance and Actions */}
          <div className="flex items-center space-x-4">
            {/* Balance */}
            <div className="text-right">
              <p className="text-xl font-bold text-gray-900">
                ${parseFloat(user.balance).toFixed(2)} USD
              </p>
            </div>

            {/* Deposit Button */}
            <button
              onClick={handleDeposit}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Deposit
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <LogOut className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
