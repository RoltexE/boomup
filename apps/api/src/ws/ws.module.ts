import { Module } from '@nestjs/common';
import { WsGateway } from './ws.gateway';
import { PriceModule } from '../price/price.module';
import { MarketsModule } from '../markets/markets.module';

@Module({
  imports: [PriceModule, MarketsModule],
  providers: [WsGateway],
})
export class WsModule {}
