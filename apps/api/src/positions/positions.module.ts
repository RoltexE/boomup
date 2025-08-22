import { Module } from '@nestjs/common';
import { PositionsController, PositionsController2 } from './positions.controller';
import { PositionsService } from './positions.service';

@Module({
  controllers: [PositionsController, PositionsController2],
  providers: [PositionsService],
  exports: [PositionsService],
})
export class PositionsModule {}
