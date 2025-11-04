/**
 * Flow diagram generator
 */

import { BaseDiagramGenerator } from './base-generator.js';
import type { AnalysisResult, GeneratorConfig } from '../types/index.js';

export class FlowGenerator extends BaseDiagramGenerator {
  constructor(config: GeneratorConfig) {
    super(config, 'flow');
  }

  protected prepareContent(analysisResult: AnalysisResult): string {
    const { content, extractedInfo } = analysisResult;

    let prepared = `CONTENT:\n${content.text}\n\n`;

    if (extractedInfo.flows && extractedInfo.flows.length > 0) {
      prepared += 'IDENTIFIED STEPS:\n';
      extractedInfo.flows.forEach((flow, idx) => {
        prepared += `${idx + 1}. ${flow.label}\n`;
      });
    }

    if (content.structure?.sections && content.structure.sections.length > 0) {
      prepared += '\nSECTIONS:\n';
      content.structure.sections.forEach(section => {
        prepared += `- ${section}\n`;
      });
    }

    return prepared;
  }

  protected getAdditionalInstructions(analysisResult: AnalysisResult): string {
    return `Create a clear process flow diagram that:
- Shows the sequence of steps from start to finish
- Uses decision diamonds for conditional logic
- Includes clear labels on all connections
- Groups related steps if appropriate
- Highlights the main flow path`;
  }
}
