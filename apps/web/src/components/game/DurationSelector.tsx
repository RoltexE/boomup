'use client';

interface DurationSelectorProps {
  selectedDuration: number;
  onDurationChange: (duration: number) => void;
}

export function DurationSelector({ selectedDuration, onDurationChange }: DurationSelectorProps) {
  const durations = [15, 30];

  return (
    <div>
      <div className="flex space-x-2">
        {durations.map((duration) => (
          <button
            key={duration}
            onClick={() => onDurationChange(duration)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedDuration === duration
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}
          >
            {duration === 15 ? '0:15' : '0:30'}
          </button>
        ))}
      </div>
    </div>
  );
}
