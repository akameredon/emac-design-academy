const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const server = path.resolve(__dirname, '../.lovable-plugin/server.js');

function mcp(method, params = {}) {
  const messages = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', id: 2, method },
  ];
  if (method === 'tools/call') messages[1].params = params;
  const input = messages.map(message => JSON.stringify(message)).join('\n') + '\n';
  const result = spawnSync(process.execPath, [server], { input, encoding: 'utf8', cwd: path.resolve(__dirname, '..') });
  assert.strictEqual(result.status, 0, result.stderr);
  return result.stdout.trim().split('\n').map(line => JSON.parse(line));
}

test('MCP server lists the Lovable frontend tools', () => {
  const responses = mcp('tools/list');
  const tools = responses[1].result.tools.map(tool => tool.name);
  assert.deepStrictEqual(tools, [
    'lovable_generate_prompt',
    'lovable_scaffold',
    'lovable_audit',
    'lovable_checklist'
  ]);
});

test('MCP server generates a complete Lovable prompt', () => {
  const responses = mcp('tools/call', {
    name: 'lovable_generate_prompt',
    arguments: { brief: 'a course dashboard', audience: 'design students', goal: 'continue a lesson', style: 'bold and friendly' }
  });
  const text = JSON.parse(responses[1].result.content[0].text);
  assert.ok(text.includes('a course dashboard'));
  assert.ok(text.includes('continue a lesson'));
});

test('MCP server scaffolds and audits a frontend', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'lovable-plugin-'));
  try {
    const target = path.join(temporary, 'app');
    const scaffoldResponses = mcp('tools/call', {
      name: 'lovable_scaffold',
      arguments: { target, name: 'Test Academy' }
    });
    const scaffold = JSON.parse(scaffoldResponses[1].result.content[0].text);
    assert.strictEqual(scaffold.files.length, 5);
    assert.ok(fs.existsSync(path.join(target, 'package.json')));

    const auditResponses = mcp('tools/call', {
      name: 'lovable_audit',
      arguments: { target }
    });
    const audit = JSON.parse(auditResponses[1].result.content[0].text);
    assert.strictEqual(audit.ready, true);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});
