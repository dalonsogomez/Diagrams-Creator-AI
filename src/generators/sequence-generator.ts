/**
 * Sequence diagram generator
 */

import { BaseDiagramGenerator } from './base-generator.js';
import type { AnalysisResult, GeneratorConfig } from '../types/index.js';

export class SequenceGenerator extends BaseDiagramGenerator {
  constructor(config: GeneratorConfig) {
    super(config, 'sequence');
  }

  protected prepareContent(analysisResult: AnalysisResult): string {
    const { content, extractedInfo } = analysisResult;

    let prepared = `CONTENT:\n${content.text}\n\n`;

    if (extractedInfo.components && extractedInfo.components.length > 0) {
      prepared += 'PARTICIPANTS/ACTORS:\n';
      extractedInfo.components.forEach(comp => {
        prepared += `- ${comp.name}\n`;
      });
    }

    if (extractedInfo.flows && extractedInfo.flows.length > 0) {
      prepared += '\nINTERACTION STEPS:\n';
      extractedInfo.flows.forEach((flow, idx) => {
        prepared += `${idx + 1}. ${flow.label}\n`;
      });
    }

    return prepared;
  }

  protected getAdditionalInstructions(analysisResult: AnalysisResult): string {
    return `Create a detailed sequence diagram that:
- Shows all participating actors/systems
- Displays message flow in chronological order
- Includes both request and response messages
- Uses activation boxes to show when objects are active
- Adds notes for important clarifications
- Shows asynchronous messages if applicable`;
  }
}
