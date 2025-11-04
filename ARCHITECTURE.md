# Architecture Documentation

## Overview

Diagrams Creator AI is an intelligent tool that analyzes various content sources and automatically generates professional technical diagrams using Claude AI.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLI Interface                        │
│                      (src/cli.ts)                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   Diagram Generator                          │
│                   (src/index.ts)                            │
│  - Orchestrates the entire generation process               │
│  - Manages all generator instances                          │
└───────┬──────────────────────────────────┬──────────────────┘
        │                                  │
        ▼                                  ▼
┌──────────────────┐            ┌──────────────────────────┐
│ Content Analyzer │            │  Diagram Generators      │
│  (analyzers/)    │            │   (generators/)          │
│                  │            │                          │
│  - Coordinates   │            │  - Flow Generator        │
│    processors    │            │  - Architecture Gen.     │
│  - Extracts info │            │  - Sequence Generator    │
└────────┬─────────┘            │  - Class Generator       │
         │                      │  - Database Generator    │
         ▼                      │  - Mindmap Generator     │
┌──────────────────┐            └────────┬─────────────────┘
│   Processors     │                     │
│  (processors/)   │                     ▼
│                  │            ┌──────────────────────────┐
│  - PDF Proc.     │            │    Claude AI Client      │
│  - Markdown Proc.│            │    (ai/claude-client.ts) │
│  - Code Proc.    │            │                          │
│  - URL Proc.     │            │  - API Integration       │
└──────────────────┘            │  - Prompt Engineering    │
                                │  - Response Processing   │
                                └──────────────────────────┘
```

## Component Details

### 1. CLI Interface (`src/cli.ts`)
**Responsibility**: User interaction and command handling

**Key Features**:
- Command parsing (analyze, batch, list, examples)
- Input validation
- Progress indication with spinners
- Formatted output display

**Commands**:
- `analyze`: Generate a single diagram
- `batch`: Process multiple files
- `list`: Show available options
- `examples`: Display usage examples

### 2. Diagram Generator (`src/index.ts`)
**Responsibility**: Central orchestration

**Key Methods**:
- `generateFromFile()`: Process file input
- `generateFromUrl()`: Process URL input
- `generateFromText()`: Process text input
- `generateBatch()`: Process multiple inputs

**Workflow**:
1. Receives user request
2. Routes to Content Analyzer
3. Gets analysis results
4. Selects appropriate generator
5. Returns diagram result

### 3. Content Analyzer (`src/analyzers/content-analyzer.ts`)
**Responsibility**: Content processing coordination

**Functions**:
- Determines source type
- Routes to appropriate processor
- Extracts structured information
- Returns analysis results

**Output**: `AnalysisResult` containing:
- Processed text content
- Metadata (source, type, size)
- Extracted structure (classes, functions, entities)

### 4. Processors (`src/processors/`)
**Responsibility**: Format-specific content extraction

#### PDF Processor
- Uses `pdf-parse` library
- Extracts text from PDF files
- Identifies sections and structure

#### Markdown Processor
- Uses `marked` library
- Parses markdown structure
- Extracts headings and code blocks

#### Code Processor
- Language detection
- AST parsing for JS/TS (using `acorn`)
- Regex-based parsing for other languages
- Extracts classes, functions, imports

#### URL Processor
- Fetches web content
- HTML parsing with `cheerio`
- JSON handling
- Content cleaning and extraction

### 5. Diagram Generators (`src/generators/`)
**Responsibility**: Type-specific diagram generation

#### Base Generator (`base-generator.ts`)
Provides common functionality:
- Claude AI integration
- Content preparation
- Post-processing
- File saving

#### Specialized Generators
Each extends `BaseGenerator`:

**Flow Generator**:
- Identifies process steps
- Creates flowchart syntax
- Handles decision points

**Architecture Generator**:
- Identifies components
- Maps relationships
- Shows system structure

**Sequence Generator**:
- Identifies participants
- Tracks message flow
- Shows temporal order

**Class Generator**:
- Extracts class structure
- Shows relationships
- Includes methods/attributes

**Database Generator**:
- Parses SQL schemas
- Creates ERD diagrams
- Shows table relationships

**Mindmap Generator**:
- Identifies hierarchy
- Creates tree structure
- Organizes concepts

### 6. Claude AI Client (`src/ai/claude-client.ts`)
**Responsibility**: AI interaction

**Key Features**:
- API request handling
- Prompt construction
- Response parsing
- Error handling with retries

**Prompt Strategy**:
1. Provides context about diagram type
2. Includes content to analyze
3. Specifies output format requirements
4. Adds style preferences
5. Requests specific diagram syntax

## Data Flow

```
Input (File/URL/Text)
    ↓
