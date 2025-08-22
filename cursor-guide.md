# cursor.md — BoomUp UP/DOWN Game (Next.js + NestJS, SQLite, Localhost)
Game Concept & Rules (for Cursor.md intro)

This project is a crypto UP/DOWN prediction game where players bet on whether the price of a cryptocurrency (e.g., BTC/USDT) will move up or down within a very short timeframe (15s, 30s, 60s). It is similar to “binary options” or “turbo trading,” but with a pari-mutuel pool payout system where winners share the losers’ stakes minus a house fee.

🎮 Game Flow

Round Creation

Each market (BTC/USDT) continuously runs short rounds (15s, 30s, 60s).

Each round has 3 phases:

COLLECTING – players can enter bets (e.g., UP or DOWN, stake amount).

LOCKED – 5 seconds before expiry, the round locks. No more bets.

SETTLED – at expiry, the result is calculated and winners are paid.

How Players Participate

A player selects:

Duration: 15s, 30s, or 60s.

Stake: how much to bet (e.g., $20).

Direction: UP or DOWN.

Their position is added to the pool until lock time.

Price Source

At lock time, the system snapshots the strike price.

At expiry, the system snapshots the expiry price.

Prices come from a deterministic price feed (mock feed in dev, Binance later).

Winning Conditions

If expiry > strike → UP wins

If expiry < strike → DOWN wins

If expiry = strike → DRAW → all stakes refunded.

Payout (Pari-mutuel)

Total pool = sum of UP + DOWN stakes.

Winners share the pool proportionally to their stake:

payoutPerUnit = (pool * (1 - houseFee)) / winnersPool
userPayout = stake * payoutPerUnit


Example:

UP pool = $200

DOWN pool = $100

Total pool = $300

If UP wins and house fee = 5%, winners share $285.

A user who staked $20 UP receives: (20 / 200) * 285 = $28.5.

Cash Out (Optional)

During LOCKED phase, a player may cash out early.

Cash-out value depends on current price relative to strike and time remaining.

Leaderboard & History

My Positions: shows active and past bets with profit/loss.

History: all past rounds and outcomes.

Leaderboard: top players ranked by profit over 24h.

🖥️ UI Breakdown

Left Column: "My Positions" – list of active/closed bets with status, time left, and profit.

Center: Price chart with:

Countdown timer.

Participation bar (e.g., 36% DOWN vs 64% UP).

Controls for duration, stake amount, UP/DOWN buttons, and “Cash Out.”

Right/Top Bar: User balance, deposit button.

Bottom Tabs: Positions / History / Leaderboard.

🛠️ Core Principles

Server is authoritative for all timing and price snapshots.

No bets accepted after lock time.

Draws always refund stakes.

Settlement is atomic with DB transactions.

All monetary amounts rounded to 2 decimals.

Fairness: strike/expiry ticks logged with exact timestamp & price.

✅ MVP Scope

One market (BTC/USDT).

15s, 30s, 60s rounds.

Mock price feed (random walk).

Auth (email/password + balance).

Join game, place bets, lock, settle.

WS updates for chart, countdown, pools, and positions.

Payout calculation with 5% house fee.

Simple leaderboard.
> Build a production-grade MVP of a 15s/30s/60s **UP/DOWN price‑prediction** game on BTC/USDT using **Next.js 14 (App Router)**, **NestJS**, **SQLite (Prisma)**, and **WebSockets** — **no Docker**.  
> Architecture: mono‑repo with shared types, deterministic round engine, pari‑mutuel settlement, secure auth (httpOnly cookies), and a clean UI matching the provided screenshot.

---

## 0) Tech decisions (locked)

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS, Zustand (local UI), TanStack Query, Socket.IO client.
- **Backend**: NestJS, Socket.IO Gateway, Prisma ORM (**SQLite**), Zod (DTO validation), Passport (local email/password), JWT in **httpOnly cookies** (access + refresh).
- **Time & price**: rounds aligned to UTC seconds; start with a deterministic **mock price feed**; later you can add Binance.
- **Payout**: **pari‑mutuel** with configurable house fee.
- **Cash‑out**: optional (pricing stub).
- **Lint/Test**: ESLint + Prettier + Vitest; Playwright smoke for one e2e flow.

---

## 1) Monorepo scaffold

```
boomup/
  package.json
  pnpm-workspace.yaml
  .editorconfig
  .env.example
  apps/
    web/        # Next.js
    api/        # NestJS
  packages/
    shared/     # shared types/zod
```

