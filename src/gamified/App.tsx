import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { VisualLessonPlayer } from './VisualLessonPlayer';

const DesignScene = lazy(() => import('./DesignScene'));

const modules = [
  { title: 'Write a powerful AI prompt', short: 'PROMPT', tag: '01', icon: '✦', visual: 'Brief → image' },
  { title: 'Choose a visual direction', short: 'ART DIRECTION', tag: '02', icon: '◈', visual: 'Mood → palette' },
  { title: 'Build strong composition', short: 'COMPOSITION', tag: '03', icon: '▧', visual: 'Focus → flow' },
  { title: 'Refine and edit AI images', short: 'REFINEMENT', tag: '04', icon: '✧', visual: 'Source → finish' },
  { title: 'Keep text and branding accurate', short: 'BRANDING', tag: '05', icon: 'Aa', visual: 'Mark → system' },
  { title: 'Prepare files for screen and print', short: 'DELIVERY', tag: '06', icon: '▤', visual: 'Artwork → export' }
];

const palettes = [
  { name: 'Midnight', colors: ['#111b38', '#20c4d6', '#f2c47b'] },
  { name: 'Terracotta', colors: ['#392239', '#e98e70', '#f0d3aa'] },
  { name: 'Emerald', colors: ['#102e2b', '#66c5a4', '#e6c27a'] },
  { name: 'Electric', colors: ['#171d45', '#8797ff', '#f39a83'] }
];
const formats = [{ name: '4:5', ratio: '4 / 5' }, { name: '1:1', ratio: '1 / 1' }, { name: '16:9', ratio: '16 / 9' }];

