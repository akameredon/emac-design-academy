#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const ROOT = process.cwd();

const tools = {
  lovable_generate_prompt: {
    description: 'Generate a structured Lovable frontend prompt.',
    inputSchema: {
      type: 'object',
      required: ['brief', 'audience', 'goal'],
      properties: {
        brief: { type: 'string' },
        audience: { type: 'string' },
        goal: { type: 'string' },
        style: { type: 'string', default: 'clear, modern, restrained' },
        stack: { type: 'string', default: 'preserve the existing project stack' }
      }
    }
  },
  lovable_scaffold: {
    description: 'Create a Lovable-compatible Vite React project in a target directory.',
    inputSchema: {
      type: 'object',
      required: ['target'],
      properties: {
        target: { type: 'string' },
        name: { type: 'string', default: 'Lovable Front End' }
      }
    }
  },
  lovable_audit: {
    description: 'Perform a non-destructive frontend readiness audit.',
    inputSchema: {
      type: 'object',
      required: ['target'],
      properties: { target: { type: 'string' } }
    }
  },
  lovable_checklist: {
    description: 'Return the frontend acceptance checklist.',
    inputSchema: { type: 'object', properties: {} }
  }
};

function safeTarget(input) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('target is required');
  const target = path.resolve(ROOT, input);
  if (target === path.parse(target).root) throw new Error('refusing to use a filesystem root');
  return target;
}

function generatePrompt(args) {
  return `Build ${args.brief} for ${args.audience}.

Primary goal
- ${args.goal}

Visual direction
- Style: ${args.style || 'clear, modern, restrained'}
- Use a small semantic color, spacing, typography, radius, and shadow system.
- Add subtle, purposeful motion that respects prefers-reduced-motion.

Technical constraints
- ${args.stack || 'preserve the existing project stack'}
- Reuse existing components and design tokens.
- Responsive at 320, 768, 1024, and 1440 px.
- Semantic HTML, visible keyboard focus, labels, and sufficient contrast.
- Include loading, empty, error, and success states where relevant.

Interactions
- State the selected and disabled states.
- Give every form field a useful label and validation message.
- Keep every action honest; do not invent API integrations.

Acceptance criteria
- Primary goal is obvious in under five seconds.
- No page-level horizontal overflow.
- Desktop and mobile layouts are complete.
- Accessibility and reduced-motion checks pass.
- A build and relevant tests pass.`;
}

