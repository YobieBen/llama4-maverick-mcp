/**
 * Tool Manager
 * Manages and executes MCP tools
 * 
 * Author: Yobie Benjamin
 * Version: 0.9
 * Date: August 1, 2025
 * 
 * This module manages all tools (functions) available to the MCP server.
 * Tools are functions that can be called by Claude to perform specific tasks
 * like web searches, file operations, calculations, database queries, etc.
 * 
 * Architecture:
 * - Tools are registered with Zod schemas for input validation
 * - Each tool has a name, description, input schema, and execute function
 * - Tool schemas are converted to JSON Schema for MCP protocol compatibility
 * - Built-in tools cover common operations, custom tools can be added
 * 
 * Built-in Tools:
 * - web_search: Search the web for information
 * - execute_code: Run code in various languages (Python, JS, Bash, SQL)
 * - read_file/write_file/list_files: File system operations
 * - database_query: Execute database queries
 * - calculate: Perform mathematical calculations
 * - datetime: Date and time operations
 * - json_parse: Parse and manipulate JSON data
 * - http_request: Make HTTP API calls
 * 
 * Extensibility:
 * Users can add custom tools by:
 * 1. Creating a new tool class in the tools directory
 * 2. Registering it in the registerBuiltInTools() method
 * 3. Defining the Zod schema for input validation
 */

import { z } from 'zod';
import { Logger } from '../utils/logger.js';
import { WebSearchTool } from './web-search.js';
import { CodeExecutorTool } from './code-executor.js';
import { FileSystemTool } from './file-system.js';
import { DatabaseTool } from './database.js';
import { CalculatorTool } from './calculator.js';
import { DateTimeTool } from './datetime.js';

/**
 * Tool Interface
 * Defines the structure of a tool that can be called by the MCP server
 */
export interface Tool {
  // Unique identifier for the tool (e.g., 'web_search')
  name: string;
  
  // Human-readable description of what the tool does
  // This helps Claude understand when to use the tool
  description: string;
  
  // Zod schema for validating input arguments
  // Ensures type safety and provides automatic validation
  inputSchema: z.ZodSchema<any>;
  
  // Async function that executes the tool with validated arguments
  // Returns a promise with the tool's result
  execute: (args: any) => Promise<any>;
}

/**
 * ToolManager Class
 * Central manager for all MCP tools
 */
export class ToolManager {
  // Map of tool name to Tool instance
  private tools: Map<string, Tool>;
  
  // Logger for debugging and monitoring
  private logger: Logger;
  
  // Instances of built-in tool implementations
  // Each tool class handles specific functionality
  private webSearch: WebSearchTool;      // Web search capabilities
  private codeExecutor: CodeExecutorTool; // Code execution sandbox
  private fileSystem: FileSystemTool;     // File I/O operations
  private database: DatabaseTool;         // Database queries
  private calculator: CalculatorTool;     // Mathematical calculations
  private dateTime: DateTimeTool;         // Date/time operations

  /**
   * Constructor
   * Initializes the tool manager and creates tool instances
   */
  constructor() {
    this.logger = new Logger('ToolManager');
    this.tools = new Map();
    
    // Initialize built-in tool instances
    // Each tool is a separate class with its own logic
    this.webSearch = new WebSearchTool();
    this.codeExecutor = new CodeExecutorTool();
    this.fileSystem = new FileSystemTool();
    this.database = new DatabaseTool();
    this.calculator = new CalculatorTool();
    this.dateTime = new DateTimeTool();
  }

  /**
   * Initialize the tool manager
   * Registers all built-in tools and loads any custom tools
   */
  async initialize(): Promise<void> {
    this.logger.info('Initializing tools...');
    
    // Register all built-in tools
    // These are the standard tools available out of the box
    this.registerBuiltInTools();
    
    // Load any custom tools from plugins or configuration
    // This is where users can add their own tools
    await this.loadCustomTools();
    
    this.logger.info(`Initialized ${this.tools.size} tools`);
  }

