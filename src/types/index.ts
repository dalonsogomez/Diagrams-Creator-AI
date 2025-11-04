/**
 * Types and interfaces for the Diagrams Creator AI
 */

export type DiagramType =
  | 'flow'          // Flow diagrams (process flow)
  | 'architecture'  // System architecture
  | 'sequence'      // Sequence diagrams
  | 'class'         // Class diagrams
  | 'database'      // Database models (ERD)
  | 'mindmap';      // Mind maps

export type OutputFormat =
  | 'mermaid'       // Mermaid syntax (default)
  | 'plantuml'      // PlantUML syntax
  | 'dot';          // DOT/Graphviz syntax

export type InputSource =
  | 'file'          // File path
  | 'url'           // URL
  | 'text';         // Direct text input

export interface GeneratorConfig {
  apiKey: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface GenerateOptions {
  type: DiagramType;
  format?: OutputFormat;
  source: InputSource;
  input: string;
  outputPath?: string;
  style?: DiagramStyle;
}

export interface DiagramStyle {
  theme?: 'default' | 'dark' | 'forest' | 'neutral';
  direction?: 'TB' | 'BT' | 'LR' | 'RL'; // Top-Bottom, Bottom-Top, Left-Right, Right-Left
  colors?: {
    primary?: string;
    secondary?: string;
    background?: string;
    text?: string;
  };
}

export interface ProcessedContent {
  text: string;
  metadata: {
    sourceType: InputSource;
    originalPath?: string;
    fileType?: string;
    size?: number;
    language?: string;
  };
  structure?: {
    sections?: string[];
    classes?: string[];
    functions?: string[];
    imports?: string[];
    entities?: string[];
  };
}

export interface AnalysisResult {
  content: ProcessedContent;
  extractedInfo: {
    components?: Component[];
    relationships?: Relationship[];
    flows?: Flow[];
    entities?: Entity[];
    concepts?: Concept[];
  };
}

export interface Component {
  name: string;
  type: string;
  description?: string;
  properties?: string[];
  methods?: string[];
}

export interface Relationship {
  from: string;
  to: string;
  type: 'association' | 'inheritance' | 'composition' | 'aggregation' | 'dependency' | 'flow';
  label?: string;
  multiplicity?: string;
}

export interface Flow {
  id: string;
  label: string;
  from?: string;
  to?: string;
  type: 'start' | 'end' | 'process' | 'decision' | 'data' | 'subprocess';
  condition?: string;
}

export interface Entity {
  name: string;
  type: 'entity' | 'table' | 'collection';
  attributes: Attribute[];
  primaryKey?: string;
  indexes?: string[];
}

export interface Attribute {
  name: string;
  type: string;
  nullable?: boolean;
  unique?: boolean;
  defaultValue?: any;
}

export interface Concept {
  id: string;
  label: string;
  level: number;
  parent?: string;
  children?: string[];
  description?: string;
}

export interface DiagramResult {
  code: string;
  format: OutputFormat;
  type: DiagramType;
  metadata: {
    generatedAt: Date;
    model: string;
    tokensUsed?: number;
  };
  saveToFile: (path: string) => Promise<void>;
}

export interface BatchGenerateOptions {
  inputs: GenerateOptions[];
  parallel?: boolean;
  continueOnError?: boolean;
}

export interface BatchResult {
  results: Array<DiagramResult | Error>;
  successful: number;
  failed: number;
  totalTime: number;
}

export interface FileProcessorOptions {
  encoding?: BufferEncoding;
  maxSize?: number;
}

export interface URLProcessorOptions {
  timeout?: number;
  maxDepth?: number;
  followRedirects?: boolean;
}

export interface CodeAnalysisOptions {
  language?: string;
  includeComments?: boolean;
  includePrivate?: boolean;
}

export interface AIPromptContext {
  diagramType: DiagramType;
  outputFormat: OutputFormat;
  content: string;
  style?: DiagramStyle;
  additionalInstructions?: string;
}

export interface AIResponse {
  diagram: string;
  explanation?: string;
  suggestions?: string[];
  tokensUsed: number;
}

export class DiagramGenerationError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message);
    this.name = 'DiagramGenerationError';
  }
}

export class ProcessingError extends Error {
  constructor(
    message: string,
    public source: InputSource,
    public input: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ProcessingError';
  }
}

export class AIError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'AIError';
  }
}
