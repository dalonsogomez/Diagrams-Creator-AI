/**
 * Mind map diagram generator
 */

import { BaseDiagramGenerator } from './base-generator.js';
import type { AnalysisResult, GeneratorConfig } from '../types/index.js';

export class MindmapGenerator extends BaseDiagramGenerator {
  constructor(config: GeneratorConfig) {
    super(config, 'mindmap');
  }

  protected prepareContent(analysisResult: AnalysisResult): string {
    const { content, extractedInfo } = analysisResult;

    let prepared = `CONTENT:\n${content.text}\n\n`;

    if (content.structure?.sections && content.structure.sections.length > 0) {
      prepared += 'IDENTIFIED SECTIONS/TOPICS:\n';
      content.structure.sections.forEach(section => {
        prepared += `- ${section}\n`;
      });
    }

    if (extractedInfo.concepts && extractedInfo.concepts.length > 0) {
      prepared += '\nCONCEPTS:\n';
      extractedInfo.concepts.forEach(concept => {
        const indent = '  '.repeat(concept.level);
        prepared += `${indent}- ${concept.label}`;
        if (concept.description) prepared += `: ${concept.description}`;
        prepared += '\n';
      });
    }

    return prepared;
  }

  protected getAdditionalInstructions(analysisResult: AnalysisResult): string {
    return `Create a well-organized mind map that:
- Identifies the central concept/topic
- Branches into main categories/themes
- Adds sub-branches for related concepts
- Maintains a balanced, radial structure
- Uses clear, concise labels
- Organizes information hierarchically`;
  }
}
