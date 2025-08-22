#!/bin/bash

# Llama 4 Maverick MCP Setup Script
# Author: Yobie Benjamin
# Version: 0.9
# Date: August 1, 2025
#
# This script automates the initial setup of the Llama 4 Maverick MCP server.
# It performs the following tasks:
# 1. Checks for Node.js and npm installation
# 2. Optionally installs Ollama if not present
# 3. Installs project dependencies via npm
# 4. Creates a .env configuration file from the example
# 5. Builds the TypeScript project
# 6. Creates necessary directories (logs)
#
# Usage: ./setup.sh
# Prerequisites: Node.js 18+ installed

echo "🦙 Llama 4 Maverick MCP Server Setup"
echo "===================================="
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Visit: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check for npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm."
    exit 1
fi

echo "✅ npm version: $(npm --version)"

# Check for Ollama
if ! command -v ollama &> /dev/null; then
    echo "⚠️  Ollama is not installed."
    echo "   Would you like to install it? (y/n)"
    read -r response
    if [[ "$response" == "y" ]]; then
        echo "Installing Ollama..."
        curl -fsSL https://ollama.ai/install.sh | sh
    else
        echo "   Please install Ollama manually: https://ollama.ai"
    fi
else
    echo "✅ Ollama is installed"
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo ""
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your configuration."
else
    echo "✅ .env file already exists"
fi

# Build the project
echo ""
echo "🔨 Building project..."
npm run build

# Create logs directory
mkdir -p logs

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your configuration"
echo "2. Pull a Llama model: ollama pull llama3:latest"
echo "3. Start the server: npm start"
echo "4. Add to Claude Desktop configuration (see README.md)"
echo ""
echo "For development mode: npm run dev"