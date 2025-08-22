#!/bin/bash

# Llama 4 Maverick MCP Server Startup Script
# Author: Yobie Benjamin
# Version: 0.9
# Date: August 1, 2025
#
# This script provides a convenient way to start the MCP server with health checks.
# It performs the following:
# 1. Checks if the project is built (dist directory exists)
# 2. Verifies Ollama service is running (optional)
# 3. Checks if the configured model is available
# 4. Displays server configuration
# 5. Starts the MCP server
#
# The script will work even without Ollama for testing purposes.
#
# Usage: ./start.sh
# Stop with: Ctrl+C

echo "🦙 Starting Llama 4 Maverick MCP Server"
echo "======================================"
echo ""

# Check if dist directory exists
# The TypeScript project must be compiled before running
if [ ! -d "dist" ]; then
    echo "📦 Building project first..."
    npm run build
    echo ""
fi

# Check if Ollama is running (optional)
# The server can work without Ollama for testing, but full functionality requires it
if command -v ollama &> /dev/null; then
    # Try to connect to Ollama API
    if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
        echo "✅ Ollama service is running"
        
        # Get configured model from .env
        # This extracts the model name from the configuration file
        MODEL=$(grep LLAMA_MODEL_NAME .env | cut -d '=' -f2)
        echo "📋 Using model: $MODEL"
        
        # Check if model is installed
        if ollama list | grep -q "$MODEL"; then
            echo "✅ Model $MODEL is available"
        else
            echo "⚠️  Model $MODEL not found. Pulling it now..."
            ollama pull $MODEL
        fi
    else
        echo "⚠️  Ollama service is not running"
        echo "   Start it with: ollama serve"
        echo "   Continuing without Ollama (limited functionality)..."
    fi
else
    echo "ℹ️  Ollama not installed - running in test mode"
    echo "   Install Ollama for full functionality: https://ollama.com"
fi

echo ""
echo "🚀 Starting MCP Server..."
echo "   Press Ctrl+C to stop"
echo ""
# Display current configuration
# Shows key settings so users know what mode the server is running in
echo "Configuration:"
echo "  Port: $(grep MCP_SERVER_PORT .env | cut -d '=' -f2)"
echo "  Log Level: $(grep MCP_LOG_LEVEL .env | cut -d '=' -f2)"
echo "  Streaming: $(grep ENABLE_STREAMING .env | cut -d '=' -f2)"
echo ""
echo "==============================================="
echo ""

# Start the server
npm start