  /**
   * Register all built-in tools
   * This is where all standard tools are defined and registered
   * @private
   */
  private registerBuiltInTools(): void {
    // Web Search Tool
    // Allows searching the web for current information
    // Useful for getting up-to-date data beyond the model's training cutoff
    this.registerTool({
      name: 'web_search',
      description: 'Search the web for information',
      inputSchema: z.object({
        query: z.string().describe('The search query'),
        maxResults: z.number().optional().default(5).describe('Maximum number of results'),
      }),
      execute: async (args) => this.webSearch.search(args.query, args.maxResults),
    });

    // Code Executor Tool
    // Safely executes code in various languages
    // Runs in a sandboxed environment with timeout protection
    // Note: Disabled by default for security, enable with ENABLE_CODE_EXECUTION=true
    this.registerTool({
      name: 'execute_code',
      description: 'Execute code in various programming languages',
      inputSchema: z.object({
        language: z.enum(['python', 'javascript', 'bash', 'sql']).describe('Programming language'),
        code: z.string().describe('Code to execute'),
        timeout: z.number().optional().default(5000).describe('Execution timeout in milliseconds'),
      }),
      execute: async (args) => this.codeExecutor.execute(args.language, args.code, args.timeout),
    });

    // File System Tool - Read
    this.registerTool({
      name: 'read_file',
      description: 'Read contents of a file',
      inputSchema: z.object({
        path: z.string().describe('File path'),
        encoding: z.string().optional().default('utf8').describe('File encoding'),
      }),
      execute: async (args) => this.fileSystem.readFile(args.path, args.encoding),
    });

    // File System Tool - Write
    this.registerTool({
      name: 'write_file',
      description: 'Write contents to a file',
      inputSchema: z.object({
        path: z.string().describe('File path'),
        content: z.string().describe('Content to write'),
        encoding: z.string().optional().default('utf8').describe('File encoding'),
      }),
      execute: async (args) => this.fileSystem.writeFile(args.path, args.content, args.encoding),
    });

    // File System Tool - List
    this.registerTool({
      name: 'list_files',
      description: 'List files in a directory',
      inputSchema: z.object({
        path: z.string().describe('Directory path'),
        recursive: z.boolean().optional().default(false).describe('List recursively'),
      }),
      execute: async (args) => this.fileSystem.listFiles(args.path, args.recursive),
    });

    // Database Tool - Query
    this.registerTool({
      name: 'database_query',
      description: 'Execute a database query',
      inputSchema: z.object({
        query: z.string().describe('SQL query'),
        parameters: z.array(z.any()).optional().describe('Query parameters'),
        database: z.string().optional().describe('Database name'),
      }),
      execute: async (args) => this.database.query(args.query, args.parameters, args.database),
    });

    // Calculator Tool
    this.registerTool({
      name: 'calculate',
      description: 'Perform mathematical calculations',
      inputSchema: z.object({
        expression: z.string().describe('Mathematical expression to evaluate'),
      }),
      execute: async (args) => this.calculator.evaluate(args.expression),
    });

    // Date/Time Tool
    this.registerTool({
      name: 'datetime',
      description: 'Get current date and time or perform date calculations',
      inputSchema: z.object({
        operation: z.enum(['now', 'add', 'subtract', 'format', 'parse']).describe('Operation to perform'),
        date: z.string().optional().describe('Date string for operations'),
        amount: z.number().optional().describe('Amount for add/subtract'),
        unit: z.enum(['years', 'months', 'days', 'hours', 'minutes', 'seconds']).optional().describe('Unit for add/subtract'),
        format: z.string().optional().describe('Date format string'),
      }),
      execute: async (args) => this.dateTime.execute(args),
    });

    // JSON Tool
    this.registerTool({
      name: 'json_parse',
      description: 'Parse and manipulate JSON data',
      inputSchema: z.object({
        data: z.string().describe('JSON string to parse'),
        path: z.string().optional().describe('JSONPath expression to extract specific data'),
      }),
      execute: async (args) => {
        const parsed = JSON.parse(args.data);
        if (args.path) {
          // Simple JSONPath implementation
          const keys = args.path.split('.');
          let result = parsed;
          for (const key of keys) {
            result = result[key];
          }
          return result;
        }
        return parsed;
      },
    });

    // HTTP Request Tool
    this.registerTool({
      name: 'http_request',
      description: 'Make HTTP requests',
      inputSchema: z.object({
        url: z.string().describe('URL to request'),
        method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']).optional().default('GET'),
        headers: z.record(z.string()).optional().describe('Request headers'),
        body: z.any().optional().describe('Request body'),
        timeout: z.number().optional().default(10000).describe('Request timeout in milliseconds'),
      }),
      execute: async (args) => {
        const axios = (await import('axios')).default;
        const response = await axios({
          url: args.url,
          method: args.method,
          headers: args.headers,
          data: args.body,
          timeout: args.timeout,
        });
        return {
          status: response.status,
          headers: response.headers,
          data: response.data,
        };
      },
    });
  }

