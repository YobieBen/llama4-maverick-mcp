/**
 * Error Handler
 * Centralized error handling for the MCP server
 */

import { Logger } from './logger.js';

export class ErrorHandler {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  handleError(error: any): any {
    if (error instanceof MCPError) {
      return this.handleMCPError(error);
    } else if (error instanceof ValidationError) {
      return this.handleValidationError(error);
    } else if (error instanceof TimeoutError) {
      return this.handleTimeoutError(error);
    } else if (error instanceof ModelError) {
      return this.handleModelError(error);
    } else {
      return this.handleUnknownError(error);
    }
  }

  handleToolError(error: any): any {
    this.logger.error('Tool execution error', error);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: true,
            message: error.message || 'Tool execution failed',
            type: 'tool_error',
            details: error.details || {},
          }, null, 2),
        },
      ],
      isError: true,
    };
  }

  handlePromptError(error: any): any {
    this.logger.error('Prompt error', error);
    
    return {
      messages: [
        {
          role: 'system',
          content: `Error retrieving prompt: ${error.message}`,
        },
      ],
      isError: true,
    };
  }

  handleResourceError(error: any): any {
    this.logger.error('Resource error', error);
    
    return {
      contents: [
        {
          uri: 'error://resource',
          mimeType: 'text/plain',
          text: `Error reading resource: ${error.message}`,
        },
      ],
      isError: true,
    };
  }

  handleCompletionError(error: any): any {
    this.logger.error('Completion error', error);
    
    return {
      completion: `Error generating completion: ${error.message}`,
      model: 'llama4-maverick',
      stopReason: 'error',
      isError: true,
    };
  }

  private handleMCPError(error: MCPError): any {
    return {
      error: {
        code: error.code,
        message: error.message,
        data: error.data,
      },
    };
  }

  private handleValidationError(error: ValidationError): any {
    return {
      error: {
        code: -32602,
        message: 'Invalid parameters',
        data: {
          validation_errors: error.errors,
        },
      },
    };
  }

  private handleTimeoutError(error: TimeoutError): any {
    return {
      error: {
        code: -32000,
        message: 'Request timeout',
        data: {
          timeout: error.timeout,
        },
      },
    };
  }

  private handleModelError(error: ModelError): any {
    return {
      error: {
        code: -32001,
        message: 'Model error',
        data: {
          model: error.model,
          reason: error.reason,
        },
      },
    };
  }

  private handleUnknownError(error: any): any {
    return {
      error: {
        code: -32603,
        message: 'Internal error',
        data: {
          message: error.message || 'Unknown error occurred',
        },
      },
    };
  }
}

// Custom error classes
export class MCPError extends Error {
  code: number;
  data?: any;

  constructor(message: string, code: number = -32000, data?: any) {
    super(message);
    this.name = 'MCPError';
    this.code = code;
    this.data = data;
  }
}

export class ValidationError extends Error {
  errors: any[];

  constructor(message: string, errors: any[]) {
    super(message);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

export class TimeoutError extends Error {
  timeout: number;

  constructor(message: string, timeout: number) {
    super(message);
    this.name = 'TimeoutError';
    this.timeout = timeout;
  }
}

export class ModelError extends Error {
  model: string;
  reason: string;

  constructor(message: string, model: string, reason: string) {
    super(message);
    this.name = 'ModelError';
    this.model = model;
    this.reason = reason;
  }
}