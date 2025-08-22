/**
 * Calculator Tool
 * Performs mathematical calculations
 */

import { Logger } from '../utils/logger.js';

export class CalculatorTool {
  private logger: Logger;

  constructor() {
    this.logger = new Logger('CalculatorTool');
  }

  async evaluate(expression: string): Promise<any> {
    try {
      this.logger.info(`Evaluating: ${expression}`);
      
      // Safe math evaluation
      // Remove any potentially dangerous characters
      const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
      
      // Use Function constructor for safe evaluation
      const result = new Function('return ' + sanitized)();
      
      return {
        expression: expression,
        result: result,
        type: typeof result,
      };
    } catch (error) {
      this.logger.error(`Calculation failed: ${error}`);
      return {
        expression: expression,
        error: 'Invalid mathematical expression',
        hint: 'Use standard mathematical operators: +, -, *, /, (), .',
      };
    }
  }
}