function VisualPractice() {
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [formatIndex, setFormatIndex] = useState(0);
  const palette = palettes[paletteIndex];
  const format = formats[formatIndex];
  return (
    <section className="practice-board glass-panel" aria-label="Visual design practice board">
      <div className="practice-board-head">
        <span className="section-overline">PRACTICE / 01</span>
        <span className="practice-mark">✦</span>
      </div>
      <div className="practice-canvas-wrap">
        <div className="practice-poster" style={{ aspectRatio: format.ratio, background: `linear-gradient(150deg,${palette.colors[0]},#101629 72%)` }}>
          <div className="practice-poster-glow" style={{ background: palette.colors[1] }} />
          <div className="practice-poster-orb" style={{ background: `radial-gradient(circle at 32% 28%,#fff5d9,${palette.colors[2]} 27%,${palette.colors[1]} 72%)` }} />
          <span className="practice-kicker">STUDIO / 2027</span>
          <div className="practice-title">MAKE<br/><i>YOUR</i><br/>MARK.</div>
          <div className="practice-lines"><span/><span/><span/></div>
          <span className="practice-index">01 — 06</span>
        </div>
      </div>
      <div className="practice-options">
        <div className="practice-option">
          <span className="section-overline">PALETTE</span>
          <div className="palette-options">
            {palettes.map((item,index)=><button key={item.name} type="button" className={paletteIndex===index?'selected':''} aria-label={`Use ${item.name} palette`} aria-pressed={paletteIndex===index} onClick={()=>setPaletteIndex(index)}>{item.colors.map(color=><i key={color} style={{background:color}} />)}</button>)}
          </div>
        </div>
        <div className="practice-option">
          <span className="section-overline">FORMAT</span>
          <div className="format-options">
            {formats.map((item,index)=><button key={item.name} type="button" className={formatIndex===index?'selected':''} aria-pressed={formatIndex===index} onClick={()=>setFormatIndex(index)}>{item.name}</button>)}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState(0);
  const [rotation, setRotation] = useState<[number, number]>([-0.08, -0.22]);
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('emac-ai-design-modules') || '[]');
      return Array.isArray(saved) ? saved.filter((item): item is string => typeof item === 'string') : [];
    } catch { return []; }
  });
  const current = modules[activeModule];
  const completion = useMemo(() => Math.round((completed.filter(title => modules.some(item => item.title === title)).length / modules.length) * 100), [completed]);

  useEffect(() => {
    localStorage.setItem('emac-ai-design-modules', JSON.stringify(completed));
  }, [completed]);

  const markComplete = () => setCompleted(value => value.includes(current.title) ? value : [...value, current.title]);

  return (
    <main className="emac-shell visual-academy">
      <div className="ambient-glow glow-a" /><div className="ambient-glow glow-b" /><div className="ambient-glow glow-c" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="eMac AI Design Academy home">
          <span className="brand-symbol">e<span>✦</span></span>
          <span><strong>eMac</strong><small>AI DESIGN ACADEMY</small></span>
        </a>
        <div className="island-status"><i /> VISUAL LEARNING</div>
        <div className="academy-progress" aria-label={`${completion}% course progress`}>
          <strong>{completion}<small>%</small></strong><span><i style={{width:`${completion}%`}} /></span>
        </div>
      </header>

      <div className="academy-layout">
        <section className="academy-main">
          <section className="hero-panel glass-panel visual-hero">
            <div className="hero-copy">
              <div className="eyebrow"><span>✦</span> THE CREATIVE STUDIO</div>
              <h1>AI<br/><em>GRAPHIC DESIGN.</em></h1>
              <div className="hero-wordmark">SEE IT. SHAPE IT. FINISH IT.</div>
              <div className="hero-footnote"><span className="live-dot" /> 06 VISUAL STUDIES · 01 CREATIVE SKILL</div>
            </div>
            <div className="hero-visual">
              <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
              <div className="visual-label"><span>ART DIRECTION</span><b>01—06</b></div>
              <div className="scene-wrap"><Suspense fallback={<div className="scene-fallback">✦</div>}><DesignScene rotation={rotation} onRotate={(horizontal,vertical)=>setRotation(([x,y])=>[Math.max(-.65,Math.min(.65,x+vertical*.008)),y+horizontal*.01])}/></Suspense></div>
              <div className="scene-controls" aria-label="Artwork rotation controls"><button type="button" aria-label="Rotate left" onClick={()=>setRotation(([x,y])=>[x,y-.28])}>←</button><button type="button" aria-label="Rotate right" onClick={()=>setRotation(([x,y])=>[x,y+.28])}>→</button><button type="button" aria-label="Reset artwork" onClick={()=>setRotation([-.08,-.22])}>↺</button></div>
              <div className="visual-caption"><span>3D ARTWORK</span><b>DRAG ↔</b></div>
            </div>
          </section>

          <section className="learning-section" id="learning-path">
            <div className="section-heading visual-section-heading">
              <div><div className="section-overline">THE LEARNING PATH</div><h2>Six visual studies.</h2></div>
              <span className="module-count">{completed.length} / 06</span>
            </div>
            <div className="visual-module-grid">
              {modules.map((item,index)=>(
                <button type="button" className={`visual-module-card glass-panel ${activeModule===index?'module-active':''} ${completed.includes(item.title)?'module-done':''}`} key={item.title} onClick={()=>setActiveModule(index)} aria-pressed={activeModule===index} aria-label={`${item.title}${completed.includes(item.title)?', completed':''}`}>
                  <span className={`module-art-thumb thumb-${index}`}><i>{item.icon}</i><b>{item.tag}</b><span className="thumb-shape"/></span>
                  <span className="visual-module-meta"><strong>{item.short}</strong><small>{completed.includes(item.title)?'✓':'↗'}</small></span>
                  <span className="visual-module-flow">{item.visual}</span>
                </button>
              ))}
            </div>
          </section>

          <VisualLessonPlayer moduleIndex={activeModule} moduleTitle={current.title} onComplete={markComplete} completed={completed.includes(current.title)} />
          <VisualPractice />
        </section>
      </div>

      <footer className="footer visual-footer"><span>eMac / AI DESIGN</span><span>VISUAL FIRST · PRACTICE LED</span><span>© 2027</span></footer>
    </main>
  );
}