function scaffold(args) {
  const target = safeTarget(args.target);
  fs.mkdirSync(target, { recursive: true });
  fs.mkdirSync(path.join(target, 'src'), { recursive: true });
  fs.mkdirSync(path.join(target, 'public'), { recursive: true });

  const name = String(args.name || 'Lovable Front End');
  const files = {
    'package.json': JSON.stringify({
      name: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lovable-front-end',
      private: true,
      version: '0.1.0',
      type: 'module',
      scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview', test: 'node --test' },
      dependencies: { '@vitejs/plugin-react': 'latest', vite: 'latest', react: 'latest', 'react-dom': 'latest' },
      devDependencies: {}
    }, null, 2) + '\n',
    'index.html': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#171717" />
    <title>${name.replace(/[<>&]/g, '')}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,
    'src/main.jsx': `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,
    'src/App.jsx': `export default function App() {
  return (
    <main>
      <section className="hero" aria-labelledby="page-title">
        <p className="eyebrow">Lovable Front End</p>
        <h1 id="page-title">Build the next clear, useful experience.</h1>
        <p className="lede">Replace this starter with the real product goal, content, and primary action.</p>
        <button type="button">Get started</button>
      </section>
    </main>
  );
}
`,
    'src/styles.css': `:root {
  --color-bg: #f5f3ee;
  --color-surface: #ffffff;
  --color-text: #171717;
  --color-muted: #686868;
  --color-primary: #2563eb;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --radius-lg: 1.25rem;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  color: var(--color-text);
  background: var(--color-bg);
  font-synthesis: none;
}

* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; }
main { min-height: 100vh; display: grid; place-items: center; padding: var(--space-6); }
.hero { width: min(680px, 100%); padding: clamp(2rem, 8vw, 5rem); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: 0 20px 60px rgb(23 23 23 / 10%); }
.eyebrow { color: var(--color-primary); font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
h1 { max-width: 12ch; margin: var(--space-4) 0; font-size: clamp(2.5rem, 8vw, 5.5rem); line-height: .96; letter-spacing: -.05em; }
.lede { max-width: 48ch; color: var(--color-muted); font-size: 1.125rem; line-height: 1.7; }
button { min-height: 44px; margin-top: var(--space-4); border: 0; border-radius: 999px; padding: .75rem 1.25rem; color: white; background: var(--color-primary); font: inherit; font-weight: 800; cursor: pointer; }
button:focus-visible { outline: 3px solid rgb(37 99 235 / 35%); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto !important; } }
`
  };

  for (const [relative, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(target, relative)), { recursive: true });
    fs.writeFileSync(path.join(target, relative), content);
  }

  return { target, files: Object.keys(files), next: 'cd ' + JSON.stringify(target) + ' && npm install && npm run dev' };
}

function audit(args) {
  const target = safeTarget(args.target);
  const checks = [];
  function check(label, ok, detail) { checks.push({ label, ok, detail }); }
  check('Target exists', fs.existsSync(target), target);
  if (!fs.existsSync(target)) return { target, checks, ready: false };

  const packageFile = path.join(target, 'package.json');
  const srcDir = path.join(target, 'src');
  check('Package manifest', fs.existsSync(packageFile), 'package.json');
  check('Source directory', fs.existsSync(srcDir), 'src/');

  let css = '';
  let jsx = '';
  if (fs.existsSync(srcDir)) {
    for (const file of fs.readdirSync(srcDir, { recursive: true })) {
      if (typeof file !== 'string') continue;
      const absolute = path.join(srcDir, file);
      if (!fs.statSync(absolute).isFile()) continue;
      const content = fs.readFileSync(absolute, 'utf8');
      if (file.endsWith('.css')) css += '\n' + content;
      if (/\.(jsx|tsx)$/.test(file)) jsx += '\n' + content;
    }
  }

  check('Responsive viewport', fs.existsSync(path.join(target, 'index.html')) && fs.readFileSync(path.join(target, 'index.html'), 'utf8').includes('viewport'), 'index.html viewport meta');
  check('Reduced-motion support', css.includes('prefers-reduced-motion'), 'CSS media query');
  check('Focus-visible styles', css.includes('focus-visible'), 'CSS focus-visible selector');
  check('Semantic main element', jsx.includes('<main'), 'A main landmark');
  check('No obvious TODO text', !/TODO|FIXME|Lorem ipsum/i.test(jsx + css), 'Placeholder scan');
  const ready = checks.every(item => item.ok);
  return { target, ready, checks };
}

function checklist() {
  return [
    'Primary goal is clear',
    'One primary action per view',
    'Responsive at 320, 768, 1024 and 1440 px',
    'No page-level horizontal overflow',
    'Semantic landmarks and heading order',
    'Visible keyboard focus',
    'Labels and validation for form fields',
    'Loading, empty, error and success states',
    'Reduced-motion support',
    'Build and relevant tests pass'
  ];
}

function result(id, value) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] } }) + '\n');
}

function directResult(id, value) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result: value }) + '\n');
}

function error(id, code, message) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', line => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); }
  catch { return error(null, -32700, 'Parse error'); }

  if (message.method === 'initialize') {
    return directResult(message.id, {
      protocolVersion: '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: { name: 'lovable-front-end', version: '1.0.0' }
    });
  }
  if (message.method === 'tools/list') {
    return directResult(message.id, { tools: Object.entries(tools).map(([name, value]) => ({ name, ...value })) });
  }
  if (message.method === 'tools/call') {
    const name = message.params?.name;
    const args = message.params?.arguments || {};
    try {
      let value;
      if (name === 'lovable_generate_prompt') value = generatePrompt(args);
      else if (name === 'lovable_scaffold') value = scaffold(args);
      else if (name === 'lovable_audit') value = audit(args);
      else if (name === 'lovable_checklist') value = checklist();
      else throw new Error('Unknown tool: ' + name);
      return result(message.id, value);
    } catch (caught) {
      return error(message.id, -32000, caught instanceof Error ? caught.message : String(caught));
    }
  }
  if (message.method === 'notifications/initialized') return;
  return error(message.id, -32601, 'Method not found');
});
