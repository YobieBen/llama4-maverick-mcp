/**
 * Logger Utility
 * Provides structured logging with multiple levels
 * 
 * Author: Yobie Benjamin
 * Version: 0.9
 * Date: August 1, 2025
 * 
 * This module provides a comprehensive logging system for the MCP server.
 * It uses Winston for structured logging with support for multiple transports,
 * log levels, formatting, and file output in production.
 * 
 * Features:
 * - Multiple log levels (debug, info, warn, error, fatal)
 * - Structured JSON logging with metadata
 * - Console output with colors in development
 * - File output in production (error.log and combined.log)
 * - Context-aware logging with child loggers
 * - Automatic error stack trace capture
 * 
 * Log Levels:
 * - debug: Detailed debugging information
 * - info: General informational messages
 * - warn: Warning messages for potential issues
 * - error: Error messages for failures
 * - fatal: Fatal errors that cause process termination
 */

import winston from 'winston';

/**
 * Logger Class
 * Provides context-aware logging throughout the application
 */
export class Logger {
  // Winston logger instance
  private logger: winston.Logger;
  
  // Context identifier for this logger (e.g., 'LlamaService', 'ToolManager')
  // Helps identify which component is logging
  private context: string;

  /**
   * Constructor
   * @param context - Context identifier for log messages
   */
  constructor(context: string) {
    this.context = context;
    
    // Get log level from environment or use 'info' as default
    // Available levels: debug, info, warn, error
    const logLevel = process.env.MCP_LOG_LEVEL || 'info';
    
    this.logger = winston.createLogger({
      level: logLevel,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
        winston.format.printf(({ timestamp, level, message, context, ...meta }) => {
          const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
          return `[${timestamp}] [${level.toUpperCase()}] [${context}] ${message}${metaStr}`;
        })
      ),
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          ),
        }),
      ],
    });

    // Add file transport in production
    // This saves logs to files for debugging and auditing
    if (process.env.NODE_ENV === 'production') {
      // Error log file - only errors and above
      this.logger.add(
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
        })
      );
      
      // Combined log file - all log levels
      this.logger.add(
        new winston.transports.File({
          filename: 'logs/combined.log',
        })
      );
    }
  }

  /**
   * Internal logging method
   * @param level - Log level
   * @param message - Message to log
   * @param meta - Optional metadata
   * @private
   */
  private log(level: string, message: string, meta?: any): void {
    this.logger.log(level, message, { context: this.context, ...meta });
  }

  /**
   * Log debug message
   * Use for detailed debugging information
   * @param message - Message to log
   * @param meta - Optional metadata object
   */
  debug(message: string, meta?: any): void {
    this.log('debug', message, meta);
  }

  /**
   * Log info message
   * Use for general informational messages
   * @param message - Message to log
   * @param meta - Optional metadata object
   */
  info(message: string, meta?: any): void {
    this.log('info', message, meta);
  }

  /**
   * Log warning message
   * Use for potential issues that don't prevent operation
   * @param message - Message to log
   * @param meta - Optional metadata object
   */
  warn(message: string, meta?: any): void {
    this.log('warn', message, meta);
  }

  /**
   * Log error message with optional error object
   * Automatically extracts stack traces from Error objects
   * @param message - Error message
   * @param error - Optional Error object or error data
   * @param meta - Optional additional metadata
   */
  error(message: string, error?: Error | any, meta?: any): void {
    if (error instanceof Error) {
      // Extract error details for structured logging
      this.log('error', message, {
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name,
        },
        ...meta,
      });
    } else {
      // Log non-Error objects as-is
      this.log('error', message, { error, ...meta });
    }
  }

  /**
   * Log fatal error and terminate process
   * Use for unrecoverable errors
   * @param message - Fatal error message
   * @param error - Optional Error object
   * @param meta - Optional metadata
   */
  fatal(message: string, error?: Error | any, meta?: any): void {
    this.error(message, error, meta);
    process.exit(1);
  }

  /**
   * Create a child logger with additional context
   * Useful for sub-components to maintain context hierarchy
   * @param context - Additional context to append
   * @returns New Logger instance with combined context
   */
  child(context: string): Logger {
    return new Logger(`${this.context}:${context}`);
  }
}