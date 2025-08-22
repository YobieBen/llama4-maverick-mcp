/**
 * Code Executor Tool
 * Safely executes code in various languages
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFile, unlink } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Logger } from '../utils/logger.js';

const execAsync = promisify(exec);

export class CodeExecutorTool {
  private logger: Logger;
  private sandboxEnabled: boolean;

  constructor() {
    this.logger = new Logger('CodeExecutorTool');
    this.sandboxEnabled = process.env.ENABLE_CODE_EXECUTION === 'true';
  }

  async execute(language: string, code: string, timeout: number = 5000): Promise<any> {
    if (!this.sandboxEnabled) {
      return {
        error: 'Code execution is disabled for security reasons',
        hint: 'Set ENABLE_CODE_EXECUTION=true in environment to enable',
      };
    }

    try {
      this.logger.info(`Executing ${language} code`);
      
      switch (language) {
        case 'python':
          return await this.executePython(code, timeout);
        case 'javascript':
          return await this.executeJavaScript(code, timeout);
        case 'bash':
          return await this.executeBash(code, timeout);
        case 'sql':
          return await this.executeSQL(code, timeout);
        default:
          throw new Error(`Unsupported language: ${language}`);
      }
    } catch (error: any) {
      this.logger.error(`Code execution failed: ${error}`);
      return {
        error: error.message || 'Unknown error',
        stdout: '',
        stderr: error.stderr || '',
      };
    }
  }

  private async executePython(code: string, timeout: number): Promise<any> {
    const tempFile = join(tmpdir(), `${uuidv4()}.py`);
    
    try {
      await writeFile(tempFile, code);
      const { stdout, stderr } = await execAsync(`python3 ${tempFile}`, { timeout });
      
      return {
        stdout: stdout,
        stderr: stderr,
        exitCode: 0,
      };
    } finally {
      await unlink(tempFile).catch(() => {});
    }
  }

  private async executeJavaScript(code: string, timeout: number): Promise<any> {
    const tempFile = join(tmpdir(), `${uuidv4()}.js`);
    
    try {
      await writeFile(tempFile, code);
      const { stdout, stderr } = await execAsync(`node ${tempFile}`, { timeout });
      
      return {
        stdout: stdout,
        stderr: stderr,
        exitCode: 0,
      };
    } finally {
      await unlink(tempFile).catch(() => {});
    }
  }

  private async executeBash(code: string, timeout: number): Promise<any> {
    const tempFile = join(tmpdir(), `${uuidv4()}.sh`);
    
    try {
      await writeFile(tempFile, code);
      const { stdout, stderr } = await execAsync(`bash ${tempFile}`, { timeout });
      
      return {
        stdout: stdout,
        stderr: stderr,
        exitCode: 0,
      };
    } finally {
      await unlink(tempFile).catch(() => {});
    }
  }

  private async executeSQL(code: string, timeout: number): Promise<any> {
    // SQL execution would require database connection
    // This is a placeholder implementation
    return {
      message: 'SQL execution requires database configuration',
      query: code,
    };
  }
}