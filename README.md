# MCP Resource Manager

A desktop application for managing MCP (Model Context Protocol) resources with a GUI, built with Electron, React, and TypeScript.

## Features

- 📁 **Resource Management**: Store and organize text, files, and URLs
- 🔍 **Full-Text Search**: Fast search with SQLite FTS5 and FlexSearch
- 📂 **Collections**: Organize resources into collections
- 🖥️ **Desktop GUI**: Electron-based interface with React
- 🔌 **MCP Server**: Expose resources to Claude Desktop via stdio

## Architecture

Built with **Clean Architecture**:
- **Domain**: Entities, value objects, repository interfaces
- **Application**: Services, DTOs, use cases
- **Infrastructure**: SQLite, file processing, search indexing
- **Interfaces**: MCP server (stdio), GUI (Electron/React)

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

Run the Electron GUI:
```bash
npm run dev
```

Run the MCP server (for Claude Desktop):
```bash
npm run mcp-server
```

### Testing

```bash
npm test
```

## Claude Desktop Integration

See [CLAUDE_DESKTOP_SETUP.md](./CLAUDE_DESKTOP_SETUP.md) for instructions on connecting this MCP server to Claude Desktop.

## Project Structure

```
src/
├── domain/              # Business logic
│   ├── entities/        # Resource, Collection
│   ├── value-objects/   # ResourceURI, ResourceContent
│   └── repositories/    # Interfaces
├── application/         # Use cases
│   ├── services/        # ResourceService, etc.
│   └── dto/             # Data transfer objects
├── infrastructure/      # External concerns
│   ├── persistence/     # SQLite repositories
│   ├── file-processing/ # PDF, DOCX, etc.
│   └── search/          # FlexSearch indexer
└── interfaces/          # Adapters
    ├── mcp/             # MCP server (stdio)
    └── gui/             # Electron + React
```

## Tech Stack

- **Runtime**: Electron, Node.js
- **Frontend**: React, TypeScript, Tailwind CSS, React Router
- **Backend**: SQLite (better-sqlite3), FlexSearch
- **MCP**: @modelcontextprotocol/sdk
- **File Processing**: pdf-parse, mammoth, marked
- **Testing**: Vitest