Content Analyzer
    ↓
Processor (PDF/MD/Code/URL)
    ↓
Processed Content + Structure
    ↓
Diagram Generator (type-specific)
    ↓
Claude AI Client
    ↓
AI-Generated Diagram Code
    ↓
Post-Processing
    ↓
Output (Mermaid/PlantUML/DOT)
```

## Technology Stack

### Core Dependencies
- **TypeScript**: Type-safe development
- **Anthropic SDK**: Claude AI integration
- **Commander**: CLI framework
- **Chalk & Ora**: Terminal UI/UX

### Processing Libraries
- **pdf-parse**: PDF extraction
- **marked**: Markdown parsing
- **acorn**: JavaScript AST parsing
- **cheerio**: HTML parsing
- **node-fetch**: HTTP requests

### Development Tools
- **TypeScript Compiler**: Build system
- **Jest**: Testing framework
- **ESLint**: Code quality

## Design Patterns

### 1. Strategy Pattern
Different processors for different file types, all implementing common interface.

### 2. Factory Pattern
Diagram Generator creates appropriate generator based on type.

### 3. Template Method Pattern
Base Generator defines skeleton, specialized generators implement specifics.

### 4. Builder Pattern
Prompt construction builds complex prompts step by step.

## Configuration

### Environment Variables
```
ANTHROPIC_API_KEY - Required API key
ANTHROPIC_MODEL - Model selection (optional)
DEFAULT_OUTPUT_FORMAT - Default format (optional)
OUTPUT_DIRECTORY - Output location (optional)
DEBUG - Enable debug logging (optional)
```

## Error Handling

### Error Types
1. **ProcessingError**: File/URL processing failures
2. **AIError**: Claude API failures
3. **DiagramGenerationError**: Generation failures

### Recovery Strategy
- Retry with exponential backoff for network errors
- Detailed error messages for user errors
- Debug mode for troubleshooting

## Performance Considerations

### Optimization Strategies
1. **Parallel Processing**: Batch operations run in parallel
2. **Content Truncation**: Large files are summarized
3. **Response Caching**: (Future enhancement)
4. **Streaming**: (Future enhancement for large outputs)

### Limits
- File size: 50MB default (configurable)
- URL timeout: 30 seconds
- API tokens: 4096 max output
- Batch size: No hard limit (memory-dependent)

## Security

### Best Practices
1. API keys via environment variables
2. Input validation and sanitization
3. URL allowlist (optional)
4. File type restrictions
5. Size limits to prevent DoS

## Testing Strategy

### Unit Tests
- Processors: Format-specific parsing
- Generators: Diagram code generation
- Utilities: Helper functions

### Integration Tests
- End-to-end diagram generation
- API integration
- File processing

### Test Coverage Goals
- Core functions: 80%+
- Processors: 70%+
- Generators: 60%+

## Future Enhancements

### Planned Features
1. **Caching**: Cache analysis results
2. **Templates**: Custom diagram templates
3. **Themes**: Extensive theme library
4. **Plugins**: Extension system
5. **Web UI**: Browser-based interface
6. **Export**: PNG/SVG rendering
7. **Collaboration**: Multi-user support
8. **Version Control**: Diagram versioning

### Potential Integrations
- GitHub Actions
- VS Code Extension
- Confluence/Notion plugins
- CI/CD pipeline integration
