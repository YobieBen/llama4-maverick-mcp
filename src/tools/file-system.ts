/**
 * File System Tool
 * Handles file system operations
 */

import { readFile, writeFile, readdir, stat } from 'fs/promises';
import { join } from 'path';
import { Logger } from '../utils/logger.js';

export class FileSystemTool {
  private logger: Logger;
  private basePath: string;

  constructor() {
    this.logger = new Logger('FileSystemTool');
    this.basePath = process.env.FILE_SYSTEM_BASE_PATH || process.cwd();
  }

  async readFile(path: string, encoding: string = 'utf8'): Promise<any> {
    try {
      const fullPath = this.resolvePath(path);
      this.logger.info(`Reading file: ${fullPath}`);
      
      const content = await readFile(fullPath, { encoding: encoding as BufferEncoding });
      
      return {
        path: fullPath,
        content: content,
        size: content.length,
        encoding: encoding,
      };
    } catch (error) {
      this.logger.error(`Failed to read file: ${error}`);
      throw error;
    }
  }

  async writeFile(path: string, content: string, encoding: string = 'utf8'): Promise<any> {
    try {
      const fullPath = this.resolvePath(path);
      this.logger.info(`Writing file: ${fullPath}`);
      
      await writeFile(fullPath, content, { encoding: encoding as BufferEncoding });
      
      return {
        path: fullPath,
        size: content.length,
        encoding: encoding,
        success: true,
      };
    } catch (error) {
      this.logger.error(`Failed to write file: ${error}`);
      throw error;
    }
  }

  async listFiles(path: string, recursive: boolean = false): Promise<any> {
    try {
      const fullPath = this.resolvePath(path);
      this.logger.info(`Listing files in: ${fullPath}`);
      
      if (recursive) {
        return await this.listFilesRecursive(fullPath);
      }
      
      const files = await readdir(fullPath);
      const fileInfo = [];
      
      for (const file of files) {
        const filePath = join(fullPath, file);
        const stats = await stat(filePath);
        
        fileInfo.push({
          name: file,
          path: filePath,
          isDirectory: stats.isDirectory(),
          size: stats.size,
          modified: stats.mtime,
        });
      }
      
      return {
        path: fullPath,
        files: fileInfo,
        count: fileInfo.length,
      };
    } catch (error) {
      this.logger.error(`Failed to list files: ${error}`);
      throw error;
    }
  }

  private async listFilesRecursive(dir: string): Promise<any[]> {
    const files = [];
    const items = await readdir(dir);
    
    for (const item of items) {
      const fullPath = join(dir, item);
      const stats = await stat(fullPath);
      
      if (stats.isDirectory()) {
        const subFiles = await this.listFilesRecursive(fullPath);
        files.push(...subFiles);
      } else {
        files.push({
          name: item,
          path: fullPath,
          size: stats.size,
          modified: stats.mtime,
        });
      }
    }
    
    return files;
  }

  private resolvePath(path: string): string {
    // Ensure path is within allowed base path for security
    const resolved = join(this.basePath, path);
    
    if (!resolved.startsWith(this.basePath)) {
      throw new Error('Path traversal attempt detected');
    }
    
    return resolved;
  }
}