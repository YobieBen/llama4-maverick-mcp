/**
 * DateTime Tool
 * Handles date and time operations
 */

import { Logger } from '../utils/logger.js';

export class DateTimeTool {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('DateTimeTool');
  }

  async execute(args: any): Promise<any> {
    try {
      this.logger.info(`DateTime operation: ${args.operation}`);
      
      switch (args.operation) {
        case 'now':
          return this.now(args.format);
        case 'add':
          return this.add(args.date, args.amount, args.unit);
        case 'subtract':
          return this.subtract(args.date, args.amount, args.unit);
        case 'format':
          return this.format(args.date, args.format);
        case 'parse':
          return this.parse(args.date);
        default:
          throw new Error(`Unknown operation: ${args.operation}`);
      }
    } catch (error) {
      this.logger.error(`DateTime operation failed: ${error}`);
      throw error;
    }
  }

  private now(format?: string): any {
    const now = new Date();
    return {
      iso: now.toISOString(),
      unix: Math.floor(now.getTime() / 1000),
      formatted: format ? this.formatDate(now, format) : now.toString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }

  private add(dateStr: string, amount: number, unit: string): any {
    const date = new Date(dateStr);
    const result = new Date(date);
    
    switch (unit) {
      case 'years':
        result.setFullYear(result.getFullYear() + amount);
        break;
      case 'months':
        result.setMonth(result.getMonth() + amount);
        break;
      case 'days':
        result.setDate(result.getDate() + amount);
        break;
      case 'hours':
        result.setHours(result.getHours() + amount);
        break;
      case 'minutes':
        result.setMinutes(result.getMinutes() + amount);
        break;
      case 'seconds':
        result.setSeconds(result.getSeconds() + amount);
        break;
    }
    
    return {
      original: date.toISOString(),
      result: result.toISOString(),
      operation: `+${amount} ${unit}`,
    };
  }

  private subtract(dateStr: string, amount: number, unit: string): any {
    return this.add(dateStr, -amount, unit);
  }

  private format(dateStr: string, format: string): any {
    const date = new Date(dateStr);
    return {
      original: dateStr,
      formatted: this.formatDate(date, format),
      format: format,
    };
  }

  private parse(dateStr: string): any {
    const date = new Date(dateStr);
    
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date string');
    }
    
    return {
      input: dateStr,
      iso: date.toISOString(),
      unix: Math.floor(date.getTime() / 1000),
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
      dayOfWeek: date.getDay(),
    };
  }

  private formatDate(date: Date, format: string): string {
    // Simple format implementation
    const replacements: Record<string, string> = {
      'YYYY': date.getFullYear().toString(),
      'MM': (date.getMonth() + 1).toString().padStart(2, '0'),
      'DD': date.getDate().toString().padStart(2, '0'),
      'HH': date.getHours().toString().padStart(2, '0'),
      'mm': date.getMinutes().toString().padStart(2, '0'),
      'ss': date.getSeconds().toString().padStart(2, '0'),
    };
    
    let formatted = format;
    for (const [key, value] of Object.entries(replacements)) {
      formatted = formatted.replace(key, value);
    }
    
    return formatted;
  }
}