import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { OpenUiTutorPreview } from './OpenUiTutor';

const DesignScene = lazy(() => import('./DesignScene'));

const modules = [
  { title: 'Write a powerful AI prompt', tag: '01 · PROMPT CRAFT', time: '8 min', icon: '✦', summary: 'Turn a vague idea into a clear creative brief an image model can understand.', lesson: 'A strong prompt names the subject, audience, purpose, visual style, composition, mood and format. Give the model a clear direction instead of a pile of unrelated adjectives.', example: 'Create a bold promotional flyer for a premium Nigerian skincare brand. Show one hero product, warm studio lighting, deep emerald and soft gold, confident editorial typography, generous breathing room, portrait 4:5 composition.', task: 'Rewrite “make me a nice flyer” into a specific visual brief.' },
  { title: 'Choose a visual direction', tag: '02 · STYLE & ART DIRECTION', time: '7 min', icon: '◈', summary: 'Guide AI toward a consistent style, palette, mood and visual language.', lesson: 'Choose one visual direction before generating: editorial, minimal, cinematic, playful, luxury, documentary or illustrative. Define a small palette and repeat it. Consistency makes a design feel intentional.', example: 'Visual direction: modern editorial. Palette: midnight blue, electric cyan and warm ivory. Lighting: soft directional studio light. Texture: subtle paper grain. Mood: confident, optimistic and premium.', task: 'Pick a style, three colours and one mood for a real brand.' },
  { title: 'Build strong composition', tag: '03 · LAYOUT & HIERARCHY', time: '9 min', icon: '▧', summary: 'Make the subject, headline and message work together in one clear composition.', lesson: 'AI can create visual ingredients, but you still direct the composition. Decide what should be noticed first, second and third. Protect negative space, keep a safe edge and make the main subject unmistakable.', example: 'One dominant product image in the upper half, a short headline below it, supporting copy in one compact block, and a single clear action at the bottom.', task: 'Arrange a poster so the eye knows where to look first.' },
  { title: 'Refine and edit AI images', tag: '04 · IMAGE REFINEMENT', time: '10 min', icon: '✧', summary: 'Improve generated images without losing the subject, identity or visual quality.', lesson: 'Use targeted edits instead of regenerating everything. Describe exactly what should change and what must remain unchanged. For portraits, explicitly protect facial identity, proportions, skin tone and distinctive details.', example: 'Keep the person’s face, expression and identity unchanged. Replace only the background with a clean warm studio setting. Preserve natural skin texture and realistic lighting.', task: 'Write an edit instruction that changes the background but protects the face.' },
  { title: 'Keep text and branding accurate', tag: '05 · BRAND & TYPOGRAPHY', time: '8 min', icon: 'Aa', summary: 'Prevent misspelled text, distorted logos and inconsistent brand details.', lesson: 'Image models can distort words, logos and small details. Generate the visual artwork first, then place exact copy and approved brand assets in a design editor. Check spelling, logo proportions and colour values before delivery.', example: 'Reserve a clean headline area. Do not invent a logo or extra words. Add the supplied logo and final text as editable elements after image generation.', task: 'Spot the difference between generated decorative text and final editable copy.' },
  { title: 'Prepare files for screen and print', tag: '06 · EXPORT & PRINT', time: '9 min', icon: '▤', summary: 'Deliver sharp, correctly sized artwork that survives printing and digital sharing.', lesson: 'Choose the output size before export. Use sufficient pixel dimensions for the intended print size, keep important content inside safe margins, and use vector artwork for logos and scalable marks. Confirm colour mode, bleed and file format with the printer.', example: 'For a print flyer: confirm finished size and bleed with the printer, export a high-resolution PDF, embed or outline fonts as required, and inspect the final file at 100% zoom.', task: 'Check a design for resolution, safe margins, bleed and correct export format.' }
];

