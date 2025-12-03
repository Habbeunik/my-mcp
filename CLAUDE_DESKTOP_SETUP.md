# Claude Desktop Configuration

To use this MCP server with Claude Desktop, add the following to your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "resource-manager": {
      "command": "node",
      "args": [
        "/absolute/path/to/personal-mcp/dist/mcp-server.js"
      ]
    }
  }
}
```

## Development Mode

For development, you can use ts-node:

```json
{
  "mcpServers": {
    "resource-manager": {
      "command": "npm",
      "args": ["run", "mcp-server"],
      "cwd": "/absolute/path/to/personal-mcp"
    }
  }
}
```

## Testing the MCP Server

Test the server manually via stdio:

```bash
npm run mcp-server
```

Then send JSON-RPC messages:

```json
{"jsonrpc":"2.0","id":1,"method":"resources/list","params":{}}
```
