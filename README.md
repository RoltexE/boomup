# BoomUp - Crypto Trading Game

A real-time cryptocurrency UP/DOWN prediction game built with Next.js 14, NestJS, SQLite, and WebSockets.

## 🎮 Game Concept

BoomUp is a crypto trading game where players bet on whether cryptocurrency prices will go UP or DOWN within short timeframes (15s, 30s, 60s). Players compete in a pari-mutuel system where winners share the losers' stakes minus a house fee.

## 🏗️ Architecture

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS, Zustand
- **Backend**: NestJS, Socket.IO, Prisma ORM, SQLite
- **Real-time**: WebSocket connections for live price updates and game state
- **Database**: SQLite with Prisma for development (easily switchable to PostgreSQL/MySQL)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd boomup
   pnpm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Set up the database**
   ```bash
   cd apps/api
   pnpm prisma generate
   pnpm prisma migrate dev
   pnpm prisma db seed
   ```

4. **Start the development servers**
   ```bash
   # Terminal 1 - API
   pnpm --filter @boomup/api dev
   
   # Terminal 2 - Web
   pnpm --filter @boomup/web dev
   ```

5. **Open your browser**
   - Frontend: http://localhost:3000
   - API: http://localhost:3001
   - Demo login: user@example.com / password

## 🎯 Features

### Core Game Mechanics
- **Real-time rounds**: 15s, 30s, 60s duration options
- **Live price feed**: Mock price service (easily replaceable with real exchange data)
- **Pari-mutuel betting**: Winners share the pool minus house fee
- **Automatic settlement**: Rounds automatically settle at expiry
- **Cash-out option**: Players can cash out during locked phase

### User Experience
- **Responsive design**: Works on desktop and mobile
- **Live updates**: Real-time price charts and countdown timers
- **Position tracking**: View open positions and betting history
- **Leaderboard**: Track top performers
- **Balance management**: Secure user balances and transactions

### Technical Features
- **WebSocket integration**: Real-time game updates
- **JWT authentication**: Secure user sessions with httpOnly cookies
- **Database transactions**: Atomic operations for financial integrity
- **Type safety**: Full TypeScript coverage with shared types
- **Validation**: Zod schemas for API validation

## 🗄️ Database Schema

The game uses a relational schema with:
- **Users**: Authentication and balance management
- **Markets**: Trading pairs (BTC/USDT, ETH/USDT, etc.)
- **Rounds**: Game rounds with timing and price data
- **Positions**: User bets and outcomes
- **Transactions**: Audit trail for all financial operations

## 🔧 Configuration

Key environment variables:
- `DATABASE_URL`: SQLite database path
- `JWT_ACCESS_SECRET`: JWT signing secret
- `HOUSE_FEE_BPS`: House fee in basis points (500 = 5%)
- `ROUND_DURATIONS`: Comma-separated round durations
- `LOCK_OFFSET_SEC`: Seconds before expiry when betting locks

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run specific test suites
pnpm --filter @boomup/api test
pnpm --filter @boomup/web test
```

## 📱 Responsive Design

The game interface is fully responsive and includes:
- Mobile-first design approach
- Touch-friendly controls
- Adaptive layouts for different screen sizes
- Optimized for both desktop and mobile gaming

## 🔒 Security Features

- **JWT tokens**: Stored in httpOnly cookies
- **Password hashing**: bcrypt with salt
- **Input validation**: Zod schemas for all inputs
- **SQL injection protection**: Prisma ORM
- **CORS configuration**: Proper origin restrictions
- **Rate limiting**: Built-in protection against abuse

## 🚀 Production Deployment

### Backend (NestJS)
- Use PostgreSQL/MySQL instead of SQLite
- Set `NODE_ENV=production`
- Configure proper CORS origins
- Use Redis for WebSocket scaling
- Set up proper logging and monitoring

### Frontend (Next.js)
- Build and export static files
- Deploy to CDN or static hosting
- Configure environment variables
- Set up proper error tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For questions or issues:
- Check the documentation
- Review existing issues
- Create a new issue with detailed information

---

**Happy Trading! 🚀📈**
