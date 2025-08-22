'use client';

import { useGame } from '@/store/game';
import { useEffect, useRef } from 'react';

export function PriceChart() {
  const { price } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const priceHistory = useRef<number[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (price !== null) {
      priceHistory.current.push(price);
      if (priceHistory.current.length > 100) {
        priceHistory.current.shift();
      }
    }
  }, [price]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      const width = canvas.width;
      const height = canvas.height;
      
      // Clear canvas
      ctx.clearRect(0, 0, width, height);
      
      if (priceHistory.current.length < 2) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      // Calculate price range
      const minPrice = Math.min(...priceHistory.current);
      const maxPrice = Math.max(...priceHistory.current);
      const priceRange = maxPrice - minPrice || 1;
      
      // Draw price line
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      priceHistory.current.forEach((price, index) => {
        const x = (index / (priceHistory.current.length - 1)) * width;
        const y = height - ((price - minPrice) / priceRange) * height;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      
      ctx.stroke();
      
      // Fill area under line
      ctx.fillStyle = 'rgba(34, 197, 94, 0.1)';
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
      
      // Draw start flags
      if (priceHistory.current.length > 0) {
        ctx.fillStyle = '#22c55e';
        ctx.font = '12px Arial';
        ctx.fillText('Start', 10, 20);
        ctx.fillText('Start', width - 50, 20);
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [priceHistory.current.length]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={800}
        height={300}
        className="w-full h-64 bg-gray-50 rounded-lg"
      />
      
      {/* Y-axis labels */}
      <div className="absolute right-2 top-2 text-xs text-gray-500">
        <div>76,370</div>
        <div className="mt-16">76,355</div>
      </div>
    </div>
  );
}