**Workspace** (`pnpm-workspace.yaml`)
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

**Root package.json (scripts)**
```json
{
  "private": true,
  "scripts": {
    "dev": "pnpm -r dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "test": "pnpm -r test",
    "format": "prettier -w ."
  }
}
```

---

## 2) Environment variables (local)

Create `.env` in **root**, plus per‑app overrides if needed.

**.env.example**
```
# Database (Prisma/SQLite)
DATABASE_URL="file:./dev.db"

# JWT
JWT_ACCESS_SECRET=change-me-32bytes-min
JWT_REFRESH_SECRET=change-me-32bytes-min
JWT_ACCESS_TTL=900        # 15m
JWT_REFRESH_TTL=604800    # 7d

# Game
HOUSE_FEE_BPS=500         # 5% (basis points)
ROUND_DURATIONS=15,30,60
LOCK_OFFSET_SEC=5         # collect until T-5s
MARKET_SYMBOL=BTCUSDT

# Web
NEXT_PUBLIC_WS_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_MARKET=BTC/USDT
```

> For local dev, copy `.env.example` → `.env` at repo root.

---

## 3) Database schema (Prisma + SQLite)

`apps/api/prisma/schema.prisma`
```prisma
datasource db { provider = "sqlite"; url = env("DATABASE_URL") }
generator client { provider = "prisma-client-js" }

enum RoundState { COLLECTING LOCKED SETTLED VOID }

model User {
  id        String  @id @default(cuid())
  email     String  @unique
  hash      String
  balance   Decimal @default(0)
  createdAt DateTime @default(now())
  positions Position[]
  txns      Transaction[]
}

model Market {
  id      String @id @default(cuid())
  symbol  String @unique
  rounds  Round[]
}

model Round {
  id           String     @id @default(cuid())
  marketId     String
  market       Market     @relation(fields: [marketId], references: [id])
  durationSec  Int
  startAt      DateTime
  lockAt       DateTime
  expireAt     DateTime
  strikePrice  Decimal?
  expirePrice  Decimal?
  state        RoundState @default(COLLECTING)
  positions    Position[]
  createdAt    DateTime   @default(now())
  @@index([marketId, durationSec, startAt])
}

enum Side { UP DOWN }
enum PositionStatus { OPEN CASHED_OUT SETTLED REFUNDED }

model Position {
  id         String          @id @default(cuid())
  roundId    String
  round      Round           @relation(fields: [roundId], references: [id])
  userId     String
  user       User            @relation(fields: [userId], references: [id])
  side       Side
  stake      Decimal
  cashoutAmt Decimal?
  status     PositionStatus  @default(OPEN)
  payout     Decimal?
  createdAt  DateTime @default(now())
  @@index([roundId, userId])
}

enum TxnType { DEBIT CREDIT REFUND PAYOUT FEE ADJUST }

model Transaction {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  type      TxnType
  amount    Decimal
  refRoundId   String?
  refPositionId String?
  createdAt DateTime @default(now())
}
```

**Acceptance**
- `pnpm prisma migrate dev` (inside `apps/api`) creates `dev.db` in `apps/api/prisma` by default (relative to `schema.prisma`).

---

## 4) Shared types (packages/shared)

`packages/shared/src/types.ts`
```ts
export type Side = 'UP'|'DOWN';
export type RoundState = 'COLLECTING'|'LOCKED'|'SETTLED'|'VOID';

export interface MarketDTO { id:string; symbol:string; }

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
  id: string; roundId: string; side: Side;
  stake: string; status: 'OPEN'|'CASHED_OUT'|'SETTLED'|'REFUNDED';
  payout?: string; cashoutAmt?: string; createdAt: string;
}

export interface WSPrice { symbol: string; price: number; ts: number; }
export interface WSRoomUpdate {
  round: RoundDTO;
  pools: { up: string; down: string };
  timeLeftMs: number;
}
```
Export via `index.ts`, compile with `tsup` or `tsc` (your choice).

---

## 5) Backend (NestJS) — structure & endpoints

### 5.1 Folders
```
apps/api/
  src/
    main.ts
    app.module.ts
    prisma/ PrismaService.ts
    auth/   (local login + jwt cookies)
    users/
    markets/
    price/        # mock price feed + adapter interface
    rounds/
      engine/ round-engine.service.ts  settlement.service.ts
    positions/
    ws/ ws.gateway.ts   # socket.io
    common/ (guards, dto, utils)
  prisma/
    schema.prisma
```