  private async loadCustomTools(): Promise<void> {
    // Load custom tools from configuration or plugins
    // This is where you'd load additional tools dynamically
    this.logger.info('Loading custom tools...');
  }

  /**
   * Register a new tool
   * Can be used to add custom tools dynamically
   * @param tool - Tool to register
   */
  registerTool(tool: Tool): void {
    // Check if tool already exists
    if (this.tools.has(tool.name)) {
      this.logger.warn(`Tool ${tool.name} already registered, overwriting...`);
    }
    
    // Add tool to registry
    this.tools.set(tool.name, tool);
    this.logger.debug(`Registered tool: ${tool.name}`);
  }

  /**
   * Execute a tool by name with given arguments
   * Validates inputs before execution
   * @param name - Name of the tool to execute
   * @param args - Arguments to pass to the tool
   * @returns Promise with the tool's result
   */
  async executeTool(name: string, args: any): Promise<any> {
    // Find the tool in the registry
    const tool = this.tools.get(name);
    
    if (!tool) {
      throw new Error(`Tool ${name} not found`);
    }
    
    try {
      // Validate input arguments using Zod schema
      // This ensures type safety and catches errors early
      const validatedArgs = tool.inputSchema.parse(args);
      
      // Execute the tool with validated arguments
      this.logger.info(`Executing tool: ${name}`, { args: validatedArgs });
      const result = await tool.execute(validatedArgs);
      
      this.logger.info(`Tool ${name} executed successfully`);
      return result;
    } catch (error) {
      // Log error and re-throw for proper error handling
      this.logger.error(`Tool ${name} execution failed: ${error}`);
      throw error;
    }
  }

  /**
   * Get all registered tools in MCP format
   * Converts Zod schemas to JSON Schema for protocol compatibility
   * @returns Array of tool definitions for MCP protocol
   */
  getTools(): any[] {
    const tools = [];
    
    // Iterate through all registered tools
    for (const [name, tool] of this.tools) {
      const schema = tool.inputSchema;
      let inputSchema: any = {};
      
      // Convert Zod schema to JSON Schema format
      // MCP protocol expects JSON Schema, not Zod
      if (schema instanceof z.ZodObject) {
        const shape = schema.shape;
        inputSchema = {
          type: 'object',
          properties: {},
          required: [],
        };
        
        // Process each property in the schema
        for (const [key, value] of Object.entries(shape)) {
          // Convert property to JSON Schema format
          inputSchema.properties[key] = this.zodToJsonSchema(value as any);
          
          // Mark required fields
          if (!(value as any).isOptional()) {
            inputSchema.required.push(key);
          }
        }
      }
      
      // Add tool to the list in MCP format
      tools.push({
        name: name,
        description: tool.description,
        inputSchema: inputSchema,
      });
    }
    
    return tools;
  }

  /**
   * Convert Zod schema to JSON Schema format
   * Handles various Zod types and converts them to JSON Schema equivalents
   * @param schema - Zod schema to convert
   * @returns JSON Schema representation
   * @private
   */
  private zodToJsonSchema(schema: z.ZodSchema<any>): any {
    // Handle string type
    if (schema instanceof z.ZodString) {
      return { type: 'string' };
    } 
    // Handle number type
    else if (schema instanceof z.ZodNumber) {
      return { type: 'number' };
    } 
    // Handle boolean type
    else if (schema instanceof z.ZodBoolean) {
      return { type: 'boolean' };
    } 
    // Handle array type recursively
    else if (schema instanceof z.ZodArray) {
      return {
        type: 'array',
        items: this.zodToJsonSchema(schema.element),
      };
    } 
    // Handle object type recursively
    else if (schema instanceof z.ZodObject) {
      const shape = schema.shape;
      const properties: any = {};
      const required: string[] = [];
      
      for (const [key, value] of Object.entries(shape)) {
        properties[key] = this.zodToJsonSchema(value as any);
        if (!(value as any).isOptional()) {
          required.push(key);
        }
      }
      
      return {
        type: 'object',
        properties: properties,
        required: required,
      };
    } else if (schema instanceof z.ZodEnum) {
      return {
        type: 'string',
        enum: schema.options,
      };
    } else {
      return { type: 'any' };
    }
  }

  getTool(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  listToolNames(): string[] {
    return Array.from(this.tools.keys());
  }
}