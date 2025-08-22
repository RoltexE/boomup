import { Module } from '@nestjs/common';
import { RoundEngineService } from './round-engine.service';
import { SettlementService } from './settlement.service';
import { PriceModule } from '../price/price.module';

@Module({
  imports: [PriceModule],
  providers: [RoundEngineService, SettlementService],
  exports: [RoundEngineService, SettlementService],
})
export class RoundsModule {}
