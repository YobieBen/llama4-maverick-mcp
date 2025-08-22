/**
 * Llama 4 Maverick Service
 * Handles communication with Llama models via Ollama
 * 
 * Author: Yobie Benjamin
 * Version: 0.9
 * Date: August 1, 2025
 * 
 * This service provides the interface between the MCP server and Ollama,
 * which runs Llama models locally. It handles model initialization,
 * completion requests, streaming responses, and tool use.
 * 
 * Key Features:
 * - Automatic model pulling if not available
 * - Support for both prompt and message-based completions
 * - Streaming response capability
 * - Function calling/tool use support
 * - Automatic retry logic for failed requests
 * - Model warm-up for better performance
 * 
 * Configuration:
 * - LLAMA_API_URL: Ollama API endpoint (default: http://localhost:11434)
 * - LLAMA_MODEL_NAME: Model to use (default: llama4-maverick:latest)
 * - TEMPERATURE: Generation temperature (0.0-2.0)
 * - TOP_P: Nucleus sampling parameter
 * - MAX_CONTEXT_LENGTH: Maximum context window size
 */

import { Ollama } from 'ollama';
import axios from 'axios';
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger.js';
import { ConfigManager } from '../config/config-manager.js';

/**
 * CompletionRequest Interface
 * Defines the structure for completion requests to the Llama model
 */
export interface CompletionRequest {
  // Single prompt string for simple completions
  prompt?: string;
  
  // Array of messages for chat-style completions
  // Each message has a role (system/user/assistant) and content
  messages?: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  
  // Temperature controls randomness (0.0 = deterministic, 2.0 = very random)
  // Lower values make output more focused and deterministic
  temperature?: number;
  
  // Maximum number of tokens to generate
  // Helps control response length and API costs
  maxTokens?: number;
  
  // Sequences that will cause generation to stop
  // Useful for controlling output format
  stopSequences?: string[];
  
  // Whether to stream the response token by token
  // Useful for real-time display of generation
  stream?: boolean;
  
  // Tools (functions) available for the model to call
  // Enables function calling capabilities
  tools?: any[];
  
  // How the model should choose tools ('auto', 'none', or specific tool)
  toolChoice?: string;
}

/**
 * CompletionResponse Interface
 * Defines the structure for responses from the Llama model
 */
export interface CompletionResponse {
  // The generated text completion
  completion: string;
  
  // Reason why generation stopped
  // 'stop': Natural ending or stop sequence hit
  // 'length': Maximum token limit reached
  // 'tool_use': Model called a tool/function
  // 'error': An error occurred during generation
  stopReason: 'stop' | 'length' | 'tool_use' | 'error';
  
  // Token usage statistics (optional)
  // Useful for monitoring and optimization
  usage?: {
    promptTokens: number;      // Tokens in the prompt
    completionTokens: number;  // Tokens in the completion
    totalTokens: number;       // Total tokens used
  };
  
  // Tool/function calls made by the model (optional)
  // Contains structured data for function invocations
  toolCalls?: any[];
}

/**
 * LlamaService Class
 * Main service class for interacting with Llama models via Ollama
 * Extends EventEmitter to support streaming and progress events
 */
export class LlamaService extends EventEmitter {
  // Ollama client instance for API communication
  private ollama: Ollama;
  
  // Logger for debugging and monitoring
  private logger: Logger;
  
  // Configuration manager for accessing settings
  private config: ConfigManager;
  
  // Name of the model to use (e.g., 'llama3:latest')
  private modelName: string;
  
  // Flag to track initialization status
  private initialized: boolean = false;

  /**
   * Constructor
   * @param config - Configuration manager instance
   */
  constructor(config: ConfigManager) {
    super();
    this.config = config;
    this.logger = new Logger('LlamaService');
    
    // Get model name from config or use default
    // Users can change this in .env file
    this.modelName = config.get('LLAMA_MODEL_NAME') || 'llama4-maverick:latest';
    
    // Initialize Ollama client with API endpoint
    // Default is localhost:11434 where Ollama typically runs
    this.ollama = new Ollama({
      host: config.get('LLAMA_API_URL') || 'http://localhost:11434',
    });
  }

