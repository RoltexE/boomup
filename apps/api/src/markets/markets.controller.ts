import { Controller, Get, Param, Query } from '@nestjs/common';
import { MarketsService } from './markets.service';
import { marketSchema, roundQuerySchema } from '@boomup/shared';

@Controller('markets')
export class MarketsController {
  constructor(private marketsService: MarketsService) {}

  @Get()
  async findAll() {
    return this.marketsService.findAll();
  }

  @Get(':symbol/rounds/active')
  async getActiveRounds(@Param() params: any, @Query() query: any) {
    const { symbol } = marketSchema.parse(params);
    const { duration } = roundQuerySchema.parse(query);
    return this.marketsService.getActiveRounds(symbol, duration);
  }
}
