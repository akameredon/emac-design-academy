import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { CSSProperties } from 'react';
import { OpenUiTutorPreview } from './OpenUiTutor';

const DesignScene = lazy(() => import('./DesignScene'));

function WireframeFallback() {
  return (
    <div className="wireframe-fallback" role="img" aria-label="Two-dimensional dashboard wireframe preview">
      <div className="wireframe-nav"><i /><i /><i /></div>
      <div className="wireframe-layout"><div /><aside><b /><b /><b /></aside></div>
      <small>2D wireframe preview</small>
    </div>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="scene-error" role="status">
          <strong>3D preview unavailable</strong>
          <WireframeFallback />
          <span>The lesson remains available in this 2D view.</span>
        </div>
      );
    }
    return this.props.children;
  }
}

function DesignExercise() {
  const [rotation, setRotation] = useState<[number, number]>([-0.12, -0.3]);
  const adjustRotation = (horizontal: number, vertical: number) => {
    setRotation(([x, y]) => [
      Math.max(-0.65, Math.min(0.65, x + vertical * 0.008)),
      y + horizontal * 0.01
    ]);
  };

  return (
    <div className="design-exercise">
      <div className="design-exercise-heading">
        <strong>Explore the layout in depth</strong>
        <span>Drag the preview or use the controls.</span>
      </div>
      <SceneErrorBoundary>
        <Suspense fallback={<WireframeFallback />}>
          <DesignScene rotation={rotation} onRotate={adjustRotation} />
        </Suspense>
      </SceneErrorBoundary>
      <div className="design-scene-controls" aria-label="3D preview controls">
        <button type="button" onClick={() => adjustRotation(-28, 0)} aria-label="Rotate design left">←</button>
        <button type="button" onClick={() => adjustRotation(28, 0)} aria-label="Rotate design right">→</button>
        <button type="button" onClick={() => setRotation([-0.12, -0.3])}>Reset view</button>
      </div>
      <p className="design-scene-description">
        Structure comes first: a clear header, focused content and one primary action.
      </p>
    </div>
  );
}

type Answer = { id: 'a' | 'b' | 'c' | 'd'; label: string };
type RecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

