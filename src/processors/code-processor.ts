/**
 * Source code file processor
 */

import { promises as fs } from 'fs';
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import type { ProcessedContent, FileProcessorOptions, CodeAnalysisOptions } from '../types/index.js';
import { logger, detectLanguage } from '../utils/helpers.js';

export class CodeProcessor {
  /**
   * Processes a source code file
   */
  async process(
    filePath: string,
    options: FileProcessorOptions & CodeAnalysisOptions = {}
  ): Promise<ProcessedContent> {
    const { encoding = 'utf-8', language } = options;

    logger.debug('Processing code file', { filePath });

    try {
      const content = await fs.readFile(filePath, encoding);
      const stats = await fs.stat(filePath);
      const detectedLang = language || detectLanguage(filePath);

      let structure: ProcessedContent['structure'] = {};

      // Parse JavaScript/TypeScript
      if (detectedLang === 'javascript' || detectedLang === 'typescript') {
        structure = this.parseJavaScript(content);
      }
      // Parse Python
      else if (detectedLang === 'python') {
        structure = this.parsePython(content);
      }
      // Parse Java
      else if (detectedLang === 'java') {
        structure = this.parseJava(content);
      }
      // Generic parsing for other languages
      else {
        structure = this.parseGeneric(content);
      }

      logger.info('Code processed successfully', {
        language: detectedLang,
        classes: structure.classes?.length || 0,
        functions: structure.functions?.length || 0,
      });

      return {
        text: content,
        metadata: {
          sourceType: 'file',
          originalPath: filePath,
          fileType: 'code',
          size: stats.size,
          language: detectedLang,
        },
        structure,
      };

    } catch (error: any) {
      logger.error('Failed to process code', { filePath, error: error.message });
      throw new Error(`Code processing failed: ${error.message}`);
    }
  }

  /**
   * Parses JavaScript/TypeScript code
   */
  private parseJavaScript(content: string): ProcessedContent['structure'] {
    const classes: string[] = [];
    const functions: string[] = [];
    const imports: string[] = [];

    try {
      const ast = acorn.parse(content, {
        ecmaVersion: 'latest',
        sourceType: 'module',
      });

      walk.simple(ast, {
        ClassDeclaration(node: any) {
          if (node.id?.name) {
            classes.push(node.id.name);
          }
        },
        FunctionDeclaration(node: any) {
          if (node.id?.name) {
            functions.push(node.id.name);
          }
        },
        ImportDeclaration(node: any) {
          if (node.source?.value) {
            imports.push(node.source.value);
          }
        },
      });

    } catch (error) {
      logger.warn('Failed to parse JavaScript AST, using regex fallback');
      return this.parseGeneric(content);
    }

    return { classes, functions, imports };
  }

  /**
   * Parses Python code (regex-based)
   */
  private parsePython(content: string): ProcessedContent['structure'] {
    const classes: string[] = [];
    const functions: string[] = [];
    const imports: string[] = [];

    // Extract classes
    const classMatches = content.matchAll(/class\s+(\w+)/g);
    for (const match of classMatches) {
      classes.push(match[1]);
    }

    // Extract functions
    const funcMatches = content.matchAll(/def\s+(\w+)/g);
    for (const match of funcMatches) {
      functions.push(match[1]);
    }

    // Extract imports
    const importMatches = content.matchAll(/(?:from\s+(\S+)\s+)?import\s+(.+)/g);
    for (const match of importMatches) {
      imports.push(match[1] || match[2]);
    }

    return { classes, functions, imports };
  }

  /**
   * Parses Java code (regex-based)
   */
  private parseJava(content: string): ProcessedContent['structure'] {
    const classes: string[] = [];
    const functions: string[] = [];
    const imports: string[] = [];

    // Extract classes
    const classMatches = content.matchAll(/(?:public\s+)?class\s+(\w+)/g);
    for (const match of classMatches) {
      classes.push(match[1]);
    }

    // Extract methods
    const methodMatches = content.matchAll(/(?:public|private|protected)\s+(?:\w+\s+)?(\w+)\s*\(/g);
    for (const match of methodMatches) {
      if (match[1] !== 'class' && match[1] !== 'interface') {
        functions.push(match[1]);
      }
    }

    // Extract imports
    const importMatches = content.matchAll(/import\s+(.+);/g);
    for (const match of importMatches) {
      imports.push(match[1]);
    }

    return { classes, functions, imports };
  }

  /**
   * Generic parsing for unknown languages
   */
  private parseGeneric(content: string): ProcessedContent['structure'] {
    const classes: string[] = [];
    const functions: string[] = [];

    // Try to find class-like definitions
    const classPatterns = [
      /class\s+(\w+)/gi,
      /interface\s+(\w+)/gi,
      /struct\s+(\w+)/gi,
      /type\s+(\w+)/gi,
    ];

    for (const pattern of classPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        if (!classes.includes(match[1])) {
          classes.push(match[1]);
        }
      }
    }

    // Try to find function-like definitions
    const funcPatterns = [
      /function\s+(\w+)/gi,
      /def\s+(\w+)/gi,
      /func\s+(\w+)/gi,
      /fn\s+(\w+)/gi,
      /(\w+)\s*\(/g, // Generic function call pattern
    ];

    for (const pattern of funcPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        if (!functions.includes(match[1]) && match[1].length > 2) {
          functions.push(match[1]);
        }
      }
    }

    return {
      classes: [...new Set(classes)],
      functions: [...new Set(functions)].slice(0, 50), // Limit to avoid noise
    };
  }
}
