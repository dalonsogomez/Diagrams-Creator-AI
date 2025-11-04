#!/usr/bin/env node

/**
 * CLI for Diagrams Creator AI
 */

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { config as dotenvConfig } from 'dotenv';
import { DiagramGenerator } from './index.js';
import type { DiagramType, OutputFormat, DiagramStyle } from './types/index.js';
import { isValidDiagramType, isValidOutputFormat } from './utils/helpers.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
dotenvConfig();

// Get package version
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const packageJson = JSON.parse(
  readFileSync(join(__dirname, '../package.json'), 'utf-8')
);

const program = new Command();

// Configure CLI
program
  .name('diagrams-ai')
  .description('AI-powered technical diagram generator')
  .version(packageJson.version);

// Analyze command - main command
program
  .command('analyze')
  .description('Analyze content and generate a diagram')
  .option('-f, --file <path>', 'Path to file (PDF, MD, code, etc.)')
  .option('-u, --url <url>', 'URL to analyze')
  .option('-t, --text <text>', 'Direct text input')
  .option(
    '-T, --type <type>',
    'Diagram type: flow, architecture, sequence, class, database, mindmap',
    'flow'
  )
  .option(
    '-F, --format <format>',
    'Output format: mermaid, plantuml, dot',
    'mermaid'
  )
  .option('-o, --output <path>', 'Output file path')
  .option('--theme <theme>', 'Diagram theme: default, dark, forest, neutral')
  .option('--direction <dir>', 'Diagram direction: TB, BT, LR, RL')
  .action(async (options) => {
    const spinner = ora('Initializing...').start();

    try {
      // Validate inputs
      const { file, url, text, type, format, output, theme, direction } = options;

      if (!file && !url && !text) {
        spinner.fail('Error: You must provide --file, --url, or --text');
        process.exit(1);
      }

      if (!isValidDiagramType(type)) {
        spinner.fail(`Error: Invalid diagram type "${type}"`);
        console.log('Valid types:', DiagramGenerator.getAvailableTypes().join(', '));
        process.exit(1);
      }

      if (!isValidOutputFormat(format)) {
        spinner.fail(`Error: Invalid output format "${format}"`);
        console.log('Valid formats:', DiagramGenerator.getAvailableFormats().join(', '));
        process.exit(1);
      }

      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        spinner.fail('Error: ANTHROPIC_API_KEY environment variable is required');
        console.log('\nPlease set your API key:');
        console.log('  export ANTHROPIC_API_KEY=your_api_key');
        console.log('  or create a .env file with ANTHROPIC_API_KEY=your_api_key');
        process.exit(1);
      }

      // Create generator
      spinner.text = 'Initializing diagram generator...';
      const generator = new DiagramGenerator({
        apiKey,
        model: process.env.ANTHROPIC_MODEL,
      });

      // Prepare style
      const style: DiagramStyle | undefined = (theme || direction)
        ? {
            theme: theme as any,
            direction: direction as any,
          }
        : undefined;

      // Generate diagram
      let result;

      if (file) {
        spinner.text = `Analyzing file: ${file}...`;
        result = await generator.generateFromFile({
          filePath: file,
          type: type as DiagramType,
          format: format as OutputFormat,
          outputPath: output,
          style,
        });
      } else if (url) {
        spinner.text = `Fetching and analyzing URL: ${url}...`;
        result = await generator.generateFromUrl({
          url,
          type: type as DiagramType,
          format: format as OutputFormat,
          outputPath: output,
          style,
        });
      } else if (text) {
        spinner.text = 'Analyzing text...';
        result = await generator.generateFromText({
          text,
          type: type as DiagramType,
          format: format as OutputFormat,
          outputPath: output,
          style,
        });
      }

      spinner.succeed('Diagram generated successfully!');

      // Display results
      console.log('\n' + chalk.bold.cyan('Generated Diagram:'));
      console.log(chalk.gray('─'.repeat(60)));
      console.log(result!.code);
      console.log(chalk.gray('─'.repeat(60)));

      console.log('\n' + chalk.bold('Metadata:'));
      console.log(`  Type: ${chalk.green(result!.type)}`);
      console.log(`  Format: ${chalk.green(result!.format)}`);
      console.log(`  Tokens used: ${chalk.yellow(result!.metadata.tokensUsed || 'N/A')}`);
      console.log(`  Generated at: ${chalk.gray(result!.metadata.generatedAt.toISOString())}`);

      if (output) {
        console.log(`\n${chalk.green('✓')} Saved to: ${chalk.bold(output)}`);
      }

      console.log('\n' + chalk.dim('Tip: Copy the diagram code to visualize it online:'));
      console.log(chalk.dim('  Mermaid: https://mermaid.live'));
      console.log(chalk.dim('  PlantUML: https://www.plantuml.com/plantuml'));

    } catch (error: any) {
      spinner.fail('Failed to generate diagram');
      console.error('\n' + chalk.red('Error:'), error.message);
      if (process.env.DEBUG) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

// List command - show available options
program
  .command('list')
  .description('List available diagram types and formats')
  .action(() => {
    console.log('\n' + chalk.bold.cyan('Available Diagram Types:'));
    DiagramGenerator.getAvailableTypes().forEach(type => {
      console.log(`  ${chalk.green('•')} ${type}`);
    });

    console.log('\n' + chalk.bold.cyan('Available Output Formats:'));
    DiagramGenerator.getAvailableFormats().forEach(format => {
      console.log(`  ${chalk.green('•')} ${format}`);
    });

    console.log('\n' + chalk.bold.cyan('Available Themes:'));
    ['default', 'dark', 'forest', 'neutral'].forEach(theme => {
      console.log(`  ${chalk.green('•')} ${theme}`);
    });

    console.log('');
  });

// Batch command - process multiple files
program
  .command('batch')
  .description('Generate diagrams from multiple files')
  .argument('<files...>', 'Files to process')
  .option(
    '-T, --type <type>',
    'Diagram type for all files',
    'flow'
  )
  .option(
    '-F, --format <format>',
    'Output format',
    'mermaid'
  )
  .option('-o, --output-dir <dir>', 'Output directory', './output')
  .option('-p, --parallel', 'Process files in parallel', true)
  .action(async (files, options) => {
    const spinner = ora('Processing batch...').start();

    try {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        spinner.fail('Error: ANTHROPIC_API_KEY environment variable is required');
        process.exit(1);
      }

      const generator = new DiagramGenerator({ apiKey });

      const inputs = files.map((file: string, idx: number) => ({
        source: 'file' as const,
        input: file,
        type: options.type as DiagramType,
        format: options.format as OutputFormat,
        outputPath: `${options.outputDir}/diagram-${idx + 1}.${
          options.format === 'mermaid' ? 'mmd' :
          options.format === 'plantuml' ? 'puml' : 'dot'
        }`,
      }));

      spinner.text = `Processing ${files.length} files...`;

      const result = await generator.generateBatch({
        inputs,
        parallel: options.parallel,
        continueOnError: true,
      });

      spinner.succeed('Batch processing complete!');

      console.log('\n' + chalk.bold('Results:'));
      console.log(`  ${chalk.green('✓')} Successful: ${result.successful}`);
      console.log(`  ${chalk.red('✗')} Failed: ${result.failed}`);
      console.log(`  ${chalk.gray('⏱')}  Total time: ${result.totalTime}ms`);

      if (result.failed > 0) {
        console.log('\n' + chalk.yellow('Some files failed to process. Check the logs above.'));
      }

    } catch (error: any) {
      spinner.fail('Batch processing failed');
      console.error('\n' + chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });

// Examples command
program
  .command('examples')
  .description('Show usage examples')
  .action(() => {
    console.log('\n' + chalk.bold.cyan('Usage Examples:') + '\n');

    console.log(chalk.yellow('1. Generate a flow diagram from a markdown file:'));
    console.log('   diagrams-ai analyze --file ./process.md --type flow\n');

    console.log(chalk.yellow('2. Create an architecture diagram from a URL:'));
    console.log('   diagrams-ai analyze --url https://example.com/api-docs --type architecture\n');

    console.log(chalk.yellow('3. Generate a class diagram from code:'));
    console.log('   diagrams-ai analyze --file ./src/main.ts --type class --output diagram.mmd\n');

    console.log(chalk.yellow('4. Create a sequence diagram from text:'));
    console.log('   diagrams-ai analyze --text "User logs in, server validates, returns token" --type sequence\n');

    console.log(chalk.yellow('5. Generate a database ERD from SQL:'));
    console.log('   diagrams-ai analyze --file ./schema.sql --type database --format plantuml\n');

    console.log(chalk.yellow('6. Process multiple files:'));
    console.log('   diagrams-ai batch ./docs/*.md --type flow --output-dir ./diagrams\n');

    console.log(chalk.dim('For more information, visit: https://github.com/yourrepo\n'));
  });

// Parse arguments
program.parse();
