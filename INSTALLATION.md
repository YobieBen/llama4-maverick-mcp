# 🦙 Llama 4 Maverick MCP - Installation Guide

## Quick Start (5 minutes)

```bash
# 1. Install dependencies and build
npm install && npm run build

# 2. Configure environment
cp .env.example .env

# 3. Run the quick start script
./quickstart.sh

# 4. Start the server
./start.sh
```

## Step-by-Step Installation

### 1. Prerequisites

- **Node.js 18+**: [Download](https://nodejs.org/)
- **npm or yarn**: Comes with Node.js
- **Ollama** (optional but recommended): [Download](https://ollama.com/)

### 2. Install Ollama

#### macOS
```bash
# Using Homebrew
brew install ollama

# Or direct install
curl -fsSL https://ollama.com/install.sh | sh
```

#### Linux
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

#### Windows
Download from: https://ollama.com/download/windows

### 3. Start Ollama Service

```bash
# Start Ollama
ollama serve

# In a new terminal, pull a model
ollama pull llama3:latest
```

### 4. Install MCP Server

```bash
# Clone or navigate to the project
cd llama4-maverick-mcp

# Install dependencies
npm install

# Build the project
npm run build

# Configure environment
cp .env.example .env
# Edit .env file with your preferences
```

### 5. Configure Claude Desktop

Add to your Claude Desktop configuration file:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "llama4-maverick": {
      "command": "node",
      "args": ["/path/to/llama4-maverick-mcp/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

## Testing Your Installation

### 1. Test Ollama
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Test the model
ollama run llama3:latest "Hello, world!"
```

### 2. Test MCP Server
```bash
# Run the test suite
npm test

# Or start the server directly
npm start
```

### 3. Test in Claude Desktop
1. Restart Claude Desktop
2. Check for "llama4-maverick" in the MCP servers list
3. Try using a tool like: "Use the calculate tool to compute 2+2"

## Troubleshooting

### Ollama Not Found
```bash
# Check if Ollama is installed
which ollama

# If not found, install it:
curl -fsSL https://ollama.com/install.sh | sh
```

### Model Not Found
```bash
# List available models
ollama list

# Pull a model
ollama pull llama3:latest
```

### Port Already in Use
```bash
# Change port in .env file
MCP_SERVER_PORT=3001

# Or kill the process using the port
lsof -i :3000
kill -9 <PID>
```

### Permission Denied
```bash
# Make scripts executable
chmod +x setup.sh quickstart.sh start.sh
```

### Memory Issues
- Use smaller models: `ollama pull tinyllama`
- Increase Node.js memory: `NODE_OPTIONS="--max-old-space-size=4096" npm start`

## Development Setup

```bash
# Install dev dependencies
npm install --save-dev

# Run in development mode
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

## Docker Installation (Alternative)

```bash
# Build Docker image
docker build -t llama4-maverick-mcp .

# Run container
docker run -p 3000:3000 \
  -e LLAMA_API_URL=http://host.docker.internal:11434 \
  llama4-maverick-mcp
```

## Verifying Installation

Run this checklist to ensure everything is set up correctly:

```bash
# 1. Check Node.js
node --version  # Should be 18+

# 2. Check Ollama
ollama --version

# 3. Check if Ollama is running
curl http://localhost:11434/api/tags

# 4. Check if model is installed
ollama list | grep llama3

# 5. Check MCP server build
ls -la dist/index.js

# 6. Test MCP server
npm test
```

## Next Steps

1. **Explore Tools**: See [README.md](README.md) for available tools
2. **Configure Models**: Try different models for various use cases
3. **Customize Prompts**: Edit prompts in `src/prompts/`
4. **Add Custom Tools**: Create new tools in `src/tools/`
5. **Monitor Performance**: Check `logs/` directory for insights

## Getting Help

- **Documentation**: [README.md](README.md)
- **Common Issues**: Check Troubleshooting section above
- **Logs**: Check `logs/` directory for detailed error messages
- **Community**: File issues on GitHub

## Success Indicators

You'll know everything is working when:
- ✅ `ollama serve` runs without errors
- ✅ `ollama list` shows your model
- ✅ `npm test` passes all tests
- ✅ Claude Desktop shows "llama4-maverick" as connected
- ✅ You can use tools in Claude Desktop

Happy experimenting with Llama 4 Maverick MCP! 🦙🚀