### 5.2 HTTP API (strict contracts)
- `POST /auth/login` `{ email,password }` → sets cookies, returns `{ id,email,balance }`
- `POST /auth/logout`
- `GET /me`
- `GET /markets` → `MarketDTO[]`
- `GET /markets/:symbol/rounds/active?duration=30` → `{ current: RoundDTO, next: RoundDTO }`
- `POST /rounds/:id/positions` `{ side:'UP'|'DOWN', stake:number }`
- `POST /positions/:id/cancel`
- `POST /positions/:id/cashout`
- `GET /me/positions?state=OPEN|HISTORY&page=1&perPage=20`
- `GET /leaderboard?period=24h`

All validated with Zod; money handled with Prisma.Decimal; httpOnly cookies.

### 5.3 WebSocket (Socket.IO, namespace `/game`)
- **Server → client**: `price` (`WSPrice`), `round:update` (`WSRoomUpdate`), `pools:update`, `position:update` (private).
- **Client → server**: `room:join` `{ marketId, durationSec }`, `room:leave`.

### 5.4 Round engine (deterministic)
- Rolling rounds for durations (15/30/60); states: `COLLECTING → LOCKED → SETTLED` (+`VOID` on failure).
- `lockAt = expireAt - LOCK_OFFSET_SEC`.
- Strike/expiry pulled from `PriceService.priceAt(timestamp)` with ±1s grace; otherwise VOID/refund.
- **Pari‑mutuel settlement** (house fee = `HOUSE_FEE_BPS / 10_000`). Draw = refund.

---

## 6) Frontend (Next.js 14)

### 6.1 Folders
```
apps/web/
  src/
    app/
      layout.tsx
      page.tsx             # redirect/login/home
      (auth)/login/page.tsx
      game/page.tsx        # main board
    lib/ queryClient.ts api.ts auth.ts sockets.ts format.ts
    store/ game.ts         # Zustand + sockets
    components/
      ui/ Button Card Input Tabs Badge etc.
      game/
        PriceChart.tsx DurationSelector.tsx AmountStepper.tsx
        UpDownButtons.tsx ParticipationBar.tsx PositionsPanel.tsx
        Portfolio.tsx Leaderboard.tsx
```

### 6.2 UX rules (match screenshot)
- Duration chips: **0:15 / 0:30 / 1:00**.
- Amount stepper with min/max checks.
- **UP/DOWN** disabled in `LOCKED`.
- Left column: **My Positions** with time left + P/L after settlement.
- Tabs under chart: Positions / History / Leaderboard.
- Header: market selector, live quote, **Deposit** button (demo: +1000 USDT).

---

## 7) Security & fairness (local)
- Cookies: `httpOnly`, `SameSite=Lax`, `secure=false` in dev (`true` in prod).
- Authoritative server time via WS `timeLeftMs`.
- Rate limiting for place/cancel; input validation everywhere.
- Log the exact tick used for strike/expiry (timestamp + price).

---

## 8) Testing
- **Unit (Vitest)**: settlement math (draw, winnersPool=0, tiny pool).
- **E2E (Playwright)**: login → join 30s → place UP → settle → payout increases.
- Contract tests: response DTOs validated by shared zod schemas.

---

## 9) Step‑by‑step tasks (T1 → T11)

### T1 — Bootstrap monorepo
- Init repo; add workspace; create `apps/{api,web}` + `packages/shared`.
- Add ESLint/Prettier configs.
- **Done when**: `pnpm dev` runs “hello world” in both apps.

### T2 — Prisma + SQLite
- Implement schema above.
- In `apps/api`: `pnpm prisma generate`, `pnpm prisma migrate dev` (creates `dev.db`).
- Seed default market `BTCUSDT` and a demo user with balance 1000.
- **Done when**: `GET /markets` returns one market.

### T3 — Auth
- Local email/password; password hashed (argon2/bcrypt).
- JWT access+refresh in **httpOnly** cookies; `/me` returns user + balance.
- **Done when**: UI logs in and shows balance.

### T4 — Price service (mock)
- Deterministic random walk tick/1s; keep ring buffer for `priceAt(ts)`.
- **Done when**: WS `price` emits regularly; chart updates live.

### T5 — Round engine
- Create rolling rounds 15/30/60; `COLLECTING → LOCKED → SETTLED` with `LOCK_OFFSET_SEC=5`.
- Capture strike/expiry via `priceAt()`.
- **Done when**: DB shows state transitions automatically.

### T6 — Positions + Pools
- POST place/cancel; update per‑side pools; push `pools:update`.
- **Done when**: participation bar reflects live totals.

