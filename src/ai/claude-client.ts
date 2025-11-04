/**
 * Claude AI Client for diagram generation
 */

import Anthropic from '@anthropic-ai/sdk';
import type {
  GeneratorConfig,
  AIPromptContext,
  AIResponse,
  AIError,
  DiagramType,
  OutputFormat,
  DiagramStyle
} from '../types/index.js';
import { logger, retry } from '../utils/helpers.js';

export class ClaudeClient {
  private client: Anthropic;
  private config: Required<GeneratorConfig>;

  constructor(config: GeneratorConfig) {
    if (!config.apiKey) {
      throw new Error('Anthropic API key is required');
    }

    this.config = {
      apiKey: config.apiKey,
      model: config.model || 'claude-3-5-sonnet-20241022',
      maxTokens: config.maxTokens || 4096,
      temperature: config.temperature || 0.3,
    };

    this.client = new Anthropic({
      apiKey: this.config.apiKey,
    });

    logger.debug('Claude client initialized', {
      model: this.config.model,
      maxTokens: this.config.maxTokens,
    });
  }

  /**
   * Generates a diagram using Claude AI
   */
  async generateDiagram(context: AIPromptContext): Promise<AIResponse> {
    const prompt = this.buildPrompt(context);

    logger.debug('Sending request to Claude', {
      type: context.diagramType,
      format: context.outputFormat,
      contentLength: context.content.length,
    });

    try {
      const response = await retry(
        () => this.client.messages.create({
          model: this.config.model,
          max_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
          messages: [{
            role: 'user',
            content: prompt,
          }],
        }),
        {
          maxAttempts: 3,
          delayMs: 1000,
          backoff: true,
        }
      );

      const textContent = response.content.find(c => c.type === 'text');
      if (!textContent || textContent.type !== 'text') {
        throw new Error('No text content in Claude response');
      }

      const diagramCode = this.extractDiagramCode(textContent.text, context.outputFormat);

      logger.info('Diagram generated successfully', {
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
      });

      return {
        diagram: diagramCode,
        explanation: this.extractExplanation(textContent.text),
        suggestions: this.extractSuggestions(textContent.text),
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
      };

    } catch (error: any) {
      logger.error('Failed to generate diagram', error);

      const aiError: AIError = new Error(
        `Claude AI error: ${error.message}`
      ) as AIError;
      aiError.name = 'AIError';
      aiError.statusCode = error.status;
      aiError.response = error.error;

      throw aiError;
    }
  }

  /**
   * Builds the prompt for Claude based on diagram type and format
   */
  private buildPrompt(context: AIPromptContext): string {
    const { diagramType, outputFormat, content, style, additionalInstructions } = context;

    const basePrompt = `You are an expert technical diagram generator. Your task is to analyze the provided content and create a professional ${diagramType} diagram in ${outputFormat} format.

CONTENT TO ANALYZE:
${content}

REQUIREMENTS:
${this.getRequirementsForType(diagramType, outputFormat)}

${style ? this.getStyleInstructions(style, outputFormat) : ''}

${additionalInstructions ? `ADDITIONAL INSTRUCTIONS:\n${additionalInstructions}\n` : ''}

RESPONSE FORMAT:
1. First, provide the complete ${outputFormat} code inside a code block
2. Then, optionally provide a brief explanation
3. Finally, optionally provide suggestions for improvement

Generate a clean, professional, and accurate diagram. Focus on clarity and proper syntax.`;

    return basePrompt;
  }

