'use strict';

const path = require('node:path');
const { spawnSync } = require('node:child_process');

async function main() {
  let input = '';
  for await (const chunk of process.stdin) input += chunk;

  let event;
  try {
    event = JSON.parse(input);
  } catch (error) {
    console.error(`Could not parse Claude Code hook input: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const projectDir = path.resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
  const changedPath = event.tool_input?.file_path || event.tool_input?.path;
  if (typeof changedPath !== 'string' || changedPath.length === 0) return;

  const absolutePath = path.resolve(projectDir, changedPath);
  const relativePath = path.relative(projectDir, absolutePath);
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    console.error('Skipping tests for a path outside the project.');
    return;
  }

  const sourceChange =
    /^(src|js|api|tests)\//.test(relativePath) ||
    /^(server\.js|package(?:-lock)?\.json)$/.test(relativePath);
  if (!sourceChange) return;

  const result = spawnSync(process.execPath, ['--test'], {
    cwd: projectDir,
    stdio: 'inherit'
  });

  if (result.error) {
    console.error(`Could not run project tests: ${result.error.message}`);
    process.exitCode = 1;
    return;
  }

  process.exitCode = result.status ?? 1;
}

main().catch(error => {
  console.error(`Claude Code test hook failed: ${error.message}`);
  process.exitCode = 1;
});
