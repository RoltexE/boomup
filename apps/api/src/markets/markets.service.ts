import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MarketDTO, RoundDTO } from '@boomup/shared';

@Injectable()
export class MarketsService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<MarketDTO[]> {
    const markets = await this.prisma.market.findMany();
    return markets.map(market => ({
      id: market.id,
      symbol: market.symbol,
    }));
  }

  async getActiveRounds(symbol: string, duration: number): Promise<{ current: RoundDTO; next: RoundDTO }> {
    const market = await this.prisma.market.findUnique({ where: { symbol } });
    if (!market) throw new Error('Market not found');

    const now = new Date();
    
    const currentRound = await this.prisma.round.findFirst({
      where: {
        marketId: market.id,
        durationSec: duration,
        expireAt: { gte: now },
        startAt: { lte: now },
      },
      include: { positions: true },
    });

    const nextRound = await this.prisma.round.findFirst({
      where: {
        marketId: market.id,
        durationSec: duration,
        startAt: { gt: now },
      },
      include: { positions: true }, // Added include for positions
      orderBy: { startAt: 'asc' },
    });

    const currentRoundDTO = currentRound ? this.mapRoundToDTO(currentRound) : null;
    const nextRoundDTO = nextRound ? this.mapRoundToDTO(nextRound) : null;

    return { current: currentRoundDTO, next: nextRoundDTO };
  }

  private mapRoundToDTO(round: any): RoundDTO {
    // Handle case where positions might be undefined
    const positions = round.positions || [];
    
    const upStake = positions
      .filter((p: any) => p.side === 'UP' && p.status === 'OPEN')
      .reduce((sum: any, p: any) => sum.add(p.stake), new (require('@prisma/client/runtime/library')).Decimal(0));
    
    const downStake = positions
      .filter((p: any) => p.side === 'DOWN' && p.status === 'OPEN')
      .reduce((sum: any, p: any) => sum.add(p.stake), new (require('@prisma/client/runtime/library')).Decimal(0));

    return {
      id: round.id,
      marketId: round.marketId,
      durationSec: round.durationSec,
      startAt: round.startAt.toISOString(),
      lockAt: round.lockAt.toISOString(),
      expireAt: round.expireAt.toISOString(),
      strikePrice: round.strikePrice?.toString(),
      expirePrice: round.expirePrice?.toString(),
      state: round.state,
      pools: {
        up: upStake.toString(),
        down: downStake.toString(),
      },
    };
  }
}
