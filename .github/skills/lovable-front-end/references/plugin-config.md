# Plugin configuration

The plugin exposes local, deterministic tools. It does not claim to use a Lovable account or public API unless
one is explicitly supplied by the project.

Project MCP configuration:

```json
{
  "servers": {
    "lovable-front-end": {
      "type": "stdio",
      "command": "node",
      "args": [".lovable-plugin/server.js"]
    }
  }
}
```
