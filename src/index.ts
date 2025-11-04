/**
 * Main entry point for Diagrams Creator AI
 */

import { ContentAnalyzer } from './analyzers/content-analyzer.js';
import { FlowGenerator } from './generators/flow-generator.js';
import { ArchitectureGenerator } from './generators/architecture-generator.js';
import { SequenceGenerator } from './generators/sequence-generator.js';
import { ClassGenerator } from './generators/class-generator.js';
import { DatabaseGenerator } from './generators/database-generator.js';
import { MindmapGenerator } from './generators/mindmap-generator.js';
import type {
  GeneratorConfig,
  GenerateOptions,
  DiagramResult,
  BatchGenerateOptions,
  BatchResult,
  DiagramType,
  OutputFormat,
  InputSource,
  DiagramStyle,
} from './types/index.js';
import { logger } from './utils/helpers.js';

export class DiagramGenerator {
  private config: GeneratorConfig;
  private contentAnalyzer: ContentAnalyzer;
  private generators: Map<DiagramType, any>;

  constructor(config: GeneratorConfig) {
    this.config = config;
    this.contentAnalyzer = new ContentAnalyzer();

    // Initialize all diagram generators
    this.generators = new Map([
      ['flow', new FlowGenerator(config)],
      ['architecture', new ArchitectureGenerator(config)],
      ['sequence', new SequenceGenerator(config)],
      ['class', new ClassGenerator(config)],
      ['database', new DatabaseGenerator(config)],
      ['mindmap', new MindmapGenerator(config)],
    ]);

    logger.info('DiagramGenerator initialized');
  }

  /**
   * Generates a diagram from a file
   */
  async generateFromFile(options: {
    filePath: string;
    type: DiagramType;
    format?: OutputFormat;
    outputPath?: string;
    style?: DiagramStyle;
  }): Promise<DiagramResult> {
    logger.info('Generating diagram from file', {
      filePath: options.filePath,
      type: options.type,
    });

    const analysisResult = await this.contentAnalyzer.analyze('file', options.filePath);

    const generator = this.getGenerator(options.type);
    const result = await generator.generate(
      analysisResult,
      options.format || 'mermaid',
      options.style
    );

    if (options.outputPath) {
      await result.saveToFile(options.outputPath);
    }

    return result;
  }

  /**
   * Generates a diagram from a URL
   */
  async generateFromUrl(options: {
    url: string;
    type: DiagramType;
    format?: OutputFormat;
    outputPath?: string;
    style?: DiagramStyle;
  }): Promise<DiagramResult> {
    logger.info('Generating diagram from URL', {
      url: options.url,
      type: options.type,
    });

    const analysisResult = await this.contentAnalyzer.analyze('url', options.url);

    const generator = this.getGenerator(options.type);
    const result = await generator.generate(
      analysisResult,
      options.format || 'mermaid',
      options.style
    );

    if (options.outputPath) {
      await result.saveToFile(options.outputPath);
    }

    return result;
  }

  /**
   * Generates a diagram from text
   */
  async generateFromText(options: {
    text: string;
    type: DiagramType;
    format?: OutputFormat;
    outputPath?: string;
    style?: DiagramStyle;
  }): Promise<DiagramResult> {
    logger.info('Generating diagram from text', {
      type: options.type,
      textLength: options.text.length,
    });

    const analysisResult = await this.contentAnalyzer.analyze('text', options.text);

    const generator = this.getGenerator(options.type);
    const result = await generator.generate(
      analysisResult,
      options.format || 'mermaid',
      options.style
    );

    if (options.outputPath) {
      await result.saveToFile(options.outputPath);
    }

    return result;
  }

  /**
   * Generates a diagram from any source
   */
  async generate(options: GenerateOptions): Promise<DiagramResult> {
    const { source, input, type, format, outputPath, style } = options;

    logger.info('Generating diagram', { source, type, format });

    const analysisResult = await this.contentAnalyzer.analyze(source, input);
    const generator = this.getGenerator(type);
    const result = await generator.generate(analysisResult, format || 'mermaid', style);

    if (outputPath) {
      await result.saveToFile(outputPath);
    }

    return result;
  }

  /**
   * Generates multiple diagrams in batch
   */
  async generateBatch(options: BatchGenerateOptions): Promise<BatchResult> {
    const { inputs, parallel = true, continueOnError = false } = options;

    logger.info('Starting batch generation', {
      count: inputs.length,
      parallel,
    });

    const startTime = Date.now();
    const results: Array<DiagramResult | Error> = [];
    let successful = 0;
    let failed = 0;

    if (parallel) {
      // Generate all in parallel
      const promises = inputs.map(input =>
        this.generate(input)
          .then(result => {
            successful++;
            return result;
          })
          .catch(error => {
            failed++;
            if (!continueOnError) throw error;
            return error;
          })
      );

      const settled = await Promise.allSettled(promises);
      settled.forEach(result => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push(result.reason);
        }
      });
    } else {
      // Generate sequentially
      for (const input of inputs) {
        try {
          const result = await this.generate(input);
          results.push(result);
          successful++;
        } catch (error) {
          failed++;
          if (continueOnError) {
            results.push(error as Error);
          } else {
            throw error;
          }
        }
      }
    }

    const totalTime = Date.now() - startTime;

    logger.info('Batch generation complete', {
      successful,
      failed,
      totalTime: `${totalTime}ms`,
    });

    return {
      results,
      successful,
      failed,
      totalTime,
    };
  }

  /**
   * Gets the appropriate generator for a diagram type
   */
  private getGenerator(type: DiagramType): any {
    const generator = this.generators.get(type);

    if (!generator) {
      throw new Error(`Unknown diagram type: ${type}`);
    }

    return generator;
  }

  /**
   * Lists all available diagram types
   */
  static getAvailableTypes(): DiagramType[] {
    return ['flow', 'architecture', 'sequence', 'class', 'database', 'mindmap'];
  }

  /**
   * Lists all available output formats
   */
  static getAvailableFormats(): OutputFormat[] {
    return ['mermaid', 'plantuml', 'dot'];
  }
}

// Export all types and classes
export * from './types/index.js';
export { ContentAnalyzer } from './analyzers/content-analyzer.js';
export { ClaudeClient } from './ai/claude-client.js';
