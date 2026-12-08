@echo off
setlocal enabledelayedexpansion

echo.
echo 🚀 RAG Document Chatbot - Setup Script
echo ======================================

REM Check Python
echo Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ✗ Python not found. Install from https://python.org
    pause
    exit /b 1
)

REM Check Node
echo Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ✗ Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)

REM Backend setup
echo.
echo 📦 Setting up backend...
cd backend

if not exist .env (
    echo Creating .env from .env.example...
    copy .env.example .env
    echo.
    echo ⚠️ IMPORTANT: Edit backend\.env and add your Gemini API key
    echo Get your key from: https://aistudio.google.com
    pause
    exit /b 1
)

REM Create venv
if not exist venv (
    echo 📦 Creating Python virtual environment...
    python -m venv venv
)

REM Activate venv and install
call venv\Scripts\activate.bat
echo 📦 Installing Python dependencies...
pip install -r requirements.txt

cd ..

REM Frontend setup
echo.
echo 📦 Setting up frontend...
cd frontend

echo 📦 Installing npm dependencies...
call npm install

cd ..

echo.
echo ✅ Setup complete!
echo.
echo To start development:
echo   1. Terminal 1 (Backend):
echo      cd backend
echo      venv\Scripts\activate.bat
echo      python -m uvicorn app:app --reload
echo.
echo   2. Terminal 2 (Frontend):
echo      cd frontend
echo      npm run dev
echo.
echo Then open: http://localhost:5173
echo.
pause
