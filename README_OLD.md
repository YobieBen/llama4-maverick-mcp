# 🦙 Llama 4 Maverick MCP Server

A comprehensive Model Context Protocol (MCP) server that enables seamless integration of Llama models with Claude Desktop and other MCP-compatible clients. This server provides a bridge between local Llama models and AI assistants, enabling powerful tool use, function calling, and enhanced capabilities.

## 📚 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Requirements](#-system-requirements)
- [Complete Installation Guide](#-complete-installation-guide)
- [Configuration Deep Dive](#-configuration-deep-dive)
- [Usage & Experimentation Guide](#-usage--experimentation-guide)
- [Available Tools](#-available-tools)
- [Prompt Engineering](#-prompt-engineering)
- [Advanced Features](#-advanced-features)
- [Troubleshooting](#-troubleshooting)
- [Performance Optimization](#-performance-optimization)
- [Security Best Practices](#-security-best-practices)
- [API Reference](#-api-reference)
- [Contributing](#-contributing)

## 🎯 Overview

The Llama 4 Maverick MCP Server transforms your local Llama installation into a powerful backend service that can be accessed through MCP-compatible clients. This enables you to:

- **Leverage Local Computing**: Run Llama models on your own hardware without cloud dependencies
- **Enhanced Capabilities**: Add tools, function calling, and structured outputs to Llama
- **Seamless Integration**: Use Llama models within Claude Desktop or custom applications
- **Experiment Freely**: Test different models, parameters, and configurations
- **Build Custom Tools**: Extend functionality with your own tools and prompts

### How It Works

```mermaid
graph LR
    A[Claude Desktop] -->|MCP Protocol| B[MCP Server]
    B --> C[Llama Service]
    C --> D[Ollama/Llama Model]
    B --> E[Tools & Functions]
    B --> F[Prompts & Resources]
    E --> G[Code Execution]
    E --> H[File System]
    E --> I[Web Search]
```

## 🚀 Key Features

### Core Capabilities
- ✅ **Multiple Llama Model Support**: Works with any Ollama-compatible model
- ✅ **Real-time Streaming**: Stream responses for better user experience
- ✅ **Function Calling**: Native tool use and function execution
- ✅ **Rich Tool Ecosystem**: 10+ built-in tools ready to use
- ✅ **Prompt Templates**: Pre-configured prompts for common tasks
- ✅ **Resource Management**: Access documentation and examples
- ✅ **Comprehensive Logging**: Detailed logs for debugging and monitoring
- ✅ **Error Recovery**: Robust error handling and fallback mechanisms

### Experimental Features
- 🧪 **Multi-modal Support**: Ready for vision models (Llama 4 Vision)
- 🧪 **Custom Model Parameters**: Fine-tune generation settings
- 🧪 **Memory Management**: Context window optimization
- 🧪 **Parallel Processing**: Handle multiple requests concurrently

## 💻 System Requirements

### Minimum Requirements
- **OS**: macOS 10.15+, Windows 10+, Ubuntu 20.04+
- **CPU**: 4 cores (8 threads recommended)
- **RAM**: 8GB (16GB recommended for larger models)
- **Storage**: 10GB free space for models
- **Node.js**: Version 18.0.0 or higher
- **Network**: Stable internet for initial model download

### Recommended Setup for Experimentation
- **CPU**: Apple Silicon M1/M2/M3 or Intel i7/AMD Ryzen 7
- **RAM**: 32GB for running 13B+ parameter models
- **GPU**: NVIDIA GPU with 8GB+ VRAM (optional, for acceleration)
- **Storage**: SSD with 50GB+ free space

## 📦 Complete Installation Guide

### Step 1: Prerequisites Installation

#### 1.1 Install Node.js

**macOS (using Homebrew):**
```bash
brew install node
```

**Windows (using Chocolatey):**
```powershell
choco install nodejs
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verify installation:**
```bash
node --version  # Should show v18.0.0 or higher
npm --version   # Should show v9.0.0 or higher
```

#### 1.2 Install Ollama

**macOS:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

**Windows:**
Download and run the installer from [https://ollama.ai/download/windows](https://ollama.ai/download/windows)

**Linux:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

**Verify Ollama installation:**
```bash
ollama --version
```

### Step 2: Install Llama Models

#### 2.1 Available Models for Experimentation

```bash
# Small models (good for testing, 7B parameters)
ollama pull llama2:7b
ollama pull codellama:7b
ollama pull mistral:7b

# Medium models (better quality, 13B parameters)
ollama pull llama2:13b
ollama pull codellama:13b

# Large models (best quality, 70B parameters - requires significant RAM)
ollama pull llama2:70b

# Latest models (if available)
ollama pull llama3:latest
ollama pull llama3.1:latest

# Custom/Fine-tuned models
ollama pull your-custom-model:latest
```

#### 2.2 Model Selection Guide

| Model | Size | RAM Required | Use Case | Response Quality |
|-------|------|--------------|----------|-----------------|
| llama2:7b | 4GB | 8GB | Quick responses, testing | Good |
| llama2:13b | 8GB | 16GB | Balanced performance | Better |
| codellama:7b | 4GB | 8GB | Code generation | Specialized |
| llama2:70b | 40GB | 48GB+ | Best quality | Excellent |
| mistral:7b | 4GB | 8GB | General purpose | Very Good |

### Step 3: MCP Server Installation

#### 3.1 Clone and Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/llama4-maverick-mcp.git
cd llama4-maverick-mcp

# Or if you have the files locally
cd /Users/yobie_benjamin/Fynex_ledger_module/fynex-agentic/llama4-maverick-mcp

# Run the automated setup
chmod +x setup.sh
./setup.sh
```

#### 3.2 Manual Setup (Alternative)

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Build the TypeScript project
npm run build

# Create necessary directories
mkdir -p logs
mkdir -p cache
mkdir -p temp
```

### Step 4: Configuration

#### 4.1 Basic Configuration

Edit `.env` file:
```bash
nano .env  # or use your preferred editor
```

**Essential settings:**
```env
# Model Selection (IMPORTANT - must match your pulled model)
LLAMA_MODEL_NAME=llama2:7b  # Change to your model

# Ollama Connection
LLAMA_API_URL=http://localhost:11434

# Server Settings
MCP_SERVER_PORT=3000
MCP_LOG_LEVEL=info  # debug for troubleshooting

# Performance Tuning
MAX_CONTEXT_LENGTH=4096  # Adjust based on model
REQUEST_TIMEOUT_MS=60000  # Increase for larger models
```

#### 4.2 Advanced Configuration for Experiments

```env
# Model Parameters (experiment with these)
TEMPERATURE=0.7        # 0.1-2.0: Lower = focused, Higher = creative
TOP_P=0.9             # 0.1-1.0: Nucleus sampling threshold
TOP_K=40              # 1-100: Vocabulary filtering
REPEAT_PENALTY=1.1    # 1.0-2.0: Reduce repetition
SEED=42               # Fixed seed for reproducible outputs

# Feature Flags
ENABLE_STREAMING=true        # Real-time response streaming
ENABLE_FUNCTION_CALLING=true # Tool use capability
ENABLE_CODE_EXECUTION=false  # Security: Enable carefully
ENABLE_VISION=false          # For multimodal models

# Performance
MAX_CONCURRENT_REQUESTS=5   # Parallel request handling
CACHE_TTL=3600              # Response cache (seconds)
CACHE_ENABLED=true          # Enable response caching

# Security
MCP_ENABLE_AUTH=false       # Authentication for production
MCP_API_KEY=your-secret-key
FILE_SYSTEM_BASE_PATH=/path/to/safe/directory
```

### Step 5: Integration with Claude Desktop

#### 5.1 Locate Claude Configuration

**macOS:**
```bash
open ~/Library/Application\ Support/Claude/
```

**Windows:**
```powershell
explorer %APPDATA%\Claude\
```

**Linux:**
```bash
xdg-open ~/.config/Claude/
```

#### 5.2 Edit Configuration File

Edit `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "llama-local": {
      "command": "node",
      "args": [
        "/absolute/path/to/llama4-maverick-mcp/dist/index.js"
      ],
      "env": {
        "LLAMA_MODEL_NAME": "llama2:7b",
        "MCP_LOG_LEVEL": "info"
      }
    }
  }
}
```

**Multiple Model Configuration:**
```json
{
  "mcpServers": {
    "llama-7b": {
      "command": "node",
      "args": ["/path/to/mcp/dist/index.js"],
      "env": {
        "LLAMA_MODEL_NAME": "llama2:7b",
        "TEMPERATURE": "0.7"
      }
    },
    "llama-13b": {
      "command": "node",
      "args": ["/path/to/mcp/dist/index.js"],
      "env": {
        "LLAMA_MODEL_NAME": "llama2:13b",
        "TEMPERATURE": "0.5",
        "MCP_SERVER_PORT": "3001"
      }
    },
    "codellama": {
      "command": "node",
      "args": ["/path/to/mcp/dist/index.js"],
      "env": {
        "LLAMA_MODEL_NAME": "codellama:7b",
        "MCP_SERVER_PORT": "3002"
      }
    }
  }
}
```

#### 5.3 Restart Claude Desktop

1. Completely quit Claude Desktop
2. Start Ollama if not running: `ollama serve`
3. Restart Claude Desktop
4. Look for "MCP" indicator in Claude's interface

## 🧪 Usage & Experimentation Guide

### Basic Usage Examples

#### 1. Testing Connection
Once integrated, try these in Claude:
```
"Can you check if the Llama MCP server is working?"
"What tools are available through the MCP server?"
"Show me the current system information from the MCP server"
```

#### 2. Using Tools
```
"Search the web for recent AI developments"
"Calculate the factorial of 12"
"What's the current date and time?"
"Read the file at ./test.txt"
```

#### 3. Code Generation
```
"Generate a Python function to sort a list"
"Review this code for security issues: [paste code]"
"Optimize this SQL query: [paste query]"
```

### Advanced Experimentation

#### Experiment 1: Model Comparison

Create different configurations for multiple models and compare outputs:

```bash
# Terminal 1: Run 7B model
LLAMA_MODEL_NAME=llama2:7b npm start

# Terminal 2: Run 13B model
LLAMA_MODEL_NAME=llama2:13b MCP_SERVER_PORT=3001 npm start
```

Test with identical prompts to compare quality and speed.

#### Experiment 2: Parameter Tuning

Test different temperature settings:
```javascript
// Low temperature (0.1-0.3): Focused, deterministic
TEMPERATURE=0.2 npm start

// Medium temperature (0.5-0.7): Balanced
TEMPERATURE=0.6 npm start

// High temperature (0.8-1.5): Creative, varied
TEMPERATURE=1.2 npm start
```

#### Experiment 3: Custom Tools

Create your own tool in `src/tools/custom-tool.ts`:
```typescript
export class CustomTool {
  async execute(args: any): Promise<any> {
    // Your custom logic here
    return { result: "Custom tool output" };
  }
}
```

Register it in `tool-manager.ts`:
```typescript
this.registerTool({
  name: 'custom_tool',
  description: 'My custom tool',
  inputSchema: z.object({
    input: z.string()
  }),
  execute: async (args) => this.customTool.execute(args)
});
```

#### Experiment 4: Prompt Engineering

Create specialized prompts in `src/prompts/`:
```typescript
this.registerPrompt({
  name: 'experiment_prompt',
  description: 'Experimental prompt for testing',
  template: `You are an expert in {{domain}}.
  
Task: {{task}}
Context: {{context}}
  
Provide a detailed response considering:
1. Technical accuracy
2. Practical applicability
3. Potential limitations`
});
```

### Performance Testing

#### Benchmarking Script

Create `benchmark.js`:
```javascript
const axios = require('axios');

async function benchmark() {
  const prompts = [
    "Explain quantum computing",
    "Write a Python function",
    "Solve this math problem: 24 * 37"
  ];
  
  for (const prompt of prompts) {
    const start = Date.now();
    await queryMCP(prompt);
    const duration = Date.now() - start;
    console.log(`Prompt: "${prompt}" - Time: ${duration}ms`);
  }
}

async function queryMCP(prompt) {
  // Your MCP query logic here
}

benchmark();
```

### Monitoring & Debugging

#### 1. Enable Debug Logging
```bash
MCP_LOG_LEVEL=debug npm start
```

#### 2. Monitor Logs
```bash
# Real-time log monitoring
tail -f logs/combined.log

# Filter for errors
grep ERROR logs/combined.log

# Watch specific operations
tail -f logs/combined.log | grep "tool execution"
```

#### 3. Performance Monitoring
```bash
# Monitor resource usage
htop  # or top

# Monitor Ollama
ollama ps  # Show running models
ollama list  # List available models
```

## 🛠️ Available Tools

### Complete Tool Reference

| Tool | Description | Parameters | Example Usage |
|------|-------------|------------|---------------|
| `web_search` | Search the web | `query`, `maxResults` | "Search for machine learning papers" |
| `execute_code` | Run code safely | `language`, `code`, `timeout` | "Run this Python script" |
| `read_file` | Read file contents | `path`, `encoding` | "Read config.json" |
| `write_file` | Write to files | `path`, `content` | "Save this to output.txt" |
| `list_files` | List directory | `path`, `recursive` | "List all files in ./src" |
| `calculate` | Math operations | `expression` | "Calculate 15% of 2500" |
| `datetime` | Date/time ops | `operation`, `format` | "What day is it in 30 days?" |
| `database_query` | SQL queries | `query`, `parameters` | "Query the users table" |
| `http_request` | API calls | `url`, `method`, `headers` | "GET https://api.example.com" |
| `json_parse` | Parse JSON | `data`, `path` | "Extract the 'name' field" |

### Tool Usage Examples

#### Web Search Tool
```javascript
{
  "tool": "web_search",
  "arguments": {
    "query": "latest developments in LLM optimization",
    "maxResults": 10
  }
}
```

#### Code Execution Tool
```javascript
{
  "tool": "execute_code",
  "arguments": {
    "language": "python",
    "code": "import numpy as np\nprint(np.random.rand(5))",
    "timeout": 5000
  }
}
```

#### File Operations
```javascript
// Read
{
  "tool": "read_file",
  "arguments": {
    "path": "./data/config.json",
    "encoding": "utf8"
  }
}

// Write
{
  "tool": "write_file",
  "arguments": {
    "path": "./output/results.txt",
    "content": "Experiment results:\n..."
  }
}

// List
{
  "tool": "list_files",
  "arguments": {
    "path": "./src",
    "recursive": true
  }
}
```

## 📝 Prompt Engineering

### Available Prompt Templates

| Template | Purpose | Key Parameters |
|----------|---------|----------------|
| `code_review` | Analyze code quality | `code`, `language` |
| `explain_code` | Explain code logic | `code` |
| `generate_docs` | Create documentation | `code`, `style` |
| `optimize_code` | Improve performance | `code`, `target` |
| `debug_error` | Debug issues | `error`, `code`, `context` |
| `generate_tests` | Create unit tests | `code`, `framework` |
| `sql_query` | Generate SQL | `description`, `schema` |
| `api_design` | Design REST APIs | `requirements`, `style` |

### Custom Prompt Creation

Add your own prompts to experiment with different approaches:

```typescript
// In src/prompts/custom-prompts.ts
export const customPrompts = [
  {
    name: 'chain_of_thought',
    template: `Let's solve this step by step.
    
Problem: {{problem}}

Step 1: Understand the requirements
[Your analysis]

Step 2: Break down the problem
[Components]

Step 3: Develop solution
[Implementation]

Step 4: Verify and optimize
[Validation]`
  },
  {
    name: 'few_shot_learning',
    template: `Learn from these examples:
    
Example 1: {{example1}}
Output: {{output1}}

Example 2: {{example2}}
Output: {{output2}}

Now apply to: {{input}}`
  }
];
```

## 🚀 Advanced Features

### 1. Streaming Responses

Enable real-time streaming for better UX:
```env
ENABLE_STREAMING=true
```

Monitor streaming in your code:
```javascript
llamaService.on('token', (token) => {
  process.stdout.write(token);
});
```

### 2. Context Management

Optimize context window usage:
```typescript
// Configure in .env
MAX_CONTEXT_LENGTH=8192  # For models supporting larger contexts

// Implement context truncation
function truncateContext(messages, maxTokens) {
  // Keep most recent messages within token limit
  return messages.slice(-maxTokens);
}
```

### 3. Caching Strategy

Implement response caching for repeated queries:
```env
CACHE_ENABLED=true
CACHE_TTL=3600  # 1 hour
CACHE_MAX_SIZE=100  # Maximum cached responses
```

### 4. Load Balancing

Run multiple instances for high throughput:
```bash
# Instance 1
PORT=3000 LLAMA_MODEL_NAME=llama2:7b npm start

# Instance 2  
PORT=3001 LLAMA_MODEL_NAME=llama2:7b npm start

# Use a load balancer (nginx) to distribute requests
```

### 5. Custom Model Integration

Add support for custom/fine-tuned models:

1. Create your modelfile:
```dockerfile
# Modelfile
FROM llama2:7b
PARAMETER temperature 0.7
PARAMETER top_p 0.9
SYSTEM "You are a specialized assistant for scientific research."
```

2. Create the model:
```bash
ollama create my-custom-model -f Modelfile
```

3. Use in MCP:
```env
LLAMA_MODEL_NAME=my-custom-model:latest
```

## 🔧 Troubleshooting

### Common Issues and Solutions

#### Issue 1: "Model not found"
```bash
# Check available models
ollama list

# Pull the model
ollama pull llama2:7b

# Verify model name in .env matches exactly
```

#### Issue 2: "Connection refused"
```bash
# Ensure Ollama is running
ollama serve

# Check Ollama is listening
curl http://localhost:11434/api/tags

# Verify LLAMA_API_URL in .env
```

#### Issue 3: "Out of memory"
```bash
# Use a smaller model
LLAMA_MODEL_NAME=llama2:7b npm start

# Reduce context length
MAX_CONTEXT_LENGTH=2048 npm start

# Limit concurrent requests
MAX_CONCURRENT_REQUESTS=1 npm start
```

#### Issue 4: "Slow responses"
```bash
# Enable GPU acceleration (if available)
ollama serve --gpu

# Use smaller model
# Reduce token generation limit
# Enable caching
```

#### Issue 5: "MCP not showing in Claude"
1. Verify config file path is correct
2. Use absolute paths in configuration
3. Check logs: `tail -f logs/combined.log`
4. Restart Claude Desktop completely
5. Test with simple config first

### Debug Commands

```bash
# Test Ollama connection
curl http://localhost:11434/api/generate -d '{
  "model": "llama2:7b",
  "prompt": "Hello"
}'

# Check MCP server health
curl http://localhost:3000/health

# View detailed logs
MCP_LOG_LEVEL=debug npm start 2>&1 | tee debug.log

# Monitor system resources
watch -n 1 'ollama ps && echo "---" && ps aux | grep node'
```

## ⚡ Performance Optimization

### Model-Specific Optimizations

#### For 7B Models
```env
TEMPERATURE=0.7
TOP_K=40
MAX_CONTEXT_LENGTH=4096
REQUEST_TIMEOUT_MS=30000
```

#### For 13B Models
```env
TEMPERATURE=0.6
TOP_K=50
MAX_CONTEXT_LENGTH=4096
REQUEST_TIMEOUT_MS=60000
```

#### For 70B Models
```env
TEMPERATURE=0.5
TOP_K=30
MAX_CONTEXT_LENGTH=2048
REQUEST_TIMEOUT_MS=120000
```

### System Optimizations

#### 1. CPU Optimization
```bash
# Use all CPU cores
export OLLAMA_NUM_THREADS=$(nproc)

# For Apple Silicon
export OLLAMA_NUM_THREADS=$(sysctl -n hw.ncpu)
```

#### 2. Memory Management
```bash
# Increase Node.js memory limit
node --max-old-space-size=8192 dist/index.js

# Monitor memory usage
watch -n 1 free -h
```

#### 3. Disk I/O Optimization
```bash
# Use SSD for model storage
mkdir -p /ssd/ollama/models
export OLLAMA_MODELS=/ssd/ollama/models
```

### Benchmarking Tools

Create `performance-test.js`:
```javascript
const { performance } = require('perf_hooks');

async function measureLatency(prompt, iterations = 10) {
  const latencies = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    await queryModel(prompt);
    const end = performance.now();
    latencies.push(end - start);
  }
  
  const avg = latencies.reduce((a, b) => a + b) / latencies.length;
  const min = Math.min(...latencies);
  const max = Math.max(...latencies);
  
  console.log(`Average: ${avg}ms, Min: ${min}ms, Max: ${max}ms`);
}
```

## 🔒 Security Best Practices

### 1. Sandboxing Code Execution
```env
# Disable by default
ENABLE_CODE_EXECUTION=false

# If enabled, use restricted environment
CODE_EXECUTION_TIMEOUT=5000
CODE_EXECUTION_MAX_MEMORY=100MB
```

### 2. File System Protection
```env
# Restrict file access to specific directory
FILE_SYSTEM_BASE_PATH=/home/user/safe-directory
FILE_SYSTEM_READONLY=false
```

### 3. API Security
```env
# Enable authentication
MCP_ENABLE_AUTH=true
MCP_API_KEY=generate-strong-key-here

# Rate limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=60000
```

### 4. Input Validation
```typescript
// All inputs are validated with Zod schemas
const schema = z.object({
  prompt: z.string().max(10000),
  temperature: z.number().min(0).max(2)
});
```

### 5. Secure Configuration
```bash
# Use environment variables for secrets
export MCP_API_KEY=$(cat /secure/location/api-key)

# Restrict file permissions
chmod 600 .env
chmod 700 dist/
```

## 📊 Monitoring & Analytics

### Setting Up Monitoring

#### 1. Prometheus Metrics
```typescript
// Add to src/monitoring/metrics.ts
import { register, Counter, Histogram } from 'prom-client';

export const requestCounter = new Counter({
  name: 'mcp_requests_total',
  help: 'Total number of MCP requests'
});

export const requestDuration = new Histogram({
  name: 'mcp_request_duration_seconds',
  help: 'MCP request duration'
});
```

#### 2. Health Checks
```typescript
// Add health endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    model: LLAMA_MODEL_NAME,
    uptime: process.uptime()
  });
});
```

#### 3. Logging Analytics
```bash
# Parse logs for metrics
grep "tool execution" logs/*.log | wc -l  # Tool usage count
grep "ERROR" logs/*.log | tail -20        # Recent errors
awk '/response time/ {sum+=$5; count++} END {print sum/count}' logs/*.log  # Avg response time
```

## 📚 API Reference

### MCP Protocol Endpoints

#### `/tools` - List Available Tools
```typescript
interface ToolsResponse {
  tools: Array<{
    name: string;
    description: string;
    inputSchema: JSONSchema;
  }>;
}
```

#### `/prompts` - List Available Prompts
```typescript
interface PromptsResponse {
  prompts: Array<{
    name: string;
    description: string;
    arguments: Array<{
      name: string;
      required: boolean;
    }>;
  }>;
}
```

#### `/resources` - List Available Resources
```typescript
interface ResourcesResponse {
  resources: Array<{
    uri: string;
    name: string;
    description: string;
    mimeType: string;
  }>;
}
```

#### `/completion` - Generate Completion
```typescript
interface CompletionRequest {
  prompt?: string;
  messages?: Message[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

interface CompletionResponse {
  completion: string;
  model: string;
  stopReason: 'stop' | 'length' | 'error';
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}
```

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Install development dependencies:
```bash
npm install --save-dev
```

4. Run tests:
```bash
npm test
npm run test:coverage
```

5. Run linting:
```bash
npm run lint
npm run format
```

### Adding New Features

#### Adding a New Tool

1. Create tool file in `src/tools/`
2. Implement tool logic
3. Register in `tool-manager.ts`
4. Add tests in `tests/tools/`
5. Update documentation

#### Adding a New Prompt

1. Add to `prompt-manager.ts`
2. Define template and parameters
3. Add examples to documentation
4. Test with various inputs

### Code Style Guide

- Use TypeScript for type safety
- Follow ESLint configuration
- Write comprehensive tests
- Document all public APIs
- Use meaningful variable names
- Add error handling

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- [Anthropic](https://anthropic.com) - MCP Protocol specification
- [Ollama](https://ollama.ai) - Local model hosting
- [Meta AI](https://ai.meta.com) - Llama models
- Community contributors

## 📞 Support & Community

### Getting Help

- **Documentation**: This README and inline code comments
- **Issues**: [GitHub Issues](https://github.com/yourusername/llama4-maverick-mcp/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/llama4-maverick-mcp/discussions)
- **Discord**: [Join our Discord](https://discord.gg/your-invite)

### Reporting Issues

When reporting issues, please include:
1. System information (OS, Node version, Ollama version)
2. Model being used
3. Complete error messages
4. Steps to reproduce
5. Relevant configuration

## 🚀 Roadmap

### Version 1.1 (Current)
- ✅ Basic MCP implementation
- ✅ Ollama integration
- ✅ Core tools
- ✅ Streaming support

### Version 1.2 (Q1 2024)
- [ ] Vision model support
- [ ] Advanced caching
- [ ] Plugin system
- [ ] Web UI for configuration

### Version 1.3 (Q2 2024)
- [ ] Multi-model routing
- [ ] Conversation memory
- [ ] RAG implementation
- [ ] Fine-tuning integration

### Version 2.0 (Future)
- [ ] Distributed processing
- [ ] Model quantization support
- [ ] Advanced monitoring dashboard
- [ ] Enterprise features

## 🎯 Quick Start Checklist

- [ ] Install Node.js 18+
- [ ] Install Ollama
- [ ] Pull a Llama model
- [ ] Clone this repository
- [ ] Run `./setup.sh`
- [ ] Configure `.env`
- [ ] Build with `npm run build`
- [ ] Start with `npm start`
- [ ] Configure Claude Desktop
- [ ] Test integration
- [ ] Experiment with tools
- [ ] Customize for your needs

---

**Made with ❤️ for the AI experimentation community**

**Version**: 1.1.0 | **Last Updated**: November 2024 | **Status**: Production Ready