const uiuxChapters: Array<{
  chapter: number;
  kicker: string;
  title: string;
  summary: string;
  prompt: string;
  answers: Answer[];
  correct: Answer['id'];
  concept: string;
  visual: 'journey' | 'ui' | 'ux' | 'wireframe' | 'visual' | 'architecture' | 'testing';
}> = [
  { chapter: 1, kicker: 'Introduction', title: 'Meet Sam: a curious product thinker', summary: 'A bad website shows why design is more than decoration.', prompt: 'What was the first problem Sam noticed?', answers: [{id:'a',label:'The interface was hard to read and use'}, {id:'b',label:'The website had no computer'}, {id:'c',label:'Sam did not have a phone'}, {id:'d',label:'The app worked too quickly'}], correct:'a', concept:'UI and UX begin with a real human problem.', visual:'journey' },
  { chapter: 2, kicker: 'UI + UX', title: 'What do UI and UX mean?', summary: 'UI is the presentation; UX is how effective and enjoyable the experience feels.', prompt: 'Which pair describes UI and UX?', answers: [{id:'a',label:'UI is the look; UX is the experience'}, {id:'b',label:'UI is code; UX is money'}, {id:'c',label:'UI is testing; UX is color only'}, {id:'d',label:'UI and UX are the same'}], correct:'a', concept:'UI presentation and UX experience work together.', visual:'ui' },
  { chapter: 3, kicker: 'Interface', title: 'How should an interface communicate?', summary: 'A strong UI makes actions obvious and familiar.', prompt: 'Which button would be easiest to understand?', answers: [{id:'a',label:'A large, clearly labeled “Add assignment” button'}, {id:'b',label:'A tiny unlabeled icon'}, {id:'c',label:'Three flashing options'}, {id:'d',label:'A hidden action in the footer'}], correct:'a', concept:'Clear labels, size and familiar icons reduce effort.', visual:'ui' },
  { chapter: 4, kicker: 'Experience', title: 'What makes an experience feel good?', summary: 'Good UX helps a person complete a goal with confidence and low frustration.', prompt: 'What is the best sign of good UX?', answers: [{id:'a',label:'Users can find and complete tasks easily'}, {id:'b',label:'The page contains the most content'}, {id:'c',label:'Every color is bright'}, {id:'d',label:'Navigation is unpredictable'}], correct:'a', concept:'Measure ease, clarity and confidence—not visual density.', visual:'ux' },
  { chapter: 5, kicker: 'User research', title: 'Understand users before choosing solutions', summary: 'Sam asked, observed and surveyed users instead of guessing.', prompt: 'What should happen first in this process?', answers: [{id:'a',label:'Ask how users organize homework today'}, {id:'b',label:'Launch every feature'}, {id:'c',label:'Choose brand colors first'}, {id:'d',label:'Copy another app exactly'}], correct:'a', concept:'Research exposes needs, pain points and current behavior.', visual:'journey' },
  { chapter: 6, kicker: 'Wireframing', title: 'Sketch the structure before the style', summary: 'Wireframes define hierarchy and navigation without visual decoration.', prompt: 'Which belongs on the homework app wireframe?', answers: [{id:'a',label:'Large Add assignment and View calendar actions'}, {id:'b',label:'Final brand photography'}, {id:'c',label:'Production animation code'}, {id:'d',label:'Every possible setting'}], correct:'a', concept:'Wireframes answer where and what before how it looks.', visual:'wireframe' },
  { chapter: 7, kicker: 'Visual design', title: 'Choose a calm, consistent look', summary: 'Soft pastels, readable type and familiar icons make visual design usable.', prompt: 'Which visual choice is strongest for this app?', answers: [{id:'a',label:'Soft color, clear type and recognizable icons'}, {id:'b',label:'Bright neon text on every screen'}, {id:'c',label:'Low-contrast captions'}, {id:'d',label:'A different font for every label'}], correct:'a', concept:'Visual design makes structure clear and consistent.', visual:'visual' },
  { chapter: 8, kicker: 'Information architecture', title: 'Organize screens around real needs', summary: 'Frequent actions stay visible; less frequent actions move into supporting menus.', prompt: 'Where should a settings action likely live?', answers: [{id:'a',label:'In a secondary menu'}, {id:'b',label:'As the most prominent home action'}, {id:'c',label:'With no route at all'}, {id:'d',label:'Repeated on every paragraph'}], correct:'a', concept:'Information architecture creates logical, low-effort navigation.', visual:'architecture' },
  { chapter: 9, kicker: 'Usability testing', title: 'Watch people use the prototype', summary: 'Usability testing reveals real friction that surveys and assumptions miss.', prompt: 'What should Sam observe during testing?', answers: [{id:'a',label:'Where users hesitate, fail or misunderstand'}, {id:'b',label:'Only whether they praise the colors'}, {id:'c',label:'Whether the prototype has every feature'}, {id:'d',label:'Only first impressions'}], correct:'a', concept:'Test behavior, collect evidence and iterate.', visual:'testing' },
  { chapter: 10, kicker: 'Iteration', title: 'Turn feedback into a better product', summary: 'Sam enlarged the save action and added subject color coding, then tested again.', prompt: 'What comes after usability feedback?', answers: [{id:'a',label:'Prioritize changes, revise and test again'}, {id:'b',label:'Ignore feedback and ship'}, {id:'c',label:'Remove every navigation label'}, {id:'d',label:'Increase visual clutter'}], correct:'a', concept:'Great UI/UX is a repeatable learning loop.', visual:'testing' },
  { chapter: 11, kicker: 'Knowledge check', title: 'Which tool is best for wireframes and app designs?', summary: 'Use the right tool for the stage: wireframe structure before visual polish.', prompt: 'Choose the best tool for creating wireframes and app designs.', answers: [{id:'a',label:'Google Forms'}, {id:'b',label:'Figma'}, {id:'c',label:'Canva'}, {id:'d',label:'Maze'}], correct:'b', concept:'Figma is a professional tool for digital wireframes and interface design.', visual:'wireframe' }
];

function transitionView(update: () => void) {
  const view = document as Document & {
    startViewTransition?: (callback: () => void) => { finished: Promise<void> };
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !view.startViewTransition) {
    update();
    return;
  }
  view.startViewTransition(update);
}

export function StreakBadge({ streak }: { streak: number }) {
  return (
    <div className="astra-status-pill streak-status" aria-label={`${streak} day streak`}>
      <span className="status-glyph" aria-hidden="true">◉</span>
      <div><strong>{streak}</strong><small>day streak</small></div>
    </div>
  );
}