### T7 — Settlement math
- Implement pari‑mutuel with house fee; atomic user balance + transactions.
- **Done when**: balances/payouts correct after expiry.

### T8 — Cash‑out (toggle)
- Pricing stub based on distance to strike & time remaining; disable near expiry.
- **Done when**: cash‑out appears in LOCKED and credits `cashoutAmt`.

### T9 — UI polish
- Build all components; responsive, accessible; match screenshot.
- **Done when**: Positions/History/Leaderboard workflows complete.

### T10 — Tests
- Vitest unit for settlement; one Playwright smoke path green.
- **Done when**: `pnpm -r test` passes.

### T11 — Nice‑to‑have
- Add real exchange adapter, multi‑markets, admin pages, KYC/AML stubs.

---

## 10) Code stubs (generate these exactly)

### 10.1 Nest — round-engine.service.ts (skeleton)
```ts
@Injectable()
export class RoundEngineService {
  private readonly tickMs = 1000;
  constructor(
    private prisma: PrismaService,
    private price: PriceService,
    private settlement: SettlementService,
  ) {}
  onModuleInit() {
    const durs = (process.env.ROUND_DURATIONS || '15,30,60').split(',').map(Number);
    const symbol = process.env.MARKET_SYMBOL || 'BTCUSDT';
    durs.forEach(d => setInterval(() => this.step(symbol, d), this.tickMs));
  }
  private async step(symbol: string, durationSec: number) {
    const now = new Date();
    let round = await this.findOrCreateRound(symbol, durationSec, now);
    if (round.state === 'COLLECTING' && now >= round.lockAt) {
      const strike = await this.price.priceAt(round.lockAt);
      round = await this.prisma.round.update({ where: { id: round.id }, data: { state: 'LOCKED', strikePrice: strike } });
    }
    if (round.state === 'LOCKED' && now >= round.expireAt) {
      const finish = await this.price.priceAt(round.expireAt);
      await this.prisma.round.update({ where: { id: round.id }, data: { state: 'SETTLED', expirePrice: finish } });
      await this.settlement.settle(round.id);
    }
  }
  private async findOrCreateRound(symbol: string, durationSec: number, now: Date) {
    const market = await this.prisma.market.findFirstOrThrow({ where: { symbol } });
    const existing = await this.prisma.round.findFirst({
      where: { marketId: market.id, durationSec, expireAt: { gte: now } }, orderBy: { startAt: 'asc' }
    });
    if (existing) return existing;
    const startAt = this.alignStart(now, durationSec);
    const expireAt = new Date(startAt.getTime() + durationSec * 1000);
    const lockAt = new Date(expireAt.getTime() - Number(process.env.LOCK_OFFSET_SEC || 5) * 1000);
    return this.prisma.round.create({ data: { marketId: market.id, durationSec, startAt, lockAt, expireAt } });
  }
  private alignStart(now: Date, durationSec: number) {
    const t = Math.ceil(now.getTime() / (durationSec * 1000)) * durationSec * 1000;
    return new Date(t);
  }
}
```

### 10.2 Nest — settlement.service.ts (skeleton)
```ts
@Injectable()
export class SettlementService {
  private fee = Number(process.env.HOUSE_FEE_BPS || 0) / 10_000;
  constructor(private prisma: PrismaService) {}
  async settle(roundId: string) {
    await this.prisma.$transaction(async (tx) => {
      const r = await tx.round.findUniqueOrThrow({ where: { id: roundId }, include: { positions: true } });
      if (!r.strikePrice || !r.expirePrice) throw new Error('Round prices missing');
      const cmp = (r.expirePrice as any).sub(r.strikePrice as any);
      const result = cmp.eq(0) ? 'DRAW' : (cmp.gt(0) ? 'UP' : 'DOWN');
      const open = r.positions.filter(p => p.status === 'OPEN');
      if (result === 'DRAW') {
        for (const p of open) await this.refund(tx, r.id, p);
        return;
      }
      const sum = (arr: any[]) => arr.reduce((a, p) => a.add(p.stake as any), new (require('@prisma/client/runtime/library')).Decimal(0));
      const ups = open.filter(p => p.side === 'UP'), dns = open.filter(p => p.side === 'DOWN');
      const up = sum(ups), dn = sum(dns), pool = (up as any).add(dn as any);
      const winnersPool = result === 'UP' ? up : dn;
      if ((winnersPool as any).eq(0)) {
        for (const p of open) await tx.position.update({ where: { id: p.id }, data: { status: 'SETTLED', payout: 0 } });
        return;
      }
      const unit = (pool as any).mul(1 - this.fee).div(winnersPool as any);
      for (const p of open) {
        const win = (result === 'UP' && p.side === 'UP') || (result === 'DOWN' && p.side === 'DOWN');
        const payout = win ? (p.stake as any).mul(unit).toDecimalPlaces(2) : 0;
        if (win) await this.credit(tx, r.id, p, payout);
        await tx.position.update({ where: { id: p.id }, data: { status: 'SETTLED', payout } });
      }
    });
  }
  private async refund(tx: any, roundId: string, p: any) {
    await tx.user.update({ where: { id: p.userId }, data: { balance: { increment: p.stake } } });
    await tx.transaction.create({ data: { userId: p.userId, type: 'REFUND', amount: p.stake, refRoundId: roundId, refPositionId: p.id } });
    await tx.position.update({ where: { id: p.id }, data: { status: 'REFUNDED', payout: p.stake } });
  }
  private async credit(tx: any, roundId: string, p: any, amt: any) {
    await tx.user.update({ where: { id: p.userId }, data: { balance: { increment: amt } } });
    await tx.transaction.create({ data: { userId: p.userId, type: 'PAYOUT', amount: amt, refRoundId: roundId, refPositionId: p.id } });
  }
}
```

