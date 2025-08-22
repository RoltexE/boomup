import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MarketsModule } from './markets/markets.module';
import { RoundsModule } from './rounds/rounds.module';
import { PositionsModule } from './positions/positions.module';
import { PriceModule } from './price/price.module';
import { WsModule } from './ws/ws.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    MarketsModule,
    RoundsModule,
    PositionsModule,
    PriceModule,
    WsModule,
  ],
})
export class AppModule {}
