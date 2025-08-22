import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PriceService } from '../price/price.service';
import { MarketsService } from '../markets/markets.service';
import { WSPrice, WSRoomUpdate } from '@boomup/shared';

@WebSocketGateway({
  namespace: '/game',
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : 'http://localhost:3000',
    credentials: true,
  },
})
export class WsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userRooms = new Map<string, Set<string>>();

  constructor(
    private priceService: PriceService,
    private marketsService: MarketsService,
  ) {
    // Broadcast price updates every second
    setInterval(() => {
      const price = this.priceService.getCurrentPrice();
      const priceData: WSPrice = {
        symbol: 'BTCUSDT',
        price,
        ts: Date.now(),
      };
      this.server.emit('price', priceData);
    }, 1000);

    // Broadcast round updates every second
    setInterval(async () => {
      try {
        const [round15, round30, round60] = await Promise.all([
          this.marketsService.getActiveRounds('BTCUSDT', 15),
          this.marketsService.getActiveRounds('BTCUSDT', 30),
          this.marketsService.getActiveRounds('BTCUSDT', 60),
        ]);

        // Emit to specific duration rooms
        if (round15.current) {
          this.emitRoundUpdate('15', round15.current);
        }
        if (round30.current) {
          this.emitRoundUpdate('30', round30.current);
        }
        if (round60.current) {
          this.emitRoundUpdate('60', round60.current);
        }
      } catch (error) {
        console.error('Error broadcasting round updates:', error);
      }
    }, 1000);
  }

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Clean up user rooms
    this.userRooms.delete(client.id);
  }

  @SubscribeMessage('room:join')
  handleJoinRoom(client: Socket, payload: { marketId: string; durationSec: number }) {
    const roomName = `${payload.marketId}-${payload.durationSec}`;
    client.join(roomName);
    
    // Track user rooms
    if (!this.userRooms.has(client.id)) {
      this.userRooms.set(client.id, new Set());
    }
    this.userRooms.get(client.id)!.add(roomName);
    
    console.log(`Client ${client.id} joined room ${roomName}`);
  }

  @SubscribeMessage('room:leave')
  handleLeaveRoom(client: Socket, payload: { marketId: string; durationSec: number }) {
    const roomName = `${payload.marketId}-${payload.durationSec}`;
    client.leave(roomName);
    
    // Clean up user rooms
    if (this.userRooms.has(client.id)) {
      this.userRooms.get(client.id)!.delete(roomName);
    }
    
    console.log(`Client ${client.id} left room ${roomName}`);
  }

  private emitRoundUpdate(duration: string, round: any) {
    const roomName = `BTCUSDT-${duration}`;
    const timeLeftMs = Math.max(0, new Date(round.expireAt).getTime() - Date.now());
    
    const update: WSRoomUpdate = {
      round,
      pools: round.pools || { up: '0', down: '0' },
      timeLeftMs,
    };
    
    this.server.to(roomName).emit('round:update', update);
  }

  // Method to emit position updates to specific users
  emitPositionUpdate(userId: string, data: any) {
    this.server.emit('position:update', { userId, ...data });
  }
}
