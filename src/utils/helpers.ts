/**
 * Utility functions for the Diagrams Creator AI
 */

import { promises as fs } from 'fs';
import { dirname } from 'path';
import type { DiagramType, OutputFormat, DiagramStyle } from '../types/index.js';

/**
 * Ensures a directory exists, creating it if necessary
 */
export async function ensureDirectory(filePath: string): Promise<void> {
  const dir = dirname(filePath);
  try {
    await fs.access(dir);
  } catch {
    await fs.mkdir(dir, { recursive: true });
  }
}

/**
 * Validates file existence and accessibility
 */
export async function validateFile(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Gets file extension from path
 */
export function getFileExtension(filePath: string): string {
  const parts = filePath.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/**
 * Detects programming language from file extension
 */
export function detectLanguage(filePath: string): string | undefined {
  const ext = getFileExtension(filePath);
  const languageMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    cs: 'csharp',
    go: 'go',
    rs: 'rust',
    rb: 'ruby',
    php: 'php',
    swift: 'swift',
    kt: 'kotlin',
    scala: 'scala',
    sql: 'sql',
  };
  return languageMap[ext];
}

/**
 * Gets file format for output
 */
export function getOutputExtension(format: OutputFormat): string {
  const extensions: Record<OutputFormat, string> = {
    mermaid: 'mmd',
    plantuml: 'puml',
    dot: 'dot',
  };
  return extensions[format];
}

/**
 * Sanitizes text for diagram usage
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/[<>]/g, '')
    .replace(/["']/g, '`')
    .replace(/\n/g, ' ')
    .trim();
}

/**
 * Truncates text to specified length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Formats diagram style to Mermaid theme directive
 */
export function formatMermaidStyle(style?: DiagramStyle): string {
  if (!style) return '';

  const parts: string[] = [];

  if (style.theme) {
    parts.push(`%%{init: {'theme':'${style.theme}'}}%%`);
  }

  return parts.join('\n');
}

/**
 * Validates URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Extracts domain from URL
 */
export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return '';
  }
}

/**
 * Generates a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Formats timestamp
 */
export function formatTimestamp(date: Date = new Date()): string {
  return date.toISOString();
}

/**
 * Calculates file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
}

/**
 * Chunks array into smaller arrays
 */
export function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Sleep/delay function
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    delayMs?: number;
    backoff?: boolean;
  } = {}
): Promise<T> {
  const { maxAttempts = 3, delayMs = 1000, backoff = true } = options;

  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxAttempts) {
        const delay = backoff ? delayMs * Math.pow(2, attempt - 1) : delayMs;
        await sleep(delay);
      }
    }
  }

  throw lastError;
}

/**
 * Validates diagram type
 */
export function isValidDiagramType(type: string): type is DiagramType {
  const validTypes: DiagramType[] = [
    'flow',
    'architecture',
    'sequence',
    'class',
    'database',
    'mindmap'
  ];
  return validTypes.includes(type as DiagramType);
}

/**
 * Validates output format
 */
export function isValidOutputFormat(format: string): format is OutputFormat {
  const validFormats: OutputFormat[] = ['mermaid', 'plantuml', 'dot'];
  return validFormats.includes(format as OutputFormat);
}

/**
 * Parses JSON safely
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

/**
 * Creates a logger with levels
 */
export const logger = {
  info: (message: string, ...args: any[]) => {
    console.log(`[INFO] ${message}`, ...args);
  },
  warn: (message: string, ...args: any[]) => {
    console.warn(`[WARN] ${message}`, ...args);
  },
  error: (message: string, ...args: any[]) => {
    console.error(`[ERROR] ${message}`, ...args);
  },
  debug: (message: string, ...args: any[]) => {
    if (process.env.DEBUG) {
      console.debug(`[DEBUG] ${message}`, ...args);
    }
  },
};