function readLegacyProgress() {
  try {
    const value = JSON.parse(localStorage.getItem('emac2') || '{}');
    return { projects: Array.isArray(value.pass) ? value.pass.length : 0, streak: Number(value.streak) || 0 };
  } catch {
    return { projects: 0, streak: 0 };
  }
}

function DesignArtwork({ variant = 0 }: { variant?: number }) {
  return (
    <div className={`artwork artwork-${variant % 3}`} aria-label="AI graphic design artwork example">
      <div className="artwork-grain" />
      <span className="artwork-kicker">{['STUDIO / 01', 'FORM & LIGHT', 'NEW COLLECTION'][variant % 3]}</span>
      <div className="artwork-orb" />
      <div className="artwork-shape" />
      <strong>{['MAKE<br />IT<br />MATTER', 'FORM<br />FOLLOWS<br />FEELING', 'CREATE<br />YOUR<br />SIGNATURE'][variant % 3].split('<br />').map((line, i) => <span key={i}>{line}</span>)}</strong>
      <span className="artwork-caption">{['A visual direction study', 'An exercise in composition', 'A campaign concept'][variant % 3]}</span>
      <span className="artwork-index">0{(variant % 3) + 1}</span>
    </div>
  );
}

function ProgressPanel({ completed, projects, streak }: { completed: number; projects: number; streak: number }) {
  const percent = Math.round((completed / modules.length) * 100);
  return (
    <section className="glass-panel progress-panel">
      <div className="section-overline">YOUR CREATIVE JOURNEY</div>
      <div className="progress-number">{percent}<span>%</span></div>
      <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
      <div className="progress-stats">
        <div><strong>{completed}/{modules.length}</strong><small>learning modules</small></div>
        <div><strong>{projects}</strong><small>saved projects</small></div>
        <div><strong>{streak}</strong><small>day streak</small></div>
      </div>
    </section>
  );
}

