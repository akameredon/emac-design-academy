# Lovable Front-End Plugin

A reusable local MCP-style tool for Lovable-compatible frontend work.

## Tools

- `lovable_generate_prompt` creates a structured implementation prompt.
- `lovable_scaffold` creates a Vite + React starter.
- `lovable_audit` checks responsive, semantic, placeholder, and motion basics.
- `lovable_checklist` returns an acceptance checklist.

## Run directly

```bash
node .lovable-plugin/server.js
```

The server speaks newline-delimited JSON-RPC 2.0 over stdio.

## Use as a skill

The reusable skill is in `.github/skills/lovable-front-end/SKILL.md`.
