/**
 * Configuration Manager
 * Manages application configuration and environment variables
 * 
 * Author: Yobie Benjamin
 * Version: 0.9
 * Date: August 1, 2025
 * 
 * This module centralizes all configuration management for the MCP server.
 * It loads environment variables from .env files, provides defaults,
 * validates configuration values, and exposes a clean API for accessing settings.
 * 
 * Configuration Sources (in order of precedence):
 * 1. Environment variables (highest priority)
 * 2. .env file in project root
 * 3. Default values defined in code (lowest priority)
 * 
 * Key Configuration Categories:
 * - Llama/Ollama settings (API URL, model name)
 * - MCP server settings (port, host, logging)
 * - Security settings (API keys, authentication)
 * - Performance settings (timeouts, limits, concurrency)
 * - Feature flags (streaming, vision, code execution)
 * - Model parameters (temperature, top_p, top_k)
 * 
 * Usage:
 * const config = new ConfigManager();
 * const modelName = config.get('LLAMA_MODEL_NAME');
 */

import dotenv from 'dotenv';
import { Logger } from '../utils/logger.js';

/**
 * ConfigManager Class
 * Singleton configuration manager for the application
 */
export class ConfigManager {
  // Internal storage for configuration values
  private config: Map<string, any>;
  
  // Logger for debugging configuration issues
  private logger: Logger;

  /**
   * Constructor
   * Loads and validates configuration on instantiation
   */
  constructor() {
    this.logger = new Logger('ConfigManager');
    this.config = new Map();
    
    // Load environment variables from .env file
    // This allows users to configure without modifying code
    dotenv.config();
    
    // Load all configuration values with defaults
    this.loadConfiguration();
    
    // Validate configuration for correctness
    this.validateConfiguration();
  }

  /**
   * Load all configuration values from environment with defaults
   * Users can override any setting via environment variables
   * @private
   */
  private loadConfiguration(): void {
    // Llama/Ollama Configuration
    // These settings control how we connect to the Llama model
    
    // URL where Ollama API is running (default: local instance)
    this.set('LLAMA_API_URL', process.env.LLAMA_API_URL || 'http://localhost:11434');
    
    // Model to use (e.g., 'llama3:latest', 'codellama:latest', 'mistral:latest')
    this.set('LLAMA_MODEL_NAME', process.env.LLAMA_MODEL_NAME || 'llama4-maverick:latest');
    
    // Optional API key for authenticated Ollama instances
    this.set('LLAMA_API_KEY', process.env.LLAMA_API_KEY || '');
    
    // MCP Server Configuration
    // These settings control the MCP server itself
    
    // Port for the MCP server (not used in stdio mode, but kept for future HTTP mode)
    this.set('MCP_SERVER_PORT', parseInt(process.env.MCP_SERVER_PORT || '3000'));
    
    // Host for the MCP server (not used in stdio mode)
    this.set('MCP_SERVER_HOST', process.env.MCP_SERVER_HOST || 'localhost');
    
    // Logging level: 'debug', 'info', 'warn', 'error'
    this.set('MCP_LOG_LEVEL', process.env.MCP_LOG_LEVEL || 'info');
    
    // Security Configuration
    // Control access and authentication
    
    // API key for MCP server authentication (optional)
    this.set('MCP_API_KEY', process.env.MCP_API_KEY || '');
    
    // Enable/disable authentication requirement
    this.set('MCP_ENABLE_AUTH', process.env.MCP_ENABLE_AUTH === 'true');
    
    // Performance Configuration
    // Tune server performance and resource usage
    
    // Maximum context window size (tokens)
    // Llama 3 supports up to 128k tokens
    this.set('MAX_CONTEXT_LENGTH', parseInt(process.env.MAX_CONTEXT_LENGTH || '128000'));
    
    // Maximum concurrent requests to handle
    this.set('MAX_CONCURRENT_REQUESTS', parseInt(process.env.MAX_CONCURRENT_REQUESTS || '10'));
    
    // Request timeout in milliseconds
    this.set('REQUEST_TIMEOUT_MS', parseInt(process.env.REQUEST_TIMEOUT_MS || '30000'));
    
    // Feature Flags
    // Enable/disable specific functionality
    
    // Enable streaming responses (real-time token generation)
    this.set('ENABLE_STREAMING', process.env.ENABLE_STREAMING !== 'false');
    
    // Enable function calling/tool use capability
    this.set('ENABLE_FUNCTION_CALLING', process.env.ENABLE_FUNCTION_CALLING !== 'false');
    
    // Enable vision capabilities (image understanding)
    this.set('ENABLE_VISION', process.env.ENABLE_VISION === 'true');
    
    // Enable code execution (security risk - disabled by default)
    this.set('ENABLE_CODE_EXECUTION', process.env.ENABLE_CODE_EXECUTION === 'true');
    
    // Model Generation Parameters
    // Control how the model generates text
    
    // Temperature: Controls randomness (0.0 = deterministic, 2.0 = very random)
    this.set('TEMPERATURE', parseFloat(process.env.TEMPERATURE || '0.7'));
    
    // Top-p: Nucleus sampling threshold (0.0-1.0)
    this.set('TOP_P', parseFloat(process.env.TOP_P || '0.9'));
    
    // Top-k: Number of top tokens to consider
    this.set('TOP_K', parseInt(process.env.TOP_K || '40'));
    
    // Repeat penalty: Discourage repetition (1.0 = no penalty)
    this.set('REPEAT_PENALTY', parseFloat(process.env.REPEAT_PENALTY || '1.1'));
    
    // Random seed for reproducible outputs (optional)
    const seed = process.env.SEED;
    if (seed) {
      this.set('SEED', parseInt(seed));
    }
    
    // File System Configuration
    // Base path for file operations (security boundary)
    this.set('FILE_SYSTEM_BASE_PATH', process.env.FILE_SYSTEM_BASE_PATH || process.cwd());
    
    // Database Configuration (optional)
    // For tools that need database access
    this.set('DATABASE_URL', process.env.DATABASE_URL || '');
    this.set('DATABASE_POOL_SIZE', parseInt(process.env.DATABASE_POOL_SIZE || '10'));
    
    // Cache Configuration
    // For caching model responses and tool results
    this.set('CACHE_TTL', parseInt(process.env.CACHE_TTL || '3600')); // Time to live in seconds
    this.set('CACHE_MAX_SIZE', parseInt(process.env.CACHE_MAX_SIZE || '1000')); // Max cached items
  }