### 10.3 Next — store/game.ts (skeleton)
```ts
import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import type { WSRoomUpdate, WSPrice } from '@boomup/shared/types';
type Side = 'UP'|'DOWN';
interface GameState {
  price: number | null;
  round?: WSRoomUpdate['round'];
  pools?: WSRoomUpdate['pools'];
  timeLeftMs?: number;
  socket?: Socket;
  connect: () => void;
  join: (marketId: string, durationSec: number) => void;
  place: (roundId: string, side: Side, stake: number) => Promise<void>;
}
export const useGame = create<GameState>((set, get) => ({
  price: null,
  connect() {
    if (get().socket) return;
    const s = io(`${process.env.NEXT_PUBLIC_WS_URL}/game`, { transports: ['websocket'], withCredentials: true });
    s.on('price', (p: WSPrice) => set({ price: p.price }));
    s.on('round:update', (u: WSRoomUpdate) => set({ round: u.round, pools: u.pools, timeLeftMs: u.timeLeftMs }));
    set({ socket: s });
  },
  join(marketId, durationSec) {
    get().socket?.emit('room:join', { marketId, durationSec });
  },
  async place(roundId, side, stake) {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rounds/${roundId}/positions`, {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ side, stake }),
    });
  },
}));
```

---

## 11) Runbook (no Docker)

```bash
# 1) Install
pnpm i

# 2) API: Prisma + dev DB
cd apps/api
pnpm prisma generate
pnpm prisma migrate dev
pnpm dev  # runs Nest on http://localhost:3001

# 3) WEB: Next.js
cd ../web
pnpm dev  # http://localhost:3000

# Root (convenience)
# From repo root, in two terminals:
#   pnpm --filter @boomup/api dev
#   pnpm --filter @boomup/web dev
```

**Seed hint**: create a simple `prisma/seed.ts` that inserts `BTCUSDT` + a test user (email `user@example.com`, password `password`, balance `1000`).

---

## 12) Game rules & scenario (for reference)

- Players choose **UP**/**DOWN**, a **duration (15/30/60s)**, and a **stake** during `COLLECTING`.\
- At `lockAt` the round **locks**; strike price is snapshotted; no more entries.\
- At `expireAt` compare **expiry vs strike**:\
  - Above → **UP** wins; below → **DOWN** wins; equal → **DRAW** (refund).\
- **Pari‑mutuel**: winners share total pool minus house fee. Cash‑out optional during LOCKED.\
- Timestamps & price sourcing are **server‑authoritative**.

---

## 13) Definition of Done (MVP)

- Place positions only during COLLECTING; disabled after LOCK.\
- Engine settles automatically; balances/transactions updated atomically.\
- WS pushes price, countdown, pools, positions; UI matches design.\
- Monetary rounding to 2 decimals; no negative balances.\
- `pnpm -r test` green for unit tests; one Playwright smoke e2e passes.

---

## 14) Nice‑to‑haves

- Real Binance adapter; multi‑market; admin dashboard; KYC/AML stubs; Redis if you later scale WS.

---

**End of `cursor.md`** — Use this file as the master prompt & task list for Cursor.
