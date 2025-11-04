/**
 * Main content analyzer that coordinates processors and AI analysis
 */

import { PDFProcessor } from '../processors/pdf-processor.js';
import { MarkdownProcessor } from '../processors/markdown-processor.js';
import { CodeProcessor } from '../processors/code-processor.js';
import { URLProcessor } from '../processors/url-processor.js';
import type {
  ProcessedContent,
  AnalysisResult,
  InputSource,
  FileProcessorOptions,
  URLProcessorOptions,
  CodeAnalysisOptions,
} from '../types/index.js';
import { logger, getFileExtension, isValidUrl } from '../utils/helpers.js';

export class ContentAnalyzer {
  private pdfProcessor: PDFProcessor;
  private markdownProcessor: MarkdownProcessor;
  private codeProcessor: CodeProcessor;
  private urlProcessor: URLProcessor;

  constructor() {
    this.pdfProcessor = new PDFProcessor();
    this.markdownProcessor = new MarkdownProcessor();
    this.codeProcessor = new CodeProcessor();
    this.urlProcessor = new URLProcessor();
  }

  /**
   * Analyzes content from various sources
   */
  async analyze(
    source: InputSource,
    input: string,
    options?: FileProcessorOptions | URLProcessorOptions | CodeAnalysisOptions
  ): Promise<AnalysisResult> {
    logger.debug('Analyzing content', { source, input: input.substring(0, 50) });

    let processedContent: ProcessedContent;

    switch (source) {
      case 'file':
        processedContent = await this.analyzeFile(input, options);
        break;
      case 'url':
        processedContent = await this.analyzeUrl(input, options as URLProcessorOptions);
        break;
      case 'text':
        processedContent = this.analyzeText(input);
        break;
      default:
        throw new Error(`Unknown source type: ${source}`);
    }

    // Extract additional information from processed content
    const extractedInfo = this.extractInformation(processedContent);

    logger.info('Content analysis complete', {
      source,
      textLength: processedContent.text.length,
      hasStructure: !!processedContent.structure,
    });

    return {
      content: processedContent,
      extractedInfo,
    };
  }

  /**
   * Analyzes a file based on its extension
   */
  private async analyzeFile(
    filePath: string,
    options?: FileProcessorOptions | CodeAnalysisOptions
  ): Promise<ProcessedContent> {
    const ext = getFileExtension(filePath);

    // PDF files
    if (ext === 'pdf') {
      return await this.pdfProcessor.process(filePath, options);
    }

    // Markdown files
    if (ext === 'md' || ext === 'markdown') {
      return await this.markdownProcessor.process(filePath, options);
    }

    // Code files
    const codeExtensions = [
      'js', 'jsx', 'ts', 'tsx',
      'py', 'java', 'cpp', 'c', 'cs',
      'go', 'rs', 'rb', 'php',
      'swift', 'kt', 'scala', 'sql',
    ];

    if (codeExtensions.includes(ext)) {
      return await this.codeProcessor.process(filePath, options as CodeAnalysisOptions);
    }

    // Text files and others - try markdown processor
    return await this.markdownProcessor.process(filePath, options);
  }

  /**
   * Analyzes content from a URL
   */
  private async analyzeUrl(
    url: string,
    options?: URLProcessorOptions
  ): Promise<ProcessedContent> {
    if (!isValidUrl(url)) {
      throw new Error(`Invalid URL: ${url}`);
    }

    return await this.urlProcessor.process(url, options);
  }

  /**
   * Analyzes plain text input
   */
  private analyzeText(text: string): ProcessedContent {
    return {
      text,
      metadata: {
        sourceType: 'text',
      },
    };
  }

  /**
   * Extracts structured information from processed content
   */
  private extractInformation(content: ProcessedContent): AnalysisResult['extractedInfo'] {
    const info: AnalysisResult['extractedInfo'] = {};

    // Extract components from structure
    if (content.structure?.classes) {
      info.components = content.structure.classes.map(name => ({
        name,
        type: 'class',
      }));
    }

    // Extract entities from database-related content
    if (content.metadata.language === 'sql') {
      info.entities = this.extractSQLEntities(content.text);
    }

    // Extract flows from procedural text
    if (content.text.toLowerCase().includes('step') ||
        content.text.toLowerCase().includes('process')) {
      info.flows = this.extractFlows(content.text);
    }

    return info;
  }

  /**
   * Extracts SQL entities (tables)
   */
  private extractSQLEntities(sql: string): AnalysisResult['extractedInfo']['entities'] {
    const entities: AnalysisResult['extractedInfo']['entities'] = [];
    const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s*\(([\s\S]*?)\)/gi;

    let match;
    while ((match = tableRegex.exec(sql)) !== null) {
      const tableName = match[1];
      const columnsText = match[2];

      const attributes = this.parseTableColumns(columnsText);

      entities?.push({
        name: tableName,
        type: 'table',
        attributes,
      });
    }

    return entities;
  }

  /**
   * Parses SQL table columns
   */
  private parseTableColumns(columnsText: string): any[] {
    const attributes: any[] = [];
    const lines = columnsText.split(',');

    for (const line of lines) {
      const trimmed = line.trim();
      const parts = trimmed.split(/\s+/);

      if (parts.length >= 2) {
        const name = parts[0];
        const type = parts[1];

        attributes.push({
          name,
          type,
          nullable: !trimmed.includes('NOT NULL'),
          unique: trimmed.includes('UNIQUE'),
        });
      }
    }

    return attributes;
  }

  /**
   * Extracts flows from text
   */
  private extractFlows(text: string): AnalysisResult['extractedInfo']['flows'] {
    const flows: AnalysisResult['extractedInfo']['flows'] = [];
    const lines = text.split('\n');

    let flowId = 0;
    for (const line of lines) {
      const trimmed = line.trim();

      // Look for step indicators
      if (/^(?:\d+\.|step\s+\d+|[-*])\s+(.+)/i.test(trimmed)) {
        const match = trimmed.match(/^(?:\d+\.|step\s+\d+|[-*])\s+(.+)/i);
        if (match) {
          flows?.push({
            id: `step${flowId++}`,
            label: match[1],
            type: 'process',
          });
        }
      }
    }

    return flows;
  }

  /**
   * Batch analyze multiple inputs
   */
  async analyzeBatch(
    inputs: Array<{ source: InputSource; input: string; options?: any }>
  ): Promise<AnalysisResult[]> {
    logger.info('Starting batch analysis', { count: inputs.length });

    const results = await Promise.all(
      inputs.map(({ source, input, options }) =>
        this.analyze(source, input, options).catch(error => {
          logger.error('Batch analysis item failed', { source, input, error });
          throw error;
        })
      )
    );

    logger.info('Batch analysis complete', { successful: results.length });

    return results;
  }
}