  /**
   * Validate configuration values
   * Ensures critical settings are present and values are in valid ranges
   * @private
   */
  private validateConfiguration(): void {
    // Check for critical configuration that should be present
    const criticalConfigs = [
      'LLAMA_API_URL',     // Need to know where Ollama is
      'LLAMA_MODEL_NAME',  // Need to know which model to use
    ];
    
    // Warn about missing critical configuration
    for (const key of criticalConfigs) {
      if (!this.get(key)) {
        this.logger.warn(`Missing critical configuration: ${key}`);
      }
    }
    
    // Validate parameter ranges
    // Ensure model parameters are within acceptable bounds
    
    // Validate temperature range
    const temperature = this.get('TEMPERATURE');
    if (temperature < 0 || temperature > 2) {
      this.logger.warn(`Temperature ${temperature} out of range [0, 2], using default 0.7`);
      this.set('TEMPERATURE', 0.7);
    }
    
    // Validate top-p range
    const topP = this.get('TOP_P');
    if (topP < 0 || topP > 1) {
      this.logger.warn(`Top-p ${topP} out of range [0, 1], using default 0.9`);
      this.set('TOP_P', 0.9);
    }
    
    this.logger.info('Configuration loaded and validated');
  }

  /**
   * Get a configuration value by key
   * @param key - Configuration key to retrieve
   * @returns The configuration value or undefined
   */
  get(key: string): any {
    return this.config.get(key);
  }

  /**
   * Set a configuration value
   * Useful for runtime configuration changes
   * @param key - Configuration key
   * @param value - Value to set
   */
  set(key: string, value: any): void {
    this.config.set(key, value);
  }

  /**
   * Check if a configuration key exists
   * @param key - Configuration key to check
   * @returns True if the key exists
   */
  has(key: string): boolean {
    return this.config.has(key);
  }

  /**
   * Get all configuration values (with sensitive data redacted)
   * Useful for debugging and logging configuration state
   * @returns Object with all configuration key-value pairs
   */
  getAll(): Record<string, any> {
    const allConfig: Record<string, any> = {};
    
    // Copy all configuration values
    for (const [key, value] of this.config) {
      // Redact sensitive values for security
      // Never log API keys, secrets, or passwords
      if (key.includes('KEY') || key.includes('SECRET') || key.includes('PASSWORD')) {
        allConfig[key] = '***REDACTED***';
      } else {
        allConfig[key] = value;
      }
    }
    
    return allConfig;
  }

  /**
   * Check if running in production mode
   * @returns True if NODE_ENV is 'production'
   */
  isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  }

  /**
   * Check if running in development mode
   * @returns True if NODE_ENV is 'development' or not set
   */
  isDevelopment(): boolean {
    return process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
  }

  /**
   * Check if running in test mode
   * @returns True if NODE_ENV is 'test'
   */
  isTest(): boolean {
    return process.env.NODE_ENV === 'test';
  }
}