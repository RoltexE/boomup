import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PositionDTO } from '@boomup/shared';

@Injectable()
export class PositionsService {
  constructor(private prisma: PrismaService) {}

  async placePosition(roundId: string, userId: string, side: 'UP' | 'DOWN', stake: number): Promise<PositionDTO> {
    const round = await this.prisma.round.findUnique({
      where: { id: roundId },
      include: { market: true },
    });

    if (!round) {
      throw new BadRequestException('Round not found');
    }

    if (round.state !== 'COLLECTING') {
      throw new BadRequestException('Round is not accepting positions');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.balance.lt(stake)) {
      throw new BadRequestException('Insufficient balance');
    }

    // Deduct stake from user balance
    await this.prisma.user.update({
      where: { id: userId },
      data: { balance: { decrement: stake } },
    });

    // Create transaction record
    await this.prisma.transaction.create({
      data: {
        userId,
        type: 'DEBIT',
        amount: stake,
        refRoundId: roundId,
      },
    });

    // Create position
    const position = await this.prisma.position.create({
      data: {
        roundId,
        userId,
        side,
        stake,
      },
    });

    return this.mapPositionToDTO(position);
  }

  async getUserPositions(userId: string, state?: 'OPEN' | 'HISTORY', page = 1, perPage = 20): Promise<{ positions: PositionDTO[]; total: number }> {
    const where: any = { userId };
    
    if (state === 'OPEN') {
      where.status = 'OPEN';
    } else if (state === 'HISTORY') {
      where.status = { in: ['SETTLED', 'CASHED_OUT', 'REFUNDED'] };
    }

    const [positions, total] = await Promise.all([
      this.prisma.position.findMany({
        where,
        include: { round: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.position.count({ where }),
    ]);

    return {
      positions: positions.map(p => this.mapPositionToDTO(p)),
      total,
    };
  }

  async cashoutPosition(positionId: string, userId: string): Promise<PositionDTO> {
    const position = await this.prisma.position.findFirst({
      where: { id: positionId, userId },
      include: { round: true },
    });

    if (!position) {
      throw new BadRequestException('Position not found');
    }

    if (position.status !== 'OPEN') {
      throw new BadRequestException('Position cannot be cashed out');
    }

    if (position.round.state !== 'LOCKED') {
      throw new BadRequestException('Position can only be cashed out during locked phase');
    }

    // Calculate cashout amount (simplified for MVP)
    const cashoutAmount = position.stake.mul(0.95); // 95% of stake

    // Update position
    const updatedPosition = await this.prisma.position.update({
      where: { id: positionId },
      data: {
        status: 'CASHED_OUT',
        cashoutAmt: cashoutAmount,
      },
    });

    // Credit user
    await this.prisma.user.update({
      where: { id: userId },
      data: { balance: { increment: cashoutAmount } },
    });

    // Create transaction
    await this.prisma.transaction.create({
      data: {
        userId,
        type: 'CREDIT',
        amount: cashoutAmount,
        refPositionId: positionId,
      },
    });

    return this.mapPositionToDTO(updatedPosition);
  }

  private mapPositionToDTO(position: any): PositionDTO {
    return {
      id: position.id,
      roundId: position.roundId,
      side: position.side,
      stake: position.stake.toString(),
      status: position.status,
      payout: position.payout?.toString(),
      cashoutAmt: position.cashoutAmt?.toString(),
      createdAt: position.createdAt.toISOString(),
    };
  }
}
