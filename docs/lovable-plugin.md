# Lovable front-end plugin

This repository includes a reusable Lovable-compatible frontend bundle:

- A reusable agent skill at [.github/skills/lovable-front-end/SKILL.md](../.github/skills/lovable-front-end/SKILL.md).
- Prompt, design-system, and acceptance references.
- A local MCP-style JSON-RPC tool server at [.lovable-plugin/server.js](../.lovable-plugin/server.js).
- A VS Code MCP configuration at [.vscode/mcp.json](../.vscode/mcp.json).

## Available tools

| Tool | Purpose |
| --- | --- |
| `lovable_generate_prompt` | Convert a brief into a Lovable implementation prompt |
| `lovable_scaffold` | Generate a Vite and React starter |
| `lovable_audit` | Audit responsive, semantic, focus, placeholder, and motion basics |
| `lovable_checklist` | Return a frontend release checklist |

## Use in another project

Copy these paths:

- `.github/skills/lovable-front-end/`
- `.lovable-plugin/`
- `.vscode/mcp.json`

Then open the project in VS Code and keep Node.js 18 or newer available.

## Lovable workflow

1. Run `lovable_generate_prompt` or use the prompt template.
2. Paste the result into Lovable with existing project context.
3. Bring the implementation back into source control.
4. Run `lovable_audit` against the project.
5. Run the project's build and tests.

The tool does not claim to publish, sync, or access Lovable projects. Lovable account operations must be
performed through the provider Lovable exposes or a separately configured authenticated integration.
