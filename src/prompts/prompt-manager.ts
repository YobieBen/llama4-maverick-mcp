/**
 * Prompt Manager
 * Manages and provides prompt templates
 */

import { Logger } from '../utils/logger.js';

export interface Prompt {
  name: string;
  description: string;
  arguments?: Array<{
    name: string;
    description: string;
    required: boolean;
  }>;
  template: string;
}

export class PromptManager {
  private prompts: Map<string, Prompt>;
  private logger: Logger;

  constructor() {
    this.logger = new Logger('PromptManager');
    this.prompts = new Map();
  }

  async initialize(): Promise<void> {
    this.logger.info('Initializing prompts...');
    
    // Register built-in prompts
    this.registerBuiltInPrompts();
    
    // Load custom prompts
    await this.loadCustomPrompts();
    
    this.logger.info(`Initialized ${this.prompts.size} prompts`);
  }

  private registerBuiltInPrompts(): void {
    // Code Review Prompt
    this.registerPrompt({
      name: 'code_review',
      description: 'Review code for bugs, security issues, and improvements',
      arguments: [
        {
          name: 'code',
          description: 'The code to review',
          required: true,
        },
        {
          name: 'language',
          description: 'Programming language',
          required: false,
        },
      ],
      template: `Please review the following {{language}} code and provide feedback on:
1. Potential bugs or errors
2. Security vulnerabilities
3. Performance improvements
4. Code style and best practices
5. Suggestions for refactoring

Code to review:
\`\`\`{{language}}
{{code}}
\`\`\`

Provide specific, actionable feedback with examples where appropriate.`,
    });

    // Explain Code Prompt
    this.registerPrompt({
      name: 'explain_code',
      description: 'Explain what a piece of code does',
      arguments: [
        {
          name: 'code',
          description: 'The code to explain',
          required: true,
        },
      ],
      template: `Please explain what the following code does in simple terms:

\`\`\`
{{code}}
\`\`\`

Include:
1. Overall purpose
2. Step-by-step breakdown
3. Key concepts or algorithms used
4. Input/output description
5. Any important edge cases or limitations`,
    });

    // Generate Documentation Prompt
    this.registerPrompt({
      name: 'generate_docs',
      description: 'Generate documentation for code',
      arguments: [
        {
          name: 'code',
          description: 'The code to document',
          required: true,
        },
        {
          name: 'style',
          description: 'Documentation style (JSDoc, Python docstring, etc.)',
          required: false,
        },
      ],
      template: `Generate comprehensive {{style}} documentation for the following code:

\`\`\`
{{code}}
\`\`\`

Include:
1. Function/class purpose
2. Parameter descriptions
3. Return value description
4. Usage examples
5. Any exceptions or errors that might be thrown`,
    });

    // Optimize Code Prompt
    this.registerPrompt({
      name: 'optimize_code',
      description: 'Optimize code for performance',
      arguments: [
        {
          name: 'code',
          description: 'The code to optimize',
          required: true,
        },
        {
          name: 'target',
          description: 'Optimization target (speed, memory, readability)',
          required: false,
        },
      ],
      template: `Optimize the following code for {{target}}:

\`\`\`
{{code}}
\`\`\`

Provide:
1. Optimized version of the code
2. Explanation of changes made
3. Performance improvements expected
4. Any trade-offs involved
5. Alternative optimization strategies`,
    });

    // Debug Error Prompt
    this.registerPrompt({
      name: 'debug_error',
      description: 'Help debug an error',
      arguments: [
        {
          name: 'error',
          description: 'The error message',
          required: true,
        },
        {
          name: 'code',
          description: 'Related code',
          required: false,
        },
        {
          name: 'context',
          description: 'Additional context',
          required: false,
        },
      ],
      template: `Help me debug this error:

Error: {{error}}

{{#if code}}
Related code:
\`\`\`
{{code}}
\`\`\`
{{/if}}

{{#if context}}
Context: {{context}}
{{/if}}

Please provide:
1. Explanation of what's causing the error
2. Step-by-step solution
3. Code fixes if applicable
4. How to prevent this error in the future`,
    });

    // Generate Test Prompt
    this.registerPrompt({
      name: 'generate_tests',
      description: 'Generate unit tests for code',
      arguments: [
        {
          name: 'code',
          description: 'The code to test',
          required: true,
        },
        {
          name: 'framework',
          description: 'Testing framework to use',
          required: false,
        },
      ],
      template: `Generate comprehensive unit tests for the following code using {{framework}}:

\`\`\`
{{code}}
\`\`\`

Include:
1. Happy path tests
2. Edge case tests
3. Error handling tests
4. Mock/stub setup if needed
5. Test descriptions that clearly explain what's being tested`,
    });

    // SQL Query Prompt
    this.registerPrompt({
      name: 'sql_query',
      description: 'Generate SQL query from natural language',
      arguments: [
        {
          name: 'description',
          description: 'Natural language description of the query',
          required: true,
        },
        {
          name: 'schema',
          description: 'Database schema information',
          required: false,
        },
      ],
      template: `Generate a SQL query for: {{description}}

{{#if schema}}
Database schema:
{{schema}}
{{/if}}

Provide:
1. The SQL query
2. Explanation of how it works
3. Any indexes that would improve performance
4. Alternative approaches if applicable`,
    });

    // API Design Prompt
    this.registerPrompt({
      name: 'api_design',
      description: 'Design a REST API',
      arguments: [
        {
          name: 'requirements',
          description: 'API requirements',
          required: true,
        },
        {
          name: 'style',
          description: 'API style (REST, GraphQL, etc.)',
          required: false,
        },
      ],
      template: `Design a {{style}} API for the following requirements:

{{requirements}}

Include:
1. Endpoint definitions with methods and paths
2. Request/response schemas
3. Authentication approach
4. Error handling strategy
5. Rate limiting considerations
6. Example requests and responses`,
    });
  }

  private async loadCustomPrompts(): Promise<void> {
    // Load custom prompts from configuration or files
    this.logger.info('Loading custom prompts...');
  }

  registerPrompt(prompt: Prompt): void {
    this.prompts.set(prompt.name, prompt);
    this.logger.debug(`Registered prompt: ${prompt.name}`);
  }

  async getPrompt(name: string, args: Record<string, any> = {}): Promise<any> {
    const prompt = this.prompts.get(name);
    
    if (!prompt) {
      throw new Error(`Prompt ${name} not found`);
    }
    
    // Fill in the template with arguments
    let filled = prompt.template;
    
    // Simple template replacement
    for (const [key, value] of Object.entries(args)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      filled = filled.replace(regex, value);
    }
    
    // Handle conditional blocks (simple implementation)
    filled = filled.replace(/{{#if (\w+)}}([\s\S]*?){{\/if}}/g, (match, key, content) => {
      return args[key] ? content : '';
    });
    
    return {
      messages: [
        {
          role: 'user',
          content: filled,
        },
      ],
    };
  }

  getPrompts(): any[] {
    const prompts = [];
    
    for (const [name, prompt] of this.prompts) {
      prompts.push({
        name: name,
        description: prompt.description,
        arguments: prompt.arguments || [],
      });
    }
    
    return prompts;
  }
}