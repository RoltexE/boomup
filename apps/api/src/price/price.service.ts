import { Injectable, OnModuleInit } from '@nestjs/common';
import { WSPrice } from '@boomup/shared';

@Injectable()
export class PriceService implements OnModuleInit {
  private currentPrice = 2953.58;
  private priceHistory: WSPrice[] = [];
  private readonly maxHistorySize = 1000;

  onModuleInit() {
    // Start price updates every second
    setInterval(() => this.updatePrice(), 1000);
  }

  private updatePrice() {
    // Simple random walk for demo
    const change = (Math.random() - 0.5) * 10;
    this.currentPrice = Math.max(0, this.currentPrice + change);
    
    const priceData: WSPrice = {
      symbol: 'BTCUSDT',
      price: this.currentPrice,
      ts: Date.now(),
    };
    
    this.priceHistory.push(priceData);
    
    // Keep only recent history
    if (this.priceHistory.length > this.maxHistorySize) {
      this.priceHistory = this.priceHistory.slice(-this.maxHistorySize);
    }
  }

  getCurrentPrice(): number {
    return this.currentPrice;
  }

  async priceAt(timestamp: Date): Promise<number> {
    const targetTime = timestamp.getTime();
    
    // Find closest price in history
    const closest = this.priceHistory.reduce((prev, curr) => {
      return Math.abs(curr.ts - targetTime) < Math.abs(prev.ts - targetTime) ? curr : prev;
    });
    
    if (closest && Math.abs(closest.ts - targetTime) < 2000) { // 2 second tolerance
      return closest.price;
    }
    
    // Fallback to current price if no history
    return this.currentPrice;
  }

  getPriceHistory(): WSPrice[] {
    return [...this.priceHistory];
  }
}
