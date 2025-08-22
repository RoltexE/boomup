export type Side = 'UP' | 'DOWN';
export type RoundState = 'COLLECTING' | 'LOCKED' | 'SETTLED' | 'VOID';

export interface MarketDTO {
  id: string;
  symbol: string;
}

export interface RoundDTO {
  id: string;
  marketId: string;
  durationSec: number;
  startAt: string;
  lockAt: string;
  expireAt: string;
  strikePrice?: string;
  expirePrice?: string;
  state: RoundState;
  pools?: { up: string; down: string };
}

export interface PositionDTO {
  id: string;
  roundId: string;
  side: Side;
  stake: string;
  status: 'OPEN' | 'CASHED_OUT' | 'SETTLED' | 'REFUNDED';
  payout?: string;
  cashoutAmt?: string;
  createdAt: string;
}

export interface UserDTO {
  id: string;
  email: string;
  balance: string;
}

export interface WSPrice {
  symbol: string;
  price: number;
  ts: number;
}

export interface WSRoomUpdate {
  round: RoundDTO;
  pools: { up: string; down: string };
  timeLeftMs: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface PlacePositionRequest {
  side: Side;
  stake: number;
}
