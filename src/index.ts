#!/usr/bin/env node
/**
 * Llama 4 Maverick MCP Server
 * Main entry point for the Model Context Protocol server
 * 
 * Author: Yobie Benjamin
 * Version: 0.9
 * Date: August 1, 2025
 * 
 * This file serves as the main entry point for the MCP server that bridges
 * Llama models (via Ollama) with Claude Desktop. It implements the full
 * MCP protocol specification including tools, prompts, resources, and completions.
 * 
 * Architecture Overview:
 * - Uses stdio transport for communication with Claude Desktop
 * - Implements JSON-RPC 2.0 protocol for message passing
 * - Manages four main subsystems: Tools, Prompts, Resources, and Completions
 * - Provides error handling and graceful shutdown mechanisms
 * 
 * Key Components:
 * - LlamaService: Handles communication with Ollama API
 * - ToolManager: Manages and executes available tools
 * - PromptManager: Provides prompt templates
 * - ResourceManager: Manages file and data resources
 * - ErrorHandler: Centralized error handling
 * - ConfigManager: Environment and configuration management
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  CompleteRequestSchema,
  GetPromptRequestSchema,
  ListPromptsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import dotenv from 'dotenv';
import { LlamaService } from './services/llama-service.js';
import { ToolManager } from './tools/tool-manager.js';
import { PromptManager } from './prompts/prompt-manager.js';
import { ResourceManager } from './resources/resource-manager.js';
import { Logger } from './utils/logger.js';
import { ErrorHandler } from './utils/error-handler.js';
import { ConfigManager } from './config/config-manager.js';

// Load environment variables from .env file
// This allows users to configure the server without modifying code
dotenv.config();

// Initialize logger with context for better debugging
// The logger will output to console and optionally to files in production
const logger = new Logger('MCP-Server');

// Initialize configuration manager
// This loads all environment variables and provides defaults
// Users can modify behavior by editing the .env file
const config = new ConfigManager();

// Initialize all service components
// Each service is responsible for a specific aspect of the MCP protocol

// LlamaService: Interfaces with Ollama to run Llama models
// Handles model initialization, completion requests, and streaming
const llamaService = new LlamaService(config);

// ToolManager: Manages all available tools (functions) that can be called
// Includes built-in tools like web search, file operations, calculations, etc.
const toolManager = new ToolManager();

// PromptManager: Manages prompt templates for common tasks
// Users can add custom prompts by modifying the prompt-manager.ts file
const promptManager = new PromptManager();

// ResourceManager: Handles file and data resources
// Provides access to templates, documentation, and other assets
const resourceManager = new ResourceManager();

// ErrorHandler: Centralized error handling for consistent error responses
// Formats errors according to MCP protocol specifications
const errorHandler = new ErrorHandler(logger);

// Create MCP server instance with capabilities declaration
// This tells Claude Desktop what features this server supports
const server = new Server(
  {
    name: 'llama4-maverick-mcp',
    version: '0.9', // Server version
  },
  {
    // Declare server capabilities
    // These tell Claude Desktop what features are available
    capabilities: {
      // Tools: Functions that can be called by the model
      tools: {
        enabled: true,
      },
      // Prompts: Pre-defined prompt templates
      prompts: {
        enabled: true,
      },
      // Resources: File and data access
      resources: {
        enabled: true,
        subscriptions: true, // Support for resource change notifications
      },
      // Completion: Direct model completions
      completion: {
        enabled: true,
        models: ['llama4-maverick'], // Available models
      },
    },
  }
);

// Handle tool listing requests
// This is called when Claude Desktop wants to know what tools are available
// Returns a list of all registered tools with their schemas
server.setRequestHandler(ListToolsRequestSchema, async () => {
  logger.info('Listing available tools');
  
  // Get all tools from the tool manager
  // Each tool includes name, description, and input schema
  return {
    tools: toolManager.getTools(),
  };
});

// Handle tool execution requests
// This is called when Claude wants to execute a specific tool
// Tools are functions like web search, file operations, calculations, etc.
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    // Log the tool being executed for debugging
    logger.info(`Executing tool: ${request.params.name}`);
    
    // Execute the tool with provided arguments
    // The tool manager validates inputs and runs the tool
    const result = await toolManager.executeTool(
      request.params.name,
      request.params.arguments || {}
    );
    
    // Return the result formatted as MCP content
    // Results are JSON stringified for clarity
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    // Log and handle any errors during tool execution
    logger.error(`Tool execution failed: ${error}`);
    return errorHandler.handleToolError(error);
  }
});

// Handle prompt listing requests
// Returns all available prompt templates
// Users can add custom prompts by modifying the PromptManager
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  logger.info('Listing available prompts');
  
  // Get all registered prompts
  // Each prompt includes name, description, and optional arguments
  return {
    prompts: promptManager.getPrompts(),
  };
});

// Handle prompt retrieval requests
// Returns a specific prompt template with arguments filled in
// This allows for dynamic prompt generation based on user inputs
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  try {
    logger.info(`Getting prompt: ${request.params.name}`);
    
    // Retrieve the prompt template and fill in any arguments
    // Arguments allow for dynamic customization of prompts
    const prompt = await promptManager.getPrompt(
      request.params.name,
      request.params.arguments || {}
    );
    
    return prompt;
  } catch (error) {
    // Handle errors in prompt retrieval
    logger.error(`Failed to get prompt: ${error}`);
    return errorHandler.handlePromptError(error);
  }
});

// Handle resource listing requests
// Resources are files, templates, or data that the model can access
// This returns a list of all available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  logger.info('Listing available resources');
  
  // Get all available resources
  // Resources include templates, documentation, config files, etc.
  return {
    resources: resourceManager.getResources(),
  };
});

// Handle resource reading requests
// This retrieves the actual content of a resource
// Resources can be text files, JSON data, templates, etc.
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  try {
    logger.info(`Reading resource: ${request.params.uri}`);
    
    // Read the resource content
    // The resource manager handles file reading and MIME type detection
    const resource = await resourceManager.readResource(request.params.uri);
    
    // Return the resource content with metadata
    return {
      contents: [
        {
          uri: request.params.uri,
          mimeType: resource.mimeType, // MIME type for proper handling
          text: resource.content,       // The actual content
        },
      ],
    };
  } catch (error) {
    // Handle errors in resource reading
    logger.error(`Failed to read resource: ${error}`);
    return errorHandler.handleResourceError(error);
  }
});

// Handle completion requests
// This is the core functionality - generating text completions using Llama
// Supports both prompt-based and message-based completions
server.setRequestHandler(CompleteRequestSchema, async (request) => {
  try {
    logger.info('Processing completion request');
    
    // Call the Llama service to generate a completion
    // Supports various parameters for controlling generation
    const response = await llamaService.complete({
      // Single prompt string (simple completion)
      prompt: request.params.prompt as string | undefined,
      
      // Message array for chat-style completion
      messages: request.params.messages as Array<{ 
        role: 'system' | 'user' | 'assistant'; 
        content: string 
      }> | undefined,
      
      // Temperature controls randomness (0.0 = deterministic, 2.0 = very random)
      temperature: request.params.temperature as number | undefined,
      
      // Maximum tokens to generate
      maxTokens: request.params.maxTokens as number | undefined,
      
      // Sequences that will stop generation
      stopSequences: request.params.stopSequences as string[] | undefined,
      
      // Whether to stream the response (not fully implemented)
      stream: (request.params.stream as boolean) || false,
    });

    // Return the completion with metadata
    return {
      completion: response.completion, // The generated text
      model: 'llama4-maverick',        // Model identifier
      stopReason: response.stopReason, // Why generation stopped
    };
  } catch (error) {
    // Handle errors in completion generation
    logger.error(`Completion request failed: ${error}`);
    return errorHandler.handleCompletionError(error);
  }
});

// Main server startup function
// Initializes all services and starts listening for requests
async function startServer() {
  try {
    logger.info('Starting Llama 4 Maverick MCP Server...');
    
    // Initialize all services in sequence
    // Each service may perform setup tasks like loading models or configs
    
    // Initialize Llama service - connects to Ollama and checks model availability
    await llamaService.initialize();
    
    // Initialize tool manager - registers all available tools
    await toolManager.initialize();
    
    // Initialize prompt manager - loads prompt templates
    await promptManager.initialize();
    
    // Initialize resource manager - indexes available resources
    await resourceManager.initialize();
    
    // Create stdio transport for communication with Claude Desktop
    // This uses standard input/output for message passing
    const transport = new StdioServerTransport();
    
    // Connect the server to the transport
    // This starts listening for incoming requests
    await server.connect(transport);
    
    // Log successful startup with configuration details
    logger.info('MCP Server started successfully');
    logger.info(`Llama model: ${config.get('LLAMA_MODEL_NAME')}`);
    logger.info(`Server capabilities: tools, prompts, resources, completion`);
    
    // Handle graceful shutdown on SIGINT (Ctrl+C)
    process.on('SIGINT', async () => {
      logger.info('Shutting down MCP Server...');
      await server.close();
      process.exit(0);
    });
    
    // Handle graceful shutdown on SIGTERM (system termination)
    process.on('SIGTERM', async () => {
      logger.info('Shutting down MCP Server...');
      await server.close();
      process.exit(0);
    });
    
  } catch (error) {
    // Fatal error during startup
    logger.error(`Failed to start server: ${error}`);
    process.exit(1);
  }
}

// Start the server and handle any unhandled errors
// This is the main entry point that kicks off the entire application
startServer().catch((error) => {
  logger.error(`Unhandled error: ${error}`);
  process.exit(1);
});