  /**
   * Gets specific requirements for each diagram type and format
   */
  private getRequirementsForType(type: DiagramType, format: OutputFormat): string {
    const requirements: Record<DiagramType, Record<OutputFormat, string>> = {
      flow: {
        mermaid: `- Use Mermaid flowchart syntax (flowchart TD or LR)
- Include start and end nodes
- Use appropriate shapes: rectangles for processes, diamonds for decisions
- Label all connections clearly
- Keep it organized and easy to read`,
        plantuml: `- Use PlantUML activity diagram syntax
- Include start (*top) and end (*bottom) nodes
- Use proper activity notation
- Add swimlanes if multiple actors are involved`,
        dot: `- Use DOT/Graphviz syntax with digraph
- Define nodes with appropriate shapes
- Use clear edge labels
- Organize layout hierarchically`,
      },
      architecture: {
        mermaid: `- Use Mermaid C4, graph, or flowchart syntax
- Show all major components/services
- Indicate communication patterns and protocols
- Use boxes/rectangles for components
- Show databases, APIs, and external services`,
        plantuml: `- Use PlantUML component or deployment diagram
- Show components, interfaces, and dependencies
- Use appropriate stereotypes
- Include external systems`,
        dot: `- Use DOT subgraphs for layers/tiers
- Show components as nodes
- Indicate dependencies with edges
- Use clusters for grouping`,
      },
      sequence: {
        mermaid: `- Use Mermaid sequenceDiagram syntax
- Include all participants
- Show message flow chronologically
- Use activation boxes where appropriate
- Include return messages`,
        plantuml: `- Use PlantUML sequence diagram syntax
- Define all participants
- Show messages with arrows
- Include lifelines and activations
- Add notes for clarification`,
        dot: `- Create a timeline-based graph
- Show actors and objects
- Represent messages as edges
- Maintain temporal order`,
      },
      class: {
        mermaid: `- Use Mermaid classDiagram syntax
- Include class names, attributes, and methods
- Show relationships: inheritance, composition, association
- Use proper cardinality notation
- Include access modifiers (+, -, #)`,
        plantuml: `- Use PlantUML class diagram syntax
- Define classes with attributes and methods
- Show all relationships with proper notation
- Include interfaces and abstract classes
- Use stereotypes where appropriate`,
        dot: `- Represent classes as record nodes
- Show attributes and methods
- Use different edge styles for relationships
- Include inheritance hierarchy`,
      },
      database: {
        mermaid: `- Use Mermaid erDiagram syntax
- Define all entities (tables)
- Include all attributes with types
- Show relationships: one-to-one, one-to-many, many-to-many
- Mark primary keys (PK) and foreign keys (FK)`,
        plantuml: `- Use PlantUML entity relationship syntax
- Define entities with attributes
- Show relationships and cardinality
- Include primary and foreign keys
- Add constraints where relevant`,
        dot: `- Use DOT with record shapes for tables
- List all fields with types
- Show foreign key relationships
- Indicate primary keys`,
      },
      mindmap: {
        mermaid: `- Use Mermaid mindmap syntax
- Start with central concept
- Branch into main topics
- Add sub-topics hierarchically
- Keep it balanced and organized`,
        plantuml: `- Use PlantUML mindmap syntax
- Define root node
- Add branches for main concepts
- Include sub-branches
- Use proper indentation`,
        dot: `- Create a tree/graph structure
- Central node as root
- Branch nodes for concepts
- Use appropriate layout (radial if possible)
- Keep hierarchy clear`,
      },
    };

    return requirements[type]?.[format] || 'Generate an appropriate diagram for the content.';
  }

  /**
   * Gets style instructions for the diagram
   */
  private getStyleInstructions(style: DiagramStyle, format: OutputFormat): string {
    if (format !== 'mermaid') {
      return ''; // Style instructions are primarily for Mermaid
    }

    let instructions = 'STYLE PREFERENCES:\n';

    if (style.theme) {
      instructions += `- Use theme: ${style.theme}\n`;
    }

    if (style.direction) {
      instructions += `- Set direction: ${style.direction}\n`;
    }

    if (style.colors) {
      instructions += `- Apply custom colors where possible\n`;
    }

    return instructions;
  }

  /**
   * Extracts diagram code from Claude's response
   */
  private extractDiagramCode(response: string, format: OutputFormat): string {
    // Try to extract code from code blocks
    const codeBlockRegex = /```(?:mermaid|plantuml|dot)?\n([\s\S]*?)```/;
    const match = response.match(codeBlockRegex);

    if (match && match[1]) {
      return match[1].trim();
    }

    // If no code block, try to find format-specific syntax
    if (format === 'mermaid') {
      const mermaidMatch = response.match(/((?:graph|flowchart|sequenceDiagram|classDiagram|erDiagram|mindmap)[\s\S]*)/i);
      if (mermaidMatch) {
        return mermaidMatch[1].trim();
      }
    }

    // Fall back to returning the entire response
    logger.warn('Could not extract code block, returning full response');
    return response.trim();
  }

  /**
   * Extracts explanation from response
   */
  private extractExplanation(response: string): string | undefined {
    const explanationMatch = response.match(/(?:explanation|description):\s*([^\n]+)/i);
    return explanationMatch?.[1]?.trim();
  }

  /**
   * Extracts suggestions from response
   */
  private extractSuggestions(response: string): string[] | undefined {
    const suggestionsMatch = response.match(/suggestions?:\s*\n((?:[-*]\s*.+\n?)+)/i);
    if (suggestionsMatch) {
      return suggestionsMatch[1]
        .split('\n')
        .filter(s => s.trim())
        .map(s => s.replace(/^[-*]\s*/, '').trim());
    }
    return undefined;
  }

  /**
   * Analyzes content structure (helper for analyzers)
   */
  async analyzeContent(content: string, analysisType: string): Promise<any> {
    const prompt = `Analyze the following content and extract structured information for ${analysisType}.

CONTENT:
${content}

Provide a JSON response with the extracted structure.`;

    try {
      const response = await this.client.messages.create({
        model: this.config.model,
        max_tokens: 2048,
        temperature: 0.1,
        messages: [{
          role: 'user',
          content: prompt,
        }],
      });

      const textContent = response.content.find(c => c.type === 'text');
      if (textContent && textContent.type === 'text') {
        try {
          return JSON.parse(textContent.text);
        } catch {
          return { raw: textContent.text };
        }
      }

      return {};
    } catch (error) {
      logger.error('Failed to analyze content', error);
      return {};
    }
  }
}
