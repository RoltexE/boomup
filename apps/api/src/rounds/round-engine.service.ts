import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PriceService } from '../price/price.service';
import { SettlementService } from './settlement.service';

@Injectable()
export class RoundEngineService implements OnModuleInit {
  private readonly tickMs = 1000;

  constructor(
    private prisma: PrismaService,
    private price: PriceService,
    private settlement: SettlementService,
  ) {}

  onModuleInit() {
    const durs = (process.env.ROUND_DURATIONS || '15,30,60')
      .split(',')
      .map(Number);
    const symbol = process.env.MARKET_SYMBOL || 'BTCUSDT';
    
    durs.forEach((d) => setInterval(() => this.step(symbol, d), this.tickMs));
  }

  private async step(symbol: string, durationSec: number) {
    const now = new Date();
    let round = await this.findOrCreateRound(symbol, durationSec, now);

    if (round.state === 'COLLECTING' && now >= round.lockAt) {
      const strike = await this.price.priceAt(round.lockAt);
      round = await this.prisma.round.update({
        where: { id: round.id },
        data: { state: 'LOCKED', strikePrice: strike },
      });
    }

    if (round.state === 'LOCKED' && now >= round.expireAt) {
      const finish = await this.price.priceAt(round.expireAt);
      await this.prisma.round.update({
        where: { id: round.id },
        data: { state: 'SETTLED', expirePrice: finish },
      });
      await this.settlement.settle(round.id);
    }
  }

  private async findOrCreateRound(symbol: string, durationSec: number, now: Date) {
    const market = await this.prisma.market.findFirstOrThrow({
      where: { symbol },
    });

    const existing = await this.prisma.round.findFirst({
      where: {
        marketId: market.id,
        durationSec,
        expireAt: { gte: now },
      },
      orderBy: { startAt: 'asc' },
    });

    if (existing) return existing;

    const startAt = this.alignStart(now, durationSec);
    const expireAt = new Date(startAt.getTime() + durationSec * 1000);
    const lockAt = new Date(
      expireAt.getTime() - Number(process.env.LOCK_OFFSET_SEC || 5) * 1000,
    );

    return this.prisma.round.create({
      data: {
        marketId: market.id,
        durationSec,
        startAt,
        lockAt,
        expireAt,
      },
    });
  }

  private alignStart(now: Date, durationSec: number) {
    const t =
      Math.ceil(now.getTime() / (durationSec * 1000)) * durationSec * 1000;
    return new Date(t);
  }
}
