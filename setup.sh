#!/bin/bash

echo "🚀 Setting up BoomUp Crypto Trading Game..."

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Please install it first:"
    echo "npm install -g pnpm"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "🔧 Creating .env file..."
    cp env.example .env
    echo "✅ .env file created. Please edit it with your configuration."
else
    echo "✅ .env file already exists."
fi

# Set up database
echo "🗄️ Setting up database..."
cd apps/api

# Generate Prisma client
echo "🔧 Generating Prisma client..."
pnpm prisma generate

# Run migrations
echo "🔧 Running database migrations..."
pnpm prisma migrate dev --name init

# Seed database
echo "🌱 Seeding database..."
pnpm prisma db seed

cd ../..

echo ""
echo "🎉 Setup complete! You can now start the development servers:"
echo ""
echo "Terminal 1 (API):"
echo "  cd apps/api && pnpm dev"
echo ""
echo "Terminal 2 (Web):"
echo "  cd apps/web && pnpm dev"
echo ""
echo "Then open http://localhost:3000 in your browser"
echo "Login with: user@example.com / password"
echo ""
echo "Happy trading! 🚀📈"
