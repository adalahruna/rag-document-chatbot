#!/bin/bash
set -e

echo "🚀 RAG Document Chatbot - Setup Script"
echo "========================================"

# Check Python
echo "✓ Checking Python..."
if ! command -v python3 &> /dev/null; then
    echo "✗ Python 3 not found. Install from https://python.org"
    exit 1
fi

# Check Node
echo "✓ Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "✗ Node.js not found. Install from https://nodejs.org"
    exit 1
fi

# Backend setup
echo ""
echo "📦 Setting up backend..."
cd backend

if [ ! -f .env ]; then
    echo "⚠ Creating .env from .env.example"
    cp .env.example .env
    echo "⚠ Please edit backend/.env and add your Gemini API key"
    exit 1
fi

# Create venv if not exists
if [ ! -d "venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate venv
source venv/bin/activate 2>/dev/null || . venv/Scripts/activate

echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

cd ..

# Frontend setup
echo ""
echo "📦 Setting up frontend..."
cd frontend

echo "📦 Installing npm dependencies..."
npm install

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start development:"
echo "  1. Terminal 1 (Backend):"
echo "     cd backend && source venv/bin/activate && python -m uvicorn app:app --reload"
echo ""
echo "  2. Terminal 2 (Frontend):"
echo "     cd frontend && npm run dev"
echo ""
echo "Then open: http://localhost:5173"
