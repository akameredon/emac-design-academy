# Claude Code project guide

## Project shape

- The product is a Node-served design academy with a separate React 19, TypeScript, Vite and Tailwind learning interface.
- `index.html` routes learners to the Astra UI/UX course; `?legacy=1` keeps the original app available.
- `src/gamified/App.tsx` and `src/gamified/styles.css` own the current React learning experience.
- Preserve the existing routes, legacy experience, accessibility, responsive behavior and reduced-motion support.

## Working agreements

- Read existing code and reuse its patterns before adding dependencies or abstractions.
- Keep changes surgical. Do not add mock integrations or claim a service is connected when it is not.
- Keep credentials out of client code, tracked files and logs. OpenUI Gateway keys belong on the server only.
- For frontend work, follow `.github/skills/lovable-front-end/SKILL.md`; focused Claude skills are in `.claude/skills/`.
- For 3D web work, use the `web-3d` skill and keep semantic HTML controls alongside any WebGL canvas.
- Blender MCP is optional and requires a separately installed Blender host and `uvx`; do not assume it is available.

## Validation

- Run `npm test` for behavior and regression coverage.
- Run `npm run build:gamified` for changes to the React learning interface.
- Do not commit generated secrets or local runtime data.
