# Diagrams Creator AI 🎨

**AI-Powered Technical Diagram Generator** - Analyze files, code, and URLs to automatically create professional technical diagrams.

Inspired by Anthropic Engineering's visual communication patterns, this tool leverages Claude AI to intelligently analyze content and generate various types of technical diagrams.

## ✨ Features

- 🤖 **AI-Powered Analysis**: Uses Claude AI to understand complex technical content
- 📄 **Multiple Input Formats**: PDF, Markdown, source code, URLs, and plain text
- 🎯 **6 Diagram Types Supported**:
  - Flow Diagrams (Process Flow)
  - System Architecture
  - Sequence Diagrams
  - Class Diagrams
  - Database Models (ERD)
  - Mind Maps
- 📊 **Multiple Output Formats**: Mermaid, PlantUML, DOT (Graphviz)
- 🎨 **Clean Visual Style**: Minimalist, professional diagrams
- 🔄 **Batch Processing**: Generate multiple diagrams from multiple sources

## 🚀 Quick Start

### Installation

```bash
npm install
npm run build
```

### Configuration

Create a `.env` file:

```bash
cp .env.example .env
```

Add your Anthropic API key:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### Basic Usage

```bash
# Analyze a file
npm run cli -- analyze --file ./path/to/file.pdf --type flowchart

# Analyze a URL
npm run cli -- analyze --url https://example.com/api-docs --type architecture

# Analyze code
npm run cli -- analyze --file ./src/main.ts --type class

# Specify output format
npm run cli -- analyze --file ./docs/system.md --type architecture --format plantuml
```

## 📖 Diagram Types

### 1. Flow Diagram (Process Flow)
Visualizes workflows, business processes, and algorithms.

```bash
npm run cli -- analyze --file process-doc.md --type flow
```

### 2. System Architecture
Shows system components, services, and their interactions.

```bash
npm run cli -- analyze --file architecture.pdf --type architecture
```

### 3. Sequence Diagram
Illustrates interactions between objects over time.

```bash
npm run cli -- analyze --file api-flow.md --type sequence
```

### 4. Class Diagram
Represents object-oriented class structures and relationships.

```bash
npm run cli -- analyze --file ./src/ --type class
```

### 5. Database Model (ERD)
Creates entity-relationship diagrams for databases.

```bash
npm run cli -- analyze --file schema.sql --type database
```

### 6. Mind Map
Generates hierarchical visual representations of concepts.

```bash
npm run cli -- analyze --file notes.md --type mindmap
```

## 🏗️ Project Structure

```
diagrams-creator-ai/
├── src/
│   ├── analyzers/          # Content analyzers
│   │   ├── file-analyzer.ts
│   │   ├── url-analyzer.ts
│   │   └── code-analyzer.ts
│   ├── generators/         # Diagram generators
│   │   ├── flow-generator.ts
│   │   ├── architecture-generator.ts
│   │   ├── sequence-generator.ts
│   │   ├── class-generator.ts
│   │   ├── database-generator.ts
│   │   └── mindmap-generator.ts
│   ├── processors/         # Input processors
│   │   ├── pdf-processor.ts
│   │   ├── markdown-processor.ts
│   │   ├── code-processor.ts
│   │   └── url-processor.ts
│   ├── ai/                # AI integration
│   │   └── claude-client.ts
│   ├── types/             # TypeScript types
│   │   └── index.ts
│   ├── utils/             # Utilities
│   │   └── helpers.ts
│   ├── cli.ts             # CLI interface
│   └── index.ts           # Main entry point
├── examples/              # Usage examples
├── output/               # Generated diagrams
└── tests/                # Test files
```

## 🎨 Output Formats

### Mermaid (Default)
Modern, lightweight diagrams that render in Markdown and web browsers.

### PlantUML
Comprehensive UML diagrams with extensive customization.

### DOT (Graphviz)
Traditional graph visualization format.

## 🔧 Advanced Usage

### Programmatic API

```typescript
import { DiagramGenerator } from 'diagrams-creator-ai';

const generator = new DiagramGenerator({
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: 'claude-3-5-sonnet-20241022'
});

// From file
const diagram = await generator.generateFromFile({
  filePath: './architecture.pdf',
  type: 'architecture',
  format: 'mermaid'
});

// From URL
const diagram = await generator.generateFromUrl({
  url: 'https://api-docs.example.com',
  type: 'sequence',
  format: 'plantuml'
});

// From text
const diagram = await generator.generateFromText({
  text: 'User logs in, system validates credentials...',
  type: 'flow',
  format: 'mermaid'
});

console.log(diagram.code);
diagram.saveToFile('./output/diagram.mmd');
```

### Batch Processing

```typescript
const results = await generator.generateBatch([
  { filePath: './doc1.pdf', type: 'flow' },
  { filePath: './doc2.md', type: 'architecture' },
  { url: 'https://example.com/api', type: 'sequence' }
]);
```

## 🧪 Examples

Check the `examples/` directory for sample inputs and outputs:

- `examples/process-flow/` - Business process diagrams
- `examples/architecture/` - System architecture diagrams
- `examples/sequence/` - API interaction flows
- `examples/class/` - OOP class structures
- `examples/database/` - Database schemas
- `examples/mindmap/` - Conceptual mind maps

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - See LICENSE file for details

## 🔗 Resources

- [Mermaid Documentation](https://mermaid.js.org/)
- [PlantUML Guide](https://plantuml.com/)
- [Anthropic Claude API](https://docs.anthropic.com/)

## 💡 Inspiration

This project is inspired by Anthropic Engineering's approach to visual communication:
- Clean, minimalist design
- Clear information hierarchy
- Professional technical aesthetics
- Focus on clarity and comprehension

---

**Built with ❤️ using Claude AI**
