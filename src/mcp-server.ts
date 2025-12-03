#!/usr/bin/env node
import { DatabaseConnection } from './infrastructure/persistence/sqlite/DatabaseConnection';
import { SQLiteResourceRepository } from './infrastructure/persistence/sqlite/SQLiteResourceRepository';
import { FileProcessorFactory } from './infrastructure/file-processing/FileProcessorFactory';
import { FlexSearchIndexer } from './infrastructure/search/FlexSearchIndexer';
import { ResourceService } from './application/services/ResourceService';
import { StdioMCPServer } from './interfaces/mcp/server/StdioMCPServer';

async function main() {
  // Initialize infrastructure
  DatabaseConnection.getInstance();
  const resourceRepo = new SQLiteResourceRepository();
  const fileProcessorFactory = new FileProcessorFactory();
  const searchIndexer = new FlexSearchIndexer();

  // Initialize service
  const resourceService = new ResourceService(resourceRepo, fileProcessorFactory, searchIndexer);

  // Start MCP server
  const mcpServer = new StdioMCPServer(resourceService);
  await mcpServer.start();
}

main().catch((error) => {
  console.error('Failed to start MCP server:', error);
  process.exit(1);
});
