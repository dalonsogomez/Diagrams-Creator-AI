/**
 * Class diagram generator
 */

import { BaseDiagramGenerator } from './base-generator.js';
import type { AnalysisResult, GeneratorConfig } from '../types/index.js';

export class ClassGenerator extends BaseDiagramGenerator {
  constructor(config: GeneratorConfig) {
    super(config, 'class');
  }

  protected prepareContent(analysisResult: AnalysisResult): string {
    const { content, extractedInfo } = analysisResult;

    let prepared = `CONTENT:\n${content.text}\n\n`;

    if (content.structure?.classes && content.structure.classes.length > 0) {
      prepared += 'IDENTIFIED CLASSES:\n';
      content.structure.classes.forEach(className => {
        prepared += `- ${className}\n`;
      });
    }

    if (content.structure?.functions && content.structure.functions.length > 0) {
      prepared += '\nFUNCTIONS/METHODS:\n';
      content.structure.functions.slice(0, 20).forEach(funcName => {
        prepared += `- ${funcName}\n`;
      });
    }

    if (extractedInfo.relationships && extractedInfo.relationships.length > 0) {
      prepared += '\nRELATIONSHIPS:\n';
      extractedInfo.relationships.forEach(rel => {
        prepared += `- ${rel.from} ${rel.type} ${rel.to}\n`;
      });
    }

    return prepared;
  }

  protected getAdditionalInstructions(analysisResult: AnalysisResult): string {
    return `Create a comprehensive class diagram that:
- Shows all classes with their attributes and methods
- Indicates access modifiers (+, -, #, ~)
- Displays inheritance relationships
- Shows composition and aggregation
- Includes interfaces and abstract classes if applicable
- Uses proper UML notation and cardinality`;
  }
}
