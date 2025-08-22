'use client';

import { useGame } from '@/store/game';
import { PriceChart } from './PriceChart';
import { DurationSelector } from './DurationSelector';
import { AmountStepper } from './AmountStepper';
import { UpDownButtons } from './UpDownButtons';
import { ParticipationBar } from './ParticipationBar';

interface GameInterfaceProps {
  selectedDuration: number;
  onDurationChange: (duration: number) => void;
}

export function GameInterface({ selectedDuration, onDurationChange }: GameInterfaceProps) {
  const { price, round, pools, timeLeftMs } = useGame();

  const formatTimeLeft = (ms: number) => {
    if (!ms || ms <= 0) return '0 SECONDS LEFT';
    const seconds = Math.ceil(ms / 1000);
    return `${seconds} SECONDS LEFT`;
  };

  return (
    <div className="space-y-6">
      {/* Top Section - ETH Price and Players */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">ETH</h2>
            <div className="flex items-center space-x-2">
              <span className="text-3xl font-bold text-green-600">
                ${price ? price.toFixed(2) : '2953.58'}
              </span>
              <div className="flex items-center text-green-600">
                <span className="text-sm">+1.59%</span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="space-y-1">
              <p className="text-sm text-gray-800">Kin***** $20</p>
              <p className="text-sm text-gray-800">gia***** $200</p>
              <p className="text-sm text-gray-800">con***** $275</p>
            </div>
          </div>
        </div>
      </div>

      {/* Price Chart */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <PriceChart />
        
        {/* Timer */}
        <div className="text-center mt-4">
          <div className="text-2xl font-bold text-gray-900 bg-gray-100 px-6 py-3 rounded-lg inline-block">
            {formatTimeLeft(timeLeftMs || 0)}
          </div>
        </div>
      </div>

      {/* Participation Bar */}
      <ParticipationBar pools={pools} />

      {/* Game Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          {/* Position Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Position</h3>
            
            {/* Duration Selection */}
            <div className="mb-4">
              <DurationSelector 
                selectedDuration={selectedDuration}
                onDurationChange={onDurationChange}
              />
            </div>

            {/* Amount Stepper */}
            <div className="mb-4">
              <AmountStepper />
            </div>

            {/* Information Box */}
            <div className="bg-gray-100 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-lg text-gray-600">?</span>
                <h3 className="font-semibold text-gray-900">LOREM IPSUM</h3>
              </div>
              <p className="text-sm text-gray-600">
                Eveniet culpa nam earum rerum quia commodi est enim. Corrupti quis quia optio est ullam nulla reprehenderit. Omnis unde quod vero et. Incidunt ut placeat voluptas dolorum dolorum.
              </p>
            </div>
          </div>

          {/* Portfolio Section */}
          <div className="flex items-center justify-between">
            <div className="text-lg font-semibold text-gray-900">
              Portfolio $0.00
            </div>
            <button className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
              CASH OUT
            </button>
          </div>

          {/* UP/DOWN Buttons */}
          <UpDownButtons 
            round={round}
            disabled={!round || round.state !== 'COLLECTING'}
          />
        </div>
      </div>
    </div>
  );
}