export function XpProgressBar({ xp, target }: { xp: number; target: number }) {
  const progress = Math.min(100, Math.round((xp / target) * 100));
  return (
    <div className="astra-status-pill xp-status" aria-label={`${xp} of ${target} XP`}>
      <div className="xp-ring" style={{ '--progress': `${progress * 3.6}deg` } as CSSProperties}>
        <span>4</span>
      </div>
      <div><strong>{xp.toLocaleString()} XP</strong><small>{target - xp} to Level 5</small></div>
    </div>
  );
}

export function QuestCard() {
  const quests = [
    { label: 'Finish a lesson', value: 1, target: 1, xp: 20 },
    { label: 'Score 80%+', value: 1, target: 1, xp: 30 },
    { label: 'Practice hierarchy', value: 2, target: 3, xp: 40 }
  ];
  const complete = quests.filter(quest => quest.value >= quest.target).length;

  return (
    <section className="liquid-panel quest-panel" aria-labelledby="quest-title">
      <div className="panel-heading">
        <div><span className="panel-kicker violet">Daily orbit</span><h2 id="quest-title">Three moves</h2></div>
        <button className="icon-button" type="button" aria-label="Quest details">•••</button>
      </div>
      <div className="quest-progress">
        {quests.map((quest, index) => (
          <div className="quest-row" key={quest.label}>
            <div className="quest-index">{quest.value >= quest.target ? '✓' : index + 1}</div>
            <div className="quest-data">
              <div><span>{quest.label}</span><strong>+{quest.xp}</strong></div>
              <div className="quest-track"><span style={{ width: `${Math.min(100, (quest.value / quest.target) * 100)}%` }} /></div>
            </div>
          </div>
        ))}
      </div>
      <button className="milestone-chest" type="button" disabled={complete < quests.length}>
        <span className="chest-icon" aria-hidden="true">▰</span>
        <span><strong>{complete === quests.length ? 'Claim 90 XP' : 'Milestone chest'}</strong><small>{complete === quests.length ? 'Ready now' : `${3 - complete} moves remain`}</small></span>
        <span className="chest-arrow" aria-hidden="true">›</span>
      </button>
    </section>
  );
}

