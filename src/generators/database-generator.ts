/**
 * Database/ERD diagram generator
 */

import { BaseDiagramGenerator } from './base-generator.js';
import type { AnalysisResult, GeneratorConfig } from '../types/index.js';

export class DatabaseGenerator extends BaseDiagramGenerator {
  constructor(config: GeneratorConfig) {
    super(config, 'database');
  }

  protected prepareContent(analysisResult: AnalysisResult): string {
    const { content, extractedInfo } = analysisResult;

    let prepared = `CONTENT:\n${content.text}\n\n`;

    if (extractedInfo.entities && extractedInfo.entities.length > 0) {
      prepared += 'IDENTIFIED ENTITIES/TABLES:\n';
      extractedInfo.entities.forEach(entity => {
        prepared += `\n${entity.name} (${entity.type}):\n`;
        entity.attributes.forEach(attr => {
          prepared += `  - ${attr.name}: ${attr.type}`;
          if (!attr.nullable) prepared += ' NOT NULL';
          if (attr.unique) prepared += ' UNIQUE';
          prepared += '\n';
        });
        if (entity.primaryKey) {
          prepared += `  Primary Key: ${entity.primaryKey}\n`;
        }
      });
    }

    if (extractedInfo.relationships && extractedInfo.relationships.length > 0) {
      prepared += '\nRELATIONSHIPS:\n';
      extractedInfo.relationships.forEach(rel => {
        prepared += `- ${rel.from} -> ${rel.to}`;
        if (rel.multiplicity) prepared += ` (${rel.multiplicity})`;
        prepared += '\n';
      });
    }

    return prepared;
  }

  protected getAdditionalInstructions(analysisResult: AnalysisResult): string {
    return `Create a comprehensive database ERD that:
- Shows all entities/tables with their attributes
- Marks primary keys (PK) and foreign keys (FK)
- Indicates data types for each attribute
- Shows relationships with proper cardinality (1:1, 1:N, N:M)
- Includes constraints (UNIQUE, NOT NULL) where relevant
- Groups related entities if appropriate`;
  }
}
