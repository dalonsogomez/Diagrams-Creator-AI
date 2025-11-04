/**
 * URL content processor
 */

import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import type { ProcessedContent, URLProcessorOptions } from '../types/index.js';
import { logger, isValidUrl, extractDomain } from '../utils/helpers.js';

export class URLProcessor {
  /**
   * Processes content from a URL
   */
  async process(
    url: string,
    options: URLProcessorOptions = {}
  ): Promise<ProcessedContent> {
    const { timeout = 30000, followRedirects = true } = options;

    logger.debug('Processing URL', { url });

    if (!isValidUrl(url)) {
      throw new Error(`Invalid URL: ${url}`);
    }

    try {
      const response = await fetch(url, {
        redirect: followRedirects ? 'follow' : 'manual',
        headers: {
          'User-Agent': 'Diagrams-Creator-AI/1.0',
        },
        signal: AbortSignal.timeout(timeout),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type') || '';
      let text = '';
      let structure: ProcessedContent['structure'] = {};

      // Handle HTML content
      if (contentType.includes('text/html')) {
        const html = await response.text();
        const result = this.parseHTML(html);
        text = result.text;
        structure = result.structure;
      }
      // Handle JSON content
      else if (contentType.includes('application/json')) {
        const json = await response.json();
        text = JSON.stringify(json, null, 2);
        structure = { sections: this.extractJSONStructure(json) };
      }
      // Handle plain text
      else if (contentType.includes('text/plain')) {
        text = await response.text();
      }
      // Handle markdown
      else if (contentType.includes('text/markdown')) {
        text = await response.text();
      }
      // Default to text
      else {
        text = await response.text();
      }

      logger.info('URL processed successfully', {
        domain: extractDomain(url),
        contentType,
        length: text.length,
      });

      return {
        text,
        metadata: {
          sourceType: 'url',
          originalPath: url,
          fileType: this.detectFileTypeFromContentType(contentType),
        },
        structure,
      };

    } catch (error: any) {
      logger.error('Failed to process URL', { url, error: error.message });
      throw new Error(`URL processing failed: ${error.message}`);
    }
  }

  /**
   * Parses HTML and extracts text content
   */
  private parseHTML(html: string): { text: string; structure: ProcessedContent['structure'] } {
    const $ = cheerio.load(html);

    // Remove script and style tags
    $('script, style, nav, footer, header').remove();

    // Extract main content
    const mainContent =
      $('main').text() ||
      $('article').text() ||
      $('.content').text() ||
      $('body').text();

    // Extract headings for structure
    const sections: string[] = [];
    $('h1, h2, h3, h4, h5, h6').each((_, el) => {
      const text = $(el).text().trim();
      if (text) {
        sections.push(text);
      }
    });

    // Extract code blocks
    const codeBlocks: string[] = [];
    $('pre code, code').each((_, el) => {
      const code = $(el).text().trim();
      if (code && code.length > 10) {
        codeBlocks.push(code);
      }
    });

    // Clean up whitespace
    const cleanedText = mainContent
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();

    return {
      text: cleanedText,
      structure: {
        sections: sections.length > 0 ? sections : undefined,
      },
    };
  }

  /**
   * Extracts structure from JSON
   */
  private extractJSONStructure(json: any, prefix = ''): string[] {
    const sections: string[] = [];

    if (typeof json === 'object' && json !== null) {
      for (const key in json) {
        const path = prefix ? `${prefix}.${key}` : key;
        sections.push(path);

        if (typeof json[key] === 'object' && !Array.isArray(json[key])) {
          sections.push(...this.extractJSONStructure(json[key], path));
        }
      }
    }

    return sections;
  }

  /**
   * Detects file type from content type
   */
  private detectFileTypeFromContentType(contentType: string): string {
    if (contentType.includes('html')) return 'html';
    if (contentType.includes('json')) return 'json';
    if (contentType.includes('markdown')) return 'markdown';
    if (contentType.includes('xml')) return 'xml';
    return 'text';
  }
}