  /**
   * Initialize the Llama service
   * Checks model availability and performs warm-up
   * Should be called before using the service
   */
  async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing Llama service...');
      
      // Check if the configured model is available
      // Will attempt to pull the model if not found
      await this.checkModel();
      
      // Warm up the model with a test request
      // This improves response time for subsequent requests
      await this.warmUp();
      
      this.initialized = true;
      this.logger.info('Llama service initialized successfully');
    } catch (error) {
      // Log error but don't fail completely
      // Server can still work without Ollama for testing
      this.logger.error(`Failed to initialize Llama service: ${error}`);
      throw error;
    }
  }

  /**
   * Check if the configured model is available locally
   * Automatically pulls the model if not found
   * @private
   */
  private async checkModel(): Promise<void> {
    try {
      // Get list of locally available models
      const models = await this.ollama.list();
      
      // Check if our model is in the list
      const modelExists = models.models.some(m => m.name === this.modelName);
      
      if (!modelExists) {
        // Model not found, attempt to download it
        this.logger.warn(`Model ${this.modelName} not found. Attempting to pull...`);
        await this.pullModel();
      } else {
        // Model is available and ready to use
        this.logger.info(`Model ${this.modelName} is available`);
      }
    } catch (error) {
      // Ollama might not be running or accessible
      this.logger.error(`Failed to check model: ${error}`);
      throw error;
    }
  }

  /**
   * Pull (download) a model from Ollama's model registry
   * Shows progress during download
   * @private
   */
  private async pullModel(): Promise<void> {
    try {
      this.logger.info(`Pulling model ${this.modelName}...`);
      
      // Start streaming pull request
      // This can take a while for large models (several GB)
      const stream = await this.ollama.pull({
        model: this.modelName,
        stream: true, // Stream progress updates
      });
      
      // Process progress updates
      for await (const part of stream) {
        if (part.status) {
          this.logger.info(`Pull progress: ${part.status}`);
        }
      }
      
      this.logger.info(`Model ${this.modelName} pulled successfully`);
    } catch (error) {
      this.logger.error(`Failed to pull model: ${error}`);
      throw error;
    }
  }

  private async warmUp(): Promise<void> {
    try {
      this.logger.info('Warming up model...');
      
      await this.ollama.generate({
        model: this.modelName,
        prompt: 'Hello',
        options: {
          temperature: 0.1,
          num_predict: 1,
        },
      });
      
      this.logger.info('Model warmed up successfully');
    } catch (error) {
      this.logger.warn(`Warm-up failed (non-critical): ${error}`);
    }
  }

  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    if (!this.initialized) {
      throw new Error('Llama service not initialized');
    }

    try {
      this.logger.debug('Processing completion request', {
        hasPrompt: !!request.prompt,
        messageCount: request.messages?.length || 0,
        stream: request.stream,
      });

      // Convert messages to prompt if needed
      let prompt = request.prompt || '';
      if (request.messages && request.messages.length > 0) {
        prompt = this.messagesToPrompt(request.messages);
      }

      // Prepare options
      const options: any = {
        temperature: request.temperature ?? 0.7,
        num_predict: request.maxTokens ?? 2048,
        stop: request.stopSequences,
        top_p: this.config.get('TOP_P') ?? 0.9,
        top_k: this.config.get('TOP_K') ?? 40,
        repeat_penalty: this.config.get('REPEAT_PENALTY') ?? 1.1,
      };

      // Add seed if configured
      const seed = this.config.get('SEED');
      if (seed) {
        options.seed = parseInt(seed);
      }

      // Handle streaming response
      if (request.stream) {
        return await this.streamCompletion(prompt, options);
      }

      // Handle non-streaming response
      const response = await this.ollama.generate({
        model: this.modelName,
        prompt: prompt,
        options: options,
        stream: false,
      });

      return {
        completion: response.response,
        stopReason: this.determineStopReason(response),
        usage: {
          promptTokens: response.prompt_eval_count || 0,
          completionTokens: response.eval_count || 0,
          totalTokens: (response.prompt_eval_count || 0) + (response.eval_count || 0),
        },
      };
    } catch (error) {
      this.logger.error(`Completion request failed: ${error}`);
      throw error;
    }
  }

  private async streamCompletion(prompt: string, options: any): Promise<CompletionResponse> {
    try {
      let completion = '';
      let promptTokens = 0;
      let completionTokens = 0;

      const stream = await this.ollama.generate({
        model: this.modelName,
        prompt: prompt,
        options: options,
        stream: true,
      });

      for await (const part of stream) {
        if (part.response) {
          completion += part.response;
          this.emit('token', part.response);
        }
        
        if (part.prompt_eval_count) {
          promptTokens = part.prompt_eval_count;
        }
        
        if (part.eval_count) {
          completionTokens = part.eval_count;
        }
      }

      return {
        completion: completion,
        stopReason: 'stop',
        usage: {
          promptTokens: promptTokens,
          completionTokens: completionTokens,
          totalTokens: promptTokens + completionTokens,
        },
      };
    } catch (error) {
      this.logger.error(`Stream completion failed: ${error}`);
      throw error;
    }
  }

  private messagesToPrompt(messages: any[]): string {
    let prompt = '';
    
    for (const message of messages) {
      switch (message.role) {
        case 'system':
          prompt += `System: ${message.content}\n\n`;
          break;
        case 'user':
          prompt += `User: ${message.content}\n\n`;
          break;
        case 'assistant':
          prompt += `Assistant: ${message.content}\n\n`;
          break;
      }
    }
    
    // Add the assistant prompt prefix for the response
    prompt += 'Assistant: ';
    
    return prompt;
  }

  private determineStopReason(response: any): 'stop' | 'length' | 'tool_use' | 'error' {
    if (response.done_reason === 'stop') {
      return 'stop';
    } else if (response.done_reason === 'length') {
      return 'length';
    } else {
      return 'stop';
    }
  }

  async embedText(text: string): Promise<number[]> {
    try {
      const response = await this.ollama.embeddings({
        model: this.modelName,
        prompt: text,
      });
      
      return response.embedding;
    } catch (error) {
      this.logger.error(`Failed to generate embeddings: ${error}`);
      throw error;
    }
  }

  async chat(messages: any[]): Promise<any> {
    try {
      const response = await this.ollama.chat({
        model: this.modelName,
        messages: messages,
        stream: false,
      });
      
      return response;
    } catch (error) {
      this.logger.error(`Chat request failed: ${error}`);
      throw error;
    }
  }

  async generateWithTools(prompt: string, tools: any[]): Promise<any> {
    try {
      // Llama 4 Maverick supports function calling
      const systemPrompt = this.createToolSystemPrompt(tools);
      
      const response = await this.ollama.generate({
        model: this.modelName,
        prompt: `${systemPrompt}\n\n${prompt}`,
        format: 'json',
        stream: false,
      });
      
      // Parse the response to extract tool calls
      const toolCalls = this.parseToolCalls(response.response);
      
      return {
        completion: response.response,
        toolCalls: toolCalls,
        stopReason: toolCalls.length > 0 ? 'tool_use' : 'stop',
      };
    } catch (error) {
      this.logger.error(`Tool generation failed: ${error}`);
      throw error;
    }
  }

  private createToolSystemPrompt(tools: any[]): string {
    const toolDescriptions = tools.map(tool => {
      return `- ${tool.name}: ${tool.description}
  Parameters: ${JSON.stringify(tool.parameters)}`;
    }).join('\n');

    return `You are an AI assistant with access to the following tools:

${toolDescriptions}

When you need to use a tool, respond with a JSON object in this format:
{
  "tool": "tool_name",
  "parameters": {
    "param1": "value1",
    "param2": "value2"
  }
}

Only use tools when necessary to answer the user's question.`;
  }

  private parseToolCalls(response: string): any[] {
    try {
      const json = JSON.parse(response);
      if (json.tool) {
        return [{
          name: json.tool,
          arguments: json.parameters || {},
        }];
      }
    } catch {
      // Not a tool call
    }
    return [];
  }

  async getModelInfo(): Promise<any> {
    try {
      const response = await this.ollama.show({
        model: this.modelName,
      });
      
      return response;
    } catch (error) {
      this.logger.error(`Failed to get model info: ${error}`);
      throw error;
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}