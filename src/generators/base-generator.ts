/**
 * Base diagram generator
 */

import { promises as fs } from 'fs';
import { ClaudeClient } from '../ai/claude-client.js';
import type {
  DiagramResult,
  DiagramType,
  OutputFormat,
  DiagramStyle,
  AnalysisResult,
  GeneratorConfig,
} from '../types/index.js';
import { logger, ensureDirectory, getOutputExtension, formatTimestamp } from '../utils/helpers.js';

export abstract class BaseDiagramGenerator {
  protected claudeClient: ClaudeClient;
  protected diagramType: DiagramType;

  constructor(config: GeneratorConfig, diagramType: DiagramType) {
    this.claudeClient = new ClaudeClient(config);
    this.diagramType = diagramType;
  }

  /**
   * Generates a diagram from analyzed content
   */
  async generate(
    analysisResult: AnalysisResult,
    format: OutputFormat = 'mermaid',
    style?: DiagramStyle
  ): Promise<DiagramResult> {
    logger.info(`Generating ${this.diagramType} diagram`, { format });

    const startTime = Date.now();

    try {
      // Prepare content for AI
      const content = this.prepareContent(analysisResult);

      // Generate diagram using Claude
      const aiResponse = await this.claudeClient.generateDiagram({
        diagramType: this.diagramType,
        outputFormat: format,
        content,
        style,
        additionalInstructions: this.getAdditionalInstructions(analysisResult),
      });

      // Post-process the diagram code
      const processedCode = this.postProcess(aiResponse.diagram, format);

      const endTime = Date.now();
      logger.info(`Diagram generated in ${endTime - startTime}ms`, {
        tokensUsed: aiResponse.tokensUsed,
      });

      return {
        code: processedCode,
        format,
        type: this.diagramType,
        metadata: {
          generatedAt: new Date(),
          model: 'claude-3-5-sonnet-20241022',
          tokensUsed: aiResponse.tokensUsed,
        },
        saveToFile: async (path: string) => {
          await ensureDirectory(path);
          await fs.writeFile(path, processedCode, 'utf-8');
          logger.info(`Diagram saved to ${path}`);
        },
      };

    } catch (error) {
      logger.error(`Failed to generate ${this.diagramType} diagram`, error);
      throw error;
    }
  }

  /**
   * Prepares content for AI processing (to be implemented by subclasses)
   */
  protected abstract prepareContent(analysisResult: AnalysisResult): string;

  /**
   * Gets additional instructions specific to the diagram type
   */
  protected abstract getAdditionalInstructions(analysisResult: AnalysisResult): string;

  /**
   * Post-processes the generated diagram code
   */
  protected postProcess(code: string, format: OutputFormat): string {
    // Remove any markdown artifacts
    let processed = code.replace(/```\w*\n?/g, '').trim();

    // Ensure proper formatting based on output type
    if (format === 'mermaid') {
      processed = this.postProcessMermaid(processed);
    } else if (format === 'plantuml') {
      processed = this.postProcessPlantUML(processed);
    }

    return processed;
  }

  /**
   * Post-processes Mermaid diagrams
   */
  protected postProcessMermaid(code: string): string {
    // Ensure it starts with a diagram type
    const validStarts = [
      'graph', 'flowchart', 'sequenceDiagram', 'classDiagram',
      'erDiagram', 'mindmap', 'gitGraph', 'pie', 'journey'
    ];

    const hasValidStart = validStarts.some(start =>
      code.trim().toLowerCase().startsWith(start.toLowerCase())
    );

    if (!hasValidStart) {
      logger.warn('Mermaid diagram may not have valid start keyword');
    }

    return code;
  }

  /**
   * Post-processes PlantUML diagrams
   */
  protected postProcessPlantUML(code: string): string {
    // Ensure it has @startuml and @enduml
    let processed = code;

    if (!processed.includes('@startuml')) {
      processed = '@startuml\n' + processed;
    }

    if (!processed.includes('@enduml')) {
      processed = processed + '\n@enduml';
    }

    return processed;
  }

  /**
   * Generates file name based on diagram type and timestamp
   */
  protected generateFileName(format: OutputFormat, prefix?: string): string {
    const timestamp = formatTimestamp().replace(/[:.]/g, '-');
    const ext = getOutputExtension(format);
    const name = prefix || this.diagramType;
    return `${name}-${timestamp}.${ext}`;
  }
}
