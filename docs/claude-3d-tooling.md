# Claude Code and 3D tooling

This repository includes project-scoped Claude Code guidance, an official frontend-design plugin declaration, an OpenUI skill, a web-3D skill, and a post-edit test hook.

## Claude Code

1. Open the repository root in Claude Code and accept the workspace trust prompt.
2. Restart or reload the Claude Code session. The project settings declare Anthropic's official `frontend-design` plugin; Claude Code fetches it from the official marketplace.
3. The OpenUI skill is installed under `.claude/skills/openui`. The local `web-3d` skill documents the project's React Three Fiber conventions.
4. The post-edit hook runs `node --test` after edits to source, API, test, server or package files. It does not run for documentation-only changes.

## Web 3D

The app's dependencies include Three.js, React Three Fiber, Drei and Three.js TypeScript types. React Three Fiber 9 pairs with this project's React 19 version. Use `.claude/skills/web-3d/SKILL.md` before adding a scene.

## Optional Blender MCP

The project MCP config retains the Lovable frontend server and adds the third-party `mcp-for-blender` server. Blender MCP can execute Python in a connected Blender process, so approve and use it only in a trusted workspace.

The current Codespaces environment has no Claude Code CLI, `uvx`, or Blender installation, so the Blender host/add-on cannot be installed or tested here. On a machine with Blender installed, install the official `uv` tool, run `uvx mcp-for-blender setup`, enable its Blender add-on, then approve the `blender` project server in Claude Code. Restart Claude Code and Blender after setup. If you do not want Blender integration, remove only the `blender` entry from `.mcp.json`.

The `mcp-for-blender` project is third-party and not made by Blender:
https://github.com/ahujasid/mcp-for-blender

## Checks

```bash
npm test
npm run build:gamified
```
