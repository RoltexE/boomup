import { Controller, Post, Body, Param, UseGuards, Get, Query, Req } from '@nestjs/common';
import { PositionsService } from './positions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { placePositionSchema, positionQuerySchema } from '@boomup/shared';

@Controller('rounds')
@UseGuards(JwtAuthGuard)
export class PositionsController {
  constructor(private positionsService: PositionsService) {}

  @Post(':id/positions')
  async placePosition(
    @Param('id') roundId: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    const { side, stake } = placePositionSchema.parse(body);
    return this.positionsService.placePosition(roundId, req.user.userId, side, stake);
  }

  @Get('me/positions')
  async getMyPositions(@Query() query: any, @Req() req: any) {
    const { state, page, perPage } = positionQuerySchema.parse(query);
    return this.positionsService.getUserPositions(req.user.userId, state, page, perPage);
  }
}

@Controller('positions')
@UseGuards(JwtAuthGuard)
export class PositionsController2 {
  constructor(private positionsService: PositionsService) {}

  @Post(':id/cashout')
  async cashout(@Param('id') positionId: string, @Req() req: any) {
    return this.positionsService.cashoutPosition(positionId, req.user.userId);
  }
}
