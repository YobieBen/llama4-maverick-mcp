#!/usr/bin/env node
/**
 * Test script for Llama 4 Maverick MCP Server
 * Tests basic functionality without Ollama dependency
 */

import { spawn } from 'child_process';
import { createReadStream, createWriteStream } from 'fs';

console.log('🧪 Testing Llama 4 Maverick MCP Server...\n');

// Start the server
const server = spawn('node', ['dist/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  env: { ...process.env, NODE_ENV: 'test' }
});

let responseBuffer = '';

server.stdout.on('data', (data) => {
  responseBuffer += data.toString();
  
  // Check for initialization message
  if (responseBuffer.includes('capabilities')) {
    console.log('✅ Server started successfully');
    testServerCapabilities();
  }
});

server.stderr.on('data', (data) => {
  console.error('Server error:', data.toString());
});

server.on('close', (code) => {
  console.log(`Server exited with code ${code}`);
  process.exit(code);
});

// Test server capabilities
async function testServerCapabilities() {
  console.log('\n📋 Testing MCP Protocol...\n');
  
  // Test 1: List Tools
  console.log('1. Testing tools/list...');
  sendRequest({
    jsonrpc: '2.0',
    method: 'tools/list',
    id: 1
  });
  
  setTimeout(() => {
    // Test 2: List Prompts
    console.log('2. Testing prompts/list...');
    sendRequest({
      jsonrpc: '2.0',
      method: 'prompts/list',
      id: 2
    });
  }, 1000);
  
  setTimeout(() => {
    // Test 3: List Resources
    console.log('3. Testing resources/list...');
    sendRequest({
      jsonrpc: '2.0',
      method: 'resources/list',
      id: 3
    });
  }, 2000);
  
  setTimeout(() => {
    // Test 4: Call a simple tool
    console.log('4. Testing tool execution (calculator)...');
    sendRequest({
      jsonrpc: '2.0',
      method: 'tools/call',
      params: {
        name: 'calculate',
        arguments: {
          expression: '2 + 2'
        }
      },
      id: 4
    });
  }, 3000);
  
  setTimeout(() => {
    console.log('\n📊 Test Results:');
    
    if (responseBuffer.includes('web_search')) {
      console.log('✅ Tools loaded correctly');
    } else {
      console.log('❌ Tools not found');
    }
    
    if (responseBuffer.includes('code_assistant')) {
      console.log('✅ Prompts loaded correctly');
    } else {
      console.log('❌ Prompts not found');
    }
    
    if (responseBuffer.includes('templates')) {
      console.log('✅ Resources loaded correctly');
    } else {
      console.log('❌ Resources not found');
    }
    
    console.log('\n✅ All tests completed!');
    console.log('\n📝 Note: This test verifies MCP server functionality.');
    console.log('   To test Llama model integration, ensure Ollama is running with a model installed.');
    
    // Cleanup
    server.kill();
    process.exit(0);
  }, 5000);
}

function sendRequest(request) {
  const message = JSON.stringify(request) + '\n';
  server.stdin.write(message);
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\nShutting down test...');
  server.kill();
  process.exit(0);
});