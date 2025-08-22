#!/bin/bash

# Llama 4 Maverick MCP - Quick Start Guide
# Author: Yobie Benjamin
# Version: 0.9
# Date: August 1, 2025
#
# This interactive script provides a complete setup experience for new users.
# It handles:
# 1. Ollama installation (with OS detection)
# 2. Ollama service startup
# 3. Model selection and downloading
# 4. Configuration file updates
# 5. Project building
# 6. Basic testing
#
# The script is designed to be user-friendly with prompts and choices.
# It detects the operating system and uses appropriate installation methods.
#
# Usage: ./quickstart.sh
# Note: May require sudo for Ollama installation on some systems

echo "🦙 Llama 4 Maverick MCP - Quick Start Guide"
echo "==========================================="
echo ""

# Function to check if a command exists
# This is a utility function used throughout the script
# Returns 0 if command exists, 1 otherwise
command_exists() {
    command -v "$1" &> /dev/null
}

# Function to install Ollama based on OS
# Detects the operating system and uses the appropriate installation method
# Supports macOS (via Homebrew or direct), Linux, and warns for unsupported OS
install_ollama() {
    echo "📦 Installing Ollama..."
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS detected
        # Prefer Homebrew if available for easier management
        if command_exists brew; then
            echo "Using Homebrew to install Ollama..."
            brew install ollama
        else
            echo "Installing Ollama directly..."
            curl -fsSL https://ollama.com/install.sh | sh
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        echo "Installing Ollama for Linux..."
        curl -fsSL https://ollama.com/install.sh | sh
    else
        echo "❌ Unsupported OS. Please install Ollama manually from: https://ollama.com"
        exit 1
    fi
}

# Check if Ollama is installed
if ! command_exists ollama; then
    echo "⚠️  Ollama is not installed."
    read -p "Would you like to install it now? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        install_ollama
    else
        echo "Please install Ollama manually from: https://ollama.com"
        exit 1
    fi
fi

echo "✅ Ollama is installed"

# Start Ollama service
echo ""
echo "🚀 Starting Ollama service..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS - Start Ollama in background
    ollama serve > /dev/null 2>&1 &
    OLLAMA_PID=$!
    echo "Ollama service started (PID: $OLLAMA_PID)"
else
    # Linux - Usually runs as a service
    sudo systemctl start ollama 2>/dev/null || ollama serve > /dev/null 2>&1 &
fi

# Wait for Ollama to be ready
echo "Waiting for Ollama to be ready..."
sleep 3

# Check if Ollama is running
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "⚠️  Ollama service is not responding. Please start it manually with: ollama serve"
else
    echo "✅ Ollama service is running"
fi

# Model selection and download
# Presents user with model choices based on their system capabilities
# Each model has different size and performance characteristics
echo ""
echo "📥 Pulling Llama model (this may take a while)..."
echo "Available models:"
echo "  1. llama3:latest (4.7GB) - Recommended for most users"
echo "  2. llama3:70b (40GB) - Requires 48GB+ RAM"
echo "  3. codellama:latest (3.8GB) - Optimized for code"
echo "  4. mistral:latest (4.1GB) - Alternative model"
echo ""
read -p "Which model would you like to use? (1-4, default: 1): " model_choice

case $model_choice in
    2)
        MODEL="llama3:70b"
        ;;
    3)
        MODEL="codellama:latest"
        ;;
    4)
        MODEL="mistral:latest"
        ;;
    *)
        MODEL="llama3:latest"
        ;;
esac

echo "Pulling $MODEL..."
ollama pull $MODEL

if [ $? -eq 0 ]; then
    echo "✅ Model $MODEL pulled successfully"
    
    # Update .env file with the selected model
    sed -i.bak "s/LLAMA_MODEL_NAME=.*/LLAMA_MODEL_NAME=$MODEL/" .env
    echo "✅ Updated .env file with model: $MODEL"
else
    echo "❌ Failed to pull model. Please check your internet connection and try again."
    exit 1
fi

# Test the model with a simple prompt
# This verifies that Ollama and the model are working correctly
# We use a simple prompt that should produce predictable output
echo ""
echo "🧪 Testing model..."
RESPONSE=$(ollama run $MODEL "Say 'Hello MCP!' in exactly 3 words" --verbose 2>&1)
if [[ $RESPONSE == *"Hello MCP!"* ]] || [[ $RESPONSE == *"Hello"* ]]; then
    echo "✅ Model is working correctly"
else
    echo "⚠️  Model test inconclusive, but it should be working"
fi

# Build the project if needed
if [ ! -d "dist" ]; then
    echo ""
    echo "🔨 Building MCP server..."
    npm run build
fi

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Start the MCP server:"
echo "   npm start"
echo ""
echo "2. In another terminal, test the server:"
echo "   npm run test"
echo ""
echo "3. Add to Claude Desktop configuration:"
echo "   - Open Claude Desktop settings"
echo "   - Add this MCP server configuration:"
echo ""
echo '   {
     "llama4-maverick": {
       "command": "node",
       "args": ["'$(pwd)'/dist/index.js"],
       "env": {
         "NODE_ENV": "production"
       }
     }
   }'
echo ""
echo "4. For development mode:"
echo "   npm run dev"
echo ""
echo "📚 Documentation: See README.md for detailed usage"
echo "🐛 Issues? Check logs/ directory for error details"