function QualityChecklist() {
  const checks = ['The subject is clear and recognisable', 'Headline and supporting text are readable', 'Colours and brand details are consistent', 'Image dimensions match the final format', 'Resolution, margins and export are checked'];
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <section className="glass-panel checklist-panel">
      <div className="section-overline">FINAL ARTWORK CHECK</div>
      <h3>Ready to share?</h3>
      <p>Run through these checks before you deliver a design.</p>
      {checks.map(item => (
        <label className="check-row" key={item}>
          <input type="checkbox" checked={checked.includes(item)} onChange={event => setChecked(value => event.target.checked ? [...value, item] : value.filter(entry => entry !== item))} />
          <span>{item}</span>
        </label>
      ))}
      <div className="check-count">{checked.length} of {checks.length} checks complete</div>
    </section>
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState(0);
  const [rotation, setRotation] = useState<[number, number]>([-0.08, -0.22]);
  const [completed, setCompleted] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('emac-ai-design-modules') || '[]'); } catch { return []; }
  });
  const [subject, setSubject] = useState('A premium skincare product');
  const [audience, setAudience] = useState('young professionals');
  const [style, setStyle] = useState('Modern editorial');
  const [format, setFormat] = useState('Instagram portrait post');
  const [copied, setCopied] = useState(false);
  const [showCoach, setShowCoach] = useState(false);
  const [legacy, setLegacy] = useState(() => readLegacyProgress());
  const current = modules[activeModule];

  useEffect(() => {
    localStorage.setItem('emac-ai-design-modules', JSON.stringify(completed));
  }, [completed]);

  useEffect(() => {
    const refresh = () => setLegacy(readLegacyProgress());
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  const prompt = useMemo(() => `Create a ${format.toLowerCase()} for ${subject.toLowerCase()}, aimed at ${audience}. Art direction: ${style.toLowerCase()}. Use one clear hero subject, a strong visual hierarchy, balanced negative space and a coherent colour palette. Keep the composition intentional and the main message easy to understand. Do not invent logos or spellings; leave clean space for final editable text and approved brand assets.`, [subject, audience, style, format]);

  const markComplete = () => setCompleted(value => value.includes(current.title) ? value : [...value, current.title]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="emac-shell">
      <div className="ambient-glow glow-a" /><div className="ambient-glow glow-b" /><div className="ambient-glow glow-c" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="eMac AI Design Academy home">
          <span className="brand-symbol">e<span>✦</span></span>
          <span><strong>eMac</strong><small>AI DESIGN ACADEMY</small></span>
        </a>
        <div className="island-status"><i /> VISUAL LEARNING STUDIO</div>
        <div className="topbar-actions">
          <span className="top-stat"><b>{legacy.streak}</b><small>DAY STREAK</small></span>
          <span className="top-stat"><b>{legacy.projects}</b><small>PROJECTS</small></span>
          <a className="profile-link" href="/index.html?legacy=1" aria-label="Open learner profile">↗</a>
        </div>
      </header>

      <div className="studio-layout">
        <section className="main-column">
          <section className="hero-panel glass-panel">
            <div className="hero-copy">
              <div className="eyebrow"><span>✦</span> CREATE WITH INTELLIGENCE</div>
              <h1>Ideas into<br /><em>visual impact.</em></h1>
              <p>Learn AI graphic design by seeing, experimenting and making. Build a visual idea, guide the AI, refine the artwork and prepare it for the real world.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => document.getElementById('learning-path')?.scrollIntoView({ behavior: 'smooth' })}>Explore learning path <span>↘</span></button>
                <a className="quiet-link" href="/index.html?legacy=1">Open Design Studio <span>↗</span></a>
              </div>
              <div className="hero-footnote"><span className="live-dot" /> VISUAL-FIRST · PRACTICE-LED · MOBILE READY</div>
            </div>
            <div className="hero-visual">
              <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
              <div className="visual-label label-top">CREATIVE DIRECTION <b>01—06</b></div>
              <div className="scene-wrap"><Suspense fallback={<DesignArtwork variant={0} />}><DesignScene rotation={rotation} onRotate={(horizontal, vertical) => setRotation(([x, y]) => [Math.max(-0.65, Math.min(0.65, x + vertical * 0.008)), y + horizontal * 0.01])} /></Suspense></div>
              <div className="scene-controls" aria-label="3D artwork controls"><button type="button" aria-label="Rotate design left" onClick={() => setRotation(([x, y]) => [x, y - 0.28])}>←</button><button type="button" aria-label="Rotate design right" onClick={() => setRotation(([x, y]) => [x, y + 0.28])}>→</button><button type="button" aria-label="Reset artwork view" onClick={() => setRotation([-0.08, -0.22])}>Reset</button></div>
              <div className="visual-caption"><span>3D COMPOSITION STUDY</span><b>DRAG TO EXPLORE</b></div>
            </div>
          </section>

          <section className="learning-section" id="learning-path">
            <div className="section-heading">
              <div><div className="section-overline">THE CREATIVE PROCESS</div><h2>One skill at a time.</h2><p>Six practical stages. One focus: AI-powered graphic design.</p></div>
              <span className="module-count">{completed.length} / {modules.length} COMPLETE</span>
            </div>
            <div className="module-grid">
              {modules.map((item, index) => (
                <button className={`module-card glass-panel ${activeModule === index ? 'module-active' : ''} ${completed.includes(item.title) ? 'module-done' : ''}`} key={item.title} onClick={() => { setActiveModule(index); setShowCoach(false); }}>
                  <span className="module-top"><span className="module-icon">{item.icon}</span><span className="module-time">{item.time}</span></span>
                  <span className="module-tag">{item.tag}</span>
                  <strong>{item.title}</strong>
                  <span className="module-summary">{item.summary}</span>
                  <span className="module-bottom"><span>{completed.includes(item.title) ? '✓ COMPLETED' : 'OPEN MODULE'}</span><b>↗</b></span>
                </button>
              ))}
            </div>
          </section>

          <section className="module-detail glass-panel">
            <div className="detail-copy">
              <div className="section-overline">{current.tag}</div>
              <h2>{current.title}</h2>
              <p>{current.lesson}</p>
              <div className="example-block"><span>VISUAL BRIEF EXAMPLE</span><p>{current.example}</p></div>
              <div className="task-block"><span>YOUR PRACTICE</span><strong>{current.task}</strong></div>
              <div className="detail-actions">
                <button className="primary-button" onClick={markComplete}>{completed.includes(current.title) ? 'Completed ✓' : 'Mark module complete'} <span>↗</span></button>
                <button className="secondary-button" onClick={() => setShowCoach(value => !value)}>{showCoach ? 'Hide visual guide' : 'Open visual guide'} ✦</button>
              </div>
              {showCoach && <div className="coach-inline"><OpenUiTutorPreview responseIndex={activeModule} /></div>}
            </div>
            <div className="detail-art"><DesignArtwork variant={activeModule} /><div className="art-note"><span>eMAC CREATIVE STUDY</span><b>{String(activeModule + 1).padStart(2, '0')} / 06</b></div></div>
          </section>

          <section className="prompt-lab glass-panel">
            <div className="prompt-heading"><div><div className="section-overline">INTERACTIVE PRACTICE</div><h2>Build your AI design prompt.</h2><p>Shape the brief before you take it to your preferred image-generation tool.</p></div><span className="prompt-spark">✦</span></div>
            <div className="prompt-fields">
              <label>WHAT ARE YOU DESIGNING?<input value={subject} onChange={event => setSubject(event.target.value)} /></label>
              <label>WHO IS IT FOR?<input value={audience} onChange={event => setAudience(event.target.value)} /></label>
              <label>VISUAL DIRECTION<select value={style} onChange={event => setStyle(event.target.value)}>{['Modern editorial', 'Luxury minimal', 'Bold street poster', 'Cinematic product ad', 'Playful illustration', 'Afrofuturist visual'].map(value => <option key={value}>{value}</option>)}</select></label>
              <label>FINAL FORMAT<select value={format} onChange={event => setFormat(event.target.value)}>{['Instagram portrait post', 'Instagram square post', 'WhatsApp flyer', 'A4 print flyer', 'Product advertisement', 'Event poster'].map(value => <option key={value}>{value}</option>)}</select></label>
            </div>
            <div className="prompt-output"><div><span>YOUR GENERATED PROMPT</span><p>{prompt}</p></div><button className="primary-button" onClick={copyPrompt}>{copied ? 'Copied ✓' : 'Copy prompt'} <span>⧉</span></button></div>
            <p className="prompt-note">This builds your prompt locally. It does not claim to generate an image or connect to an external AI model.</p>
          </section>
        </section>

        <aside className="learning-rail">
          <ProgressPanel completed={completed.length} projects={legacy.projects} streak={legacy.streak} />
          <section className="glass-panel coach-panel">
            <div className="coach-orb"><span>✦</span></div>
            <div className="section-overline">YOUR CREATIVE COMPANION</div>
            <h3>Think like an art director.</h3>
            <p>Ask better visual questions. Give AI clearer direction. Inspect every result before you share it.</p>
            <button className="secondary-button full-button" onClick={() => setShowCoach(value => !value)}>{showCoach ? 'Close visual guide' : 'Explore a design tip'} <span>↗</span></button>
            {showCoach && <OpenUiTutorPreview responseIndex={activeModule} />}
          </section>
          <QualityChecklist />
          <div className="rail-note"><span>✧</span><p>Good AI design is not just a generated image. It is a clear idea, directed with care, refined with judgement and delivered correctly.</p></div>
        </aside>
      </div>
      <footer className="footer"><span>eMac AI DESIGN ACADEMY</span><span>LEARN VISUALLY. CREATE INTENTIONALLY.</span><a href="/index.html?legacy=1">Open your existing learner tools ↗</a></footer>
    </main>
  );
}
