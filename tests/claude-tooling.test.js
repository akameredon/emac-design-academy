const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Claude project config enables the reviewed frontend plugin and test hook', () => {
  const settings = JSON.parse(read('.claude/settings.json'));
  assert.equal(settings.enabledPlugins['frontend-design@claude-plugins-official'], true);
  assert.equal(settings.extraKnownMarketplaces['claude-plugins-official'].source.repo, 'anthropics/claude-plugins-official');
  assert.equal(settings.hooks.PostToolUse[0].matcher, 'Write|Edit');
  assert.match(settings.hooks.PostToolUse[0].hooks[0].command, /test-after-edit\.cjs/);
  assert.match(read('.claude/hooks/test-after-edit.cjs'), /spawnSync\(process\.execPath, \['--test'\]/);
});

test('Claude skills and MCP config include OpenUI, web 3D, Lovable and optional Blender', () => {
  const mcp = JSON.parse(read('.mcp.json'));
  const packageJson = JSON.parse(read('package.json'));
  const skillLock = JSON.parse(read('skills-lock.json'));

  assert.ok(fs.existsSync(path.join(root, '.claude/skills/openui/SKILL.md')));
  assert.ok(fs.existsSync(path.join(root, '.claude/skills/web-3d/SKILL.md')));
  assert.ok(fs.existsSync(path.join(root, '.claude/skills/lovable-frontend/SKILL.md')));
  assert.ok(skillLock.skills.openui);
  assert.ok(mcp.mcpServers['lovable-front-end']);
  assert.equal(mcp.mcpServers.blender.command, 'uvx');
  assert.match(packageJson.dependencies['@react-three/fiber'], /^\^9\./);
  assert.match(packageJson.dependencies.three, /^\^0\./);
});

test('learning UI uses the installed 3D scene and OpenUI renderer with honest offline states', () => {
  const app = read('src/gamified/App.tsx');
  const scene = read('src/gamified/DesignScene.tsx');
  const tutor = read('src/gamified/OpenUiTutor.tsx');
  const css = read('src/gamified/styles.css');

  assert.match(app, /lazy\(\(\) => import\('\.\/DesignScene'\)\)/);
  assert.match(app, /aria-label="Rotate design left"/);
  assert.match(app, /aria-label="Rotate design right"/);
  assert.match(scene, /fallback=\{/);
  assert.match(scene, /onPointerMove=\{handlePointerMove\}/);
  assert.match(tutor, /createLibrary/);
  assert.match(tutor, /<Renderer/);
  assert.match(tutor, /Live AI is not connected/);
  assert.match(css, /prefers-reduced-motion/);
});