export function CohortLeaderboard() {
  const peers = [
    { rank: 1, name: 'Ada D.', xp: 2840, mark: 'AD', color: '#F59E0B' },
    { rank: 2, name: 'Tobi O.', xp: 2610, mark: 'TO', color: '#8B5CF6' },
    { rank: 3, name: 'Zara K.', xp: 2490, mark: 'ZK', color: '#06B6D4' },
    { rank: 4, name: 'You', xp: 2320, mark: 'AM', color: '#10B981', active: true },
    { rank: 5, name: 'Lami A.', xp: 2180, mark: 'LA', color: '#F472B6' }
  ];
  return (
    <section className="liquid-panel leaderboard-panel" aria-labelledby="leaderboard-title">
      <div className="panel-heading">
        <div><span className="panel-kicker emerald">Live cohort</span><h2 id="leaderboard-title">This week</h2></div>
        <span className="live-pill"><i />Live</span>
      </div>
      <ol className="cohort-list">
        {peers.map(peer => (
          <li className={peer.active ? 'is-you' : ''} key={peer.name}>
            <span className="rank-index">{peer.rank}</span>
            <span className="peer-mark" style={{ '--peer-color': peer.color } as CSSProperties}>{peer.mark}</span>
            <span className="peer-name">{peer.name}</span>
            <strong>{peer.xp.toLocaleString()}</strong>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function AiHintDrawer({ onAction }: { onAction: (action: string) => void }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState(0);
  const hints = [
    'Start with the one thing a viewer should notice first.',
    'The headline can lead. Then let the price and action support it.',
    'Try a single clear dominant shape instead of more decoration.'
  ];

  return (
    <section className={`liquid-panel copilot-panel ${open ? 'copilot-open' : ''}`} aria-label="AI Copilot">
      <button className="copilot-toggle" type="button" onClick={() => setOpen(value => !value)} aria-expanded={open}>
        <span className="copilot-orb" aria-hidden="true"><i /><i /><i /></span>
        <span className="copilot-copy"><strong>Astra Copilot</strong><small>{open ? 'Local lesson examples' : 'Hints and OpenUI preview'}</small></span>
        <span className="copilot-chevron" aria-hidden="true">{open ? '⌃' : '⌄'}</span>
      </button>
      {open && (
        <div className="copilot-body">
          <div className="hint-nudge" role="status">
            <span>Scaffolded hint · offline example</span>
            <p>{hints[stage]}</p>
          </div>
          <OpenUiTutorPreview responseIndex={stage} />
          <div className="copilot-actions">
            <button type="button" onClick={() => onAction('Simplify')}>Simplify</button>
            <button type="button" onClick={() => onAction('Quiz me')}>Quiz me</button>
            <button type="button" disabled={stage === hints.length - 1} onClick={() => setStage(value => value + 1)}>Next hint</button>
          </div>
        </div>
      )}
    </section>
  );
}

export function LessonStage({ onHint }: { onHint: (action: string) => void }) {
  const [selected, setSelected] = useState<Answer['id'] | ''>('');
  const [checked, setChecked] = useState(false);
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<'Learn' | 'Practice' | 'Review'>('Learn');
  const chapter = uiuxChapters[step - 1];
  const answers = chapter.answers;
  const correct = selected === chapter.correct;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === '1') setSelected('a');
      if (event.key === '2') setSelected('b');
      if (event.key === '3') setSelected('c');
      if (event.key === '4') setSelected('d');
      if (event.key === 'h') document.querySelector<HTMLButtonElement>('.copilot-toggle')?.click();
      if (event.key === 'Enter' && selected) setChecked(true);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selected]);

  const choose = (id: Answer['id']) => transitionView(() => {
    setSelected(id);
    setChecked(false);
  });
  const check = () => transitionView(() => setChecked(true));

  const goToChapter = (chapterNumber: number) => transitionView(() => {
    setStep(chapterNumber);
    setSelected('');
    setChecked(false);
  });

  return (
    <article className="lesson-stage" aria-labelledby="lesson-title">
      <div className="lesson-toolbar">
        <div className="mode-switch" role="tablist" aria-label="Learning mode">
          {(['Learn', 'Practice', 'Review'] as const).map(item => (
            <button type="button" role="tab" aria-selected={mode === item} className={mode === item ? 'active' : ''} onClick={() => setMode(item)} key={item}>{item}</button>
          ))}
        </div>
        <label className="chapter-select">
          <span>Chapter</span>
          <select value={step} onChange={event => goToChapter(Number(event.target.value))}>
            {uiuxChapters.map(item => <option key={item.chapter} value={item.chapter}>{item.chapter}. {item.title}</option>)}
          </select>
        </label>
        <div className="lesson-meta"><span>UI / UX · {chapter.chapter} of 11</span><strong>+40 XP</strong></div>
      </div>

      <div className="lesson-scroll">
        <div className="lesson-heading">
          <span className="panel-kicker emerald">{chapter.kicker}</span>
          <h1 id="lesson-title">{chapter.title}</h1>
          <p>{chapter.summary}</p>
        </div>
        <p className="chapter-prompt">{chapter.prompt}</p>

        <div className="lesson-grid">
          <div className="flyer-workspace">
            <div className="workspace-label"><span>{chapter.visual === 'wireframe' ? 'Wireframe' : 'Learning card'}</span><span>Chapter {chapter.chapter}</span></div>
            <div className={`flyer-canvas concept-${chapter.visual}`} aria-label={`${chapter.kicker} concept exercise`}>
              {chapter.visual === 'wireframe' ? (
                <DesignExercise />
              ) : chapter.visual === 'testing' ? (
                <div className="testing-board"><div className="test-phone"><i /><b /><b /><span /></div><div className="test-flow"><span>Observe</span><span>Measure</span><span>Revise</span></div></div>
              ) : (
                <>
                  <span className="flyer-kicker">{chapter.kicker.toUpperCase()}</span>
                  <strong>{chapter.title.split(':')[0]}</strong>
                  <small>{chapter.concept}</small>
                  <button type="button" tabIndex={-1}>{chapter.visual === 'journey' ? 'Meet Sam' : 'Apply principle'}</button>
                  <i className="decor decor-one" /><i className="decor decor-two" />
                </>
              )}
            </div>
          </div>

          <div className="answer-column" role="radiogroup" aria-label="Choose an answer">
            {answers.map((answer, index) => (
              <button
                type="button"
                role="radio"
                aria-checked={selected === answer.id}
                key={answer.id}
                className={`answer-option ${selected === answer.id ? 'selected' : ''} ${checked && selected === answer.id ? (correct ? 'correct' : 'incorrect') : ''}`}
                onClick={() => choose(answer.id)}
              >
                <span className="answer-index">{String.fromCharCode(65 + index)}</span>
                <span>{answer.label}</span>
                <i aria-hidden="true">{selected === answer.id ? '•' : ''}</i>
              </button>
            ))}
          </div>
        </div>

        {checked && (
          <div className={`inline-result ${correct ? 'result-success' : 'result-retry'}`} role="status">
            <span className="result-mark" aria-hidden="true">{correct ? '✓' : '↻'}</span>
            <div><strong>{correct ? 'Concept mastered' : 'Review the principle'}</strong><p>{correct ? `${chapter.concept} +40 XP earned.` : `Try again: ${chapter.concept}`}</p></div>
            {correct && <button type="button" onClick={() => goToChapter(Math.min(uiuxChapters.length, step + 1))}>Next chapter</button>}
          </div>
        )}
      </div>

      <div className="lesson-footer">
        <div className="step-track" aria-label={`Chapter ${step} of ${uiuxChapters.length}`}>
          {uiuxChapters.map(chapterItem => (
            <button type="button" key={chapterItem.chapter} className={chapterItem.chapter <= step ? 'filled' : ''} onClick={() => goToChapter(chapterItem.chapter)} aria-label={`Go to chapter ${chapterItem.chapter}`} />
          ))}
        </div>
        <div className="footer-actions">
          <button className="hint-button" type="button" onClick={() => onHint('Hint opened')}>✦ <span>Hint</span></button>
          <button className="check-button" type="button" disabled={!selected} onClick={check}>{checked && correct ? 'Next lesson' : 'Check answer'} <span>↵</span></button>
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [railOpen, setRailOpen] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const recognitionRef = useRef<RecognitionLike | null>(null);

  useEffect(() => {
    const browser = window as Window & {
      SpeechRecognition?: new () => RecognitionLike;
      webkitSpeechRecognition?: new () => RecognitionLike;
    };
    const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-NG';
    recognition.onresult = event => {
      const result = event.results[0]?.[0]?.transcript;
      if (result) setVoiceText(result);
    };
    recognition.onend = () => setVoiceListening(false);
    recognition.onerror = () => setVoiceListening(false);
    recognitionRef.current = recognition;
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) {
      setVoiceText('Voice recognition is not available in this browser.');
      return;
    }
    if (voiceListening) recognitionRef.current.stop();
    else {
      setVoiceListening(true);
      setVoiceText('Listening...');
      recognitionRef.current.start();
    }
  };

  const handleCopilotAction = (action: string) => setVoiceText(action);

  return (
    <main className="astra-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="astra-status">
        <a className="astra-brand" href="/index.html?legacy=1" aria-label="Return to the legacy eMac Academy app">
          <span className="brand-mark" aria-hidden="true">e</span>
          <span><strong>eMac</strong><small>Design Academy</small></span>
        </a>
        <div className="dynamic-island" aria-label="Active learning status">
          <span className={`island-pulse ${voiceListening ? 'listening' : ''}`} />
          <span>{voiceListening ? 'Listening' : 'Astra is ready'}</span>
        </div>
        <div className="astra-status-actions">
          <StreakBadge streak={12} />
          <XpProgressBar xp={2320} target={2600} />
          <button className="rail-toggle" type="button" aria-label="Toggle learning side rail" aria-expanded={railOpen} onClick={() => setRailOpen(value => !value)}>◫</button>
        </div>
      </header>

      <div className="astra-layout">
        <section className="astra-main" aria-label="Adaptive learning canvas">
          <LessonStage onHint={handleCopilotAction} />
        </section>
        <aside className={`astra-rail ${railOpen ? 'rail-open' : ''}`} aria-label="Gamification and AI assistance">
          <QuestCard />
          <CohortLeaderboard />
          <AiHintDrawer onAction={handleCopilotAction} />
        </aside>
      </div>

      <div className="voice-dock" aria-label="Voice and AI command dock">
        <button type="button" className={`voice-orb ${voiceListening ? 'listening' : ''}`} onClick={toggleVoice} aria-label={voiceListening ? 'Stop listening' : 'Start voice command'}>
          <span aria-hidden="true">{voiceListening ? '■' : '◉'}</span>
        </button>
        <div className="voice-copy" aria-live="polite"><strong>{voiceText || 'Ask Astra about this lesson'}</strong><small>{voiceListening ? 'Listening on device' : 'Tap the orb or press H for help'}</small></div>
        <button type="button" className="dock-action" onClick={() => setVoiceText('Simplifying the hierarchy lesson...')}>✦</button>
      </div>
    </main>
  );
}
