/**
 * PDF file processor
 */

import { promises as fs } from 'fs';
import pdfParse from 'pdf-parse';
import type { ProcessedContent, FileProcessorOptions } from '../types/index.js';
import { logger, formatFileSize } from '../utils/helpers.js';

export class PDFProcessor {
  /**
   * Processes a PDF file and extracts text content
   */
  async process(
    filePath: string,
    options: FileProcessorOptions = {}
  ): Promise<ProcessedContent> {
    const { maxSize = 50 * 1024 * 1024 } = options; // 50MB default

    logger.debug('Processing PDF file', { filePath });

    try {
      // Read file
      const stats = await fs.stat(filePath);

      if (stats.size > maxSize) {
        throw new Error(
          `File size ${formatFileSize(stats.size)} exceeds maximum ${formatFileSize(maxSize)}`
        );
      }

      const dataBuffer = await fs.readFile(filePath);

      // Parse PDF
      const data = await pdfParse(dataBuffer);

      logger.info('PDF processed successfully', {
        pages: data.numpages,
        size: formatFileSize(stats.size),
      });

      return {
        text: data.text,
        metadata: {
          sourceType: 'file',
          originalPath: filePath,
          fileType: 'pdf',
          size: stats.size,
        },
        structure: {
          sections: this.extractSections(data.text),
        },
      };

    } catch (error: any) {
      logger.error('Failed to process PDF', { filePath, error: error.message });
      throw new Error(`PDF processing failed: ${error.message}`);
    }
  }

  /**
   * Extracts sections from PDF text
   */
  private extractSections(text: string): string[] {
    const sections: string[] = [];

    // Split by common section headers (numbered or capitalized)
    const lines = text.split('\n');
    let currentSection = '';

    for (const line of lines) {
      const trimmed = line.trim();

      // Check if it's a section header (numbered, all caps, or starts with #)
      if (
        /^\d+\./.test(trimmed) ||
        /^[A-Z][A-Z\s]{5,}$/.test(trimmed) ||
        /^#+\s/.test(trimmed)
      ) {
        if (currentSection) {
          sections.push(currentSection.trim());
        }
        currentSection = trimmed;
      } else {
        currentSection += ' ' + trimmed;
      }
    }

    if (currentSection) {
      sections.push(currentSection.trim());
    }

    return sections.filter(s => s.length > 0);
  }
}
