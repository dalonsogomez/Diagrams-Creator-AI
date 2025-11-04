# Examples

This directory contains example files for each diagram type supported by Diagrams Creator AI.

## Usage

Each subdirectory contains sample input files that demonstrate how to generate specific types of diagrams.

### Flow Diagrams

```bash
npm run cli -- analyze --file ./examples/flow/user-registration-process.md --type flow --output ./output/registration-flow.mmd
```

### Architecture Diagrams

```bash
npm run cli -- analyze --file ./examples/architecture/microservices-system.md --type architecture --output ./output/architecture.mmd
```

### Sequence Diagrams

```bash
npm run cli -- analyze --file ./examples/sequence/api-authentication-flow.md --type sequence --output ./output/auth-sequence.mmd
```

### Class Diagrams

```bash
npm run cli -- analyze --file ./examples/class/ecommerce-models.ts --type class --output ./output/class-diagram.mmd
```

### Database Diagrams

```bash
npm run cli -- analyze --file ./examples/database/ecommerce-schema.sql --type database --output ./output/database-erd.mmd
```

### Mind Maps

```bash
npm run cli -- analyze --file ./examples/mindmap/software-development-lifecycle.md --type mindmap --output ./output/sdlc-mindmap.mmd
```

## Output Formats

You can generate diagrams in different formats:

```bash
# Mermaid (default)
npm run cli -- analyze --file ./examples/flow/user-registration-process.md --type flow --format mermaid

# PlantUML
npm run cli -- analyze --file ./examples/architecture/microservices-system.md --type architecture --format plantuml

# DOT (Graphviz)
npm run cli -- analyze --file ./examples/database/ecommerce-schema.sql --type database --format dot
```

## Batch Processing

Generate diagrams for all examples at once:

```bash
npm run cli -- batch ./examples/**/*.md --type flow --output-dir ./output/batch
```

## Viewing Diagrams

After generating diagrams, you can visualize them using:

- **Mermaid**: https://mermaid.live
- **PlantUML**: https://www.plantuml.com/plantuml
- **DOT/Graphviz**: https://dreampuf.github.io/GraphvizOnline/

## Creating Your Own Examples

1. Create a file with your content (MD, PDF, code, etc.)
2. Run the analyze command with appropriate diagram type
3. Review and refine the output
4. Share your examples with the community!
