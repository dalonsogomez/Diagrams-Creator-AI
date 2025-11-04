/**
 * Markdown file processor
 */

import { promises as fs } from 'fs';
import { marked } from 'marked';
import type { ProcessedContent, FileProcessorOptions } from '../types/index.js';
import { logger } from '../utils/helpers.js';

export class MarkdownProcessor {
  /**
   * Processes a Markdown file
   */
  async process(
    filePath: string,
    options: FileProcessorOptions = {}
  ): Promise<ProcessedContent> {
    const { encoding = 'utf-8' } = options;

    logger.debug('Processing Markdown file', { filePath });

    try {
      const content = await fs.readFile(filePath, encoding);
      const stats = await fs.stat(filePath);

      // Parse markdown structure
      const tokens = marked.lexer(content);
      const sections = this.extractSections(tokens);
      const codeBlocks = this.extractCodeBlocks(tokens);

      logger.info('Markdown processed successfully', {
        sections: sections.length,
        codeBlocks: codeBlocks.length,
      });

      return {
        text: content,
        metadata: {
          sourceType: 'file',
          originalPath: filePath,
          fileType: 'markdown',
          size: stats.size,
        },
        structure: {
          sections,
        },
      };

    } catch (error: any) {
      logger.error('Failed to process Markdown', { filePath, error: error.message });
      throw new Error(`Markdown processing failed: ${error.message}`);
    }
  }

  /**
   * Extracts section headers from markdown tokens
   */
  private extractSections(tokens: marked.TokensList): string[] {
    const sections: string[] = [];

    for (const token of tokens) {
      if (token.type === 'heading') {
        sections.push(`${'#'.repeat(token.depth)} ${token.text}`);
      }
    }

    return sections;
  }

  /**
   * Extracts code blocks from markdown tokens
   */
  private extractCodeBlocks(tokens: marked.TokensList): Array<{ lang?: string; code: string }> {
    const codeBlocks: Array<{ lang?: string; code: string }> = [];

    for (const token of tokens) {
      if (token.type === 'code') {
        codeBlocks.push({
          lang: token.lang,
          code: token.text,
        });
      }
    }

    return codeBlocks;
  }
}
