import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettlementService {
  private fee = Number(process.env.HOUSE_FEE_BPS || 0) / 10_000;

  constructor(private prisma: PrismaService) {}

  async settle(roundId: string) {
    await this.prisma.$transaction(async (tx) => {
      const r = await tx.round.findUniqueOrThrow({
        where: { id: roundId },
        include: { positions: true },
      });

      if (!r.strikePrice || !r.expirePrice) {
        throw new Error('Round prices missing');
      }

      const cmp = (r.expirePrice as any).sub(r.strikePrice as any);
      const result = cmp.eq(0) ? 'DRAW' : cmp.gt(0) ? 'UP' : 'DOWN';
      const open = r.positions.filter((p) => p.status === 'OPEN');

      if (result === 'DRAW') {
        for (const p of open) {
          await this.refund(tx, r.id, p);
        }
        return;
      }

      const sum = (arr: any[]) =>
        arr.reduce(
          (a, p) => a.add(p.stake as any),
          new (require('@prisma/client/runtime/library')).Decimal(0),
        );

      const ups = open.filter((p) => p.side === 'UP');
      const dns = open.filter((p) => p.side === 'DOWN');
      const up = sum(ups);
      const dn = sum(dns);
      const pool = (up as any).add(dn as any);
      const winnersPool = result === 'UP' ? up : dn;

      if ((winnersPool as any).eq(0)) {
        for (const p of open) {
          await tx.position.update({
            where: { id: p.id },
            data: { status: 'SETTLED', payout: 0 },
          });
        }
        return;
      }

      const unit = (pool as any).mul(1 - this.fee).div(winnersPool as any);

      for (const p of open) {
        const win =
          (result === 'UP' && p.side === 'UP') ||
          (result === 'DOWN' && p.side === 'DOWN');
        const payout = win
          ? (p.stake as any).mul(unit).toDecimalPlaces(2)
          : 0;

        if (win) {
          await this.credit(tx, r.id, p, payout);
        }

        await tx.position.update({
          where: { id: p.id },
          data: { status: 'SETTLED', payout },
        });
      }
    });
  }

  private async refund(tx: any, roundId: string, p: any) {
    await tx.user.update({
      where: { id: p.userId },
      data: { balance: { increment: p.stake } },
    });

    await tx.transaction.create({
      data: {
        userId: p.userId,
        type: 'REFUND',
        amount: p.stake,
        refRoundId: roundId,
        refPositionId: p.id,
      },
    });

    await tx.position.update({
      where: { id: p.id },
      data: { status: 'REFUNDED', payout: p.stake },
    });
  }

  private async credit(tx: any, roundId: string, p: any, amt: any) {
    await tx.user.update({
      where: { id: p.userId },
      data: { balance: { increment: amt } },
    });

    await tx.transaction.create({
      data: {
        userId: p.userId,
        type: 'PAYOUT',
        amount: amt,
        refRoundId: roundId,
        refPositionId: p.id,
      },
    });
  }
}
