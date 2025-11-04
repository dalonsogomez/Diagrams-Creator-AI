/**
 * System architecture diagram generator
 */

import { BaseDiagramGenerator } from './base-generator.js';
import type { AnalysisResult, GeneratorConfig } from '../types/index.js';

export class ArchitectureGenerator extends BaseDiagramGenerator {
  constructor(config: GeneratorConfig) {
    super(config, 'architecture');
  }

  protected prepareContent(analysisResult: AnalysisResult): string {
    const { content, extractedInfo } = analysisResult;

    let prepared = `CONTENT:\n${content.text}\n\n`;

    if (extractedInfo.components && extractedInfo.components.length > 0) {
      prepared += 'IDENTIFIED COMPONENTS:\n';
      extractedInfo.components.forEach(comp => {
        prepared += `- ${comp.name} (${comp.type})`;
        if (comp.description) prepared += `: ${comp.description}`;
        prepared += '\n';
      });
    }

    if (extractedInfo.relationships && extractedInfo.relationships.length > 0) {
      prepared += '\nRELATIONSHIPS:\n';
      extractedInfo.relationships.forEach(rel => {
        prepared += `- ${rel.from} -> ${rel.to}`;
        if (rel.label) prepared += ` (${rel.label})`;
        prepared += '\n';
      });
    }

    return prepared;
  }

  protected getAdditionalInstructions(analysisResult: AnalysisResult): string {
    return `Create a comprehensive system architecture diagram that:
- Shows all major components and services
- Indicates data flow and communication patterns
- Groups related components into logical layers or boundaries
- Includes external systems and integrations
- Shows databases, APIs, and other infrastructure
- Uses clear, descriptive labels`;
  }
}
