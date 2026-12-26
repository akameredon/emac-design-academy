import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

type Answer = { id: 'a' | 'b' | 'c'; label: string };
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

const answers: Answer[] = [
  { id: 'a', label: 'Make one element clearly dominant' },
  { id: 'b', label: 'Add more decoration everywhere' },
  { id: 'c', label: 'Give every element the same size' }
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
        <span className="copilot-copy"><strong>Astra Copilot</strong><small>{open ? 'Context active' : 'Ask or use a hint'}</small></span>
        <span className="copilot-chevron" aria-hidden="true">{open ? '⌃' : '⌄'}</span>
      </button>
      {open && (
        <div className="copilot-body">
          <div className="hint-nudge" role="status">
            <span>Hint {stage + 1} of {hints.length}</span>
            <p>{hints[stage]}</p>
          </div>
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
  const [step, setStep] = useState(2);
  const [mode, setMode] = useState<'Learn' | 'Practice' | 'Review'>('Learn');
  const correct = selected === 'a';

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === '1') setSelected('a');
      if (event.key === '2') setSelected('b');
      if (event.key === '3') setSelected('c');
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

  return (
    <article className="lesson-stage" aria-labelledby="lesson-title">
      <div className="lesson-toolbar">
        <div className="mode-switch" role="tablist" aria-label="Learning mode">
          {(['Learn', 'Practice', 'Review'] as const).map(item => (
            <button type="button" role="tab" aria-selected={mode === item} className={mode === item ? 'active' : ''} onClick={() => setMode(item)} key={item}>{item}</button>
          ))}
        </div>
        <div className="lesson-meta"><span>Lesson 02</span><strong>+40 XP</strong></div>
      </div>

      <div className="lesson-scroll">
        <div className="lesson-heading">
          <span className="panel-kicker emerald">Visual hierarchy</span>
          <h1 id="lesson-title">What makes a design feel immediately clear?</h1>
          <p>Choose the principle that creates a stronger first impression.</p>
        </div>

        <div className="lesson-grid">
          <div className="flyer-workspace">
            <div className="workspace-label"><span>Exercise</span><span>12:4:3</span></div>
            <div className="flyer-canvas" aria-label="Bakery flyer exercise">
              <span className="flyer-kicker">NEW · SATURDAY</span>
              <strong>Fresh<br />Cakes</strong>
              <small>Birthdays · Weddings · Delivery</small>
              <button type="button" tabIndex={-1}>Order now</button>
              <i className="decor decor-one" /><i className="decor decor-two" />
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
            <div><strong>{correct ? 'Hierarchy restored' : 'One more look'}</strong><p>{correct ? 'The strongest element now leads the viewer naturally. +40 XP earned.' : 'Keep the action and details, but give the headline a clear visual lead.'}</p></div>
            {correct && <button type="button" onClick={() => transitionView(() => setStep(value => Math.min(5, value + 1)))}>Continue</button>}
          </div>
        )}
      </div>

      <div className="lesson-footer">
        <div className="step-track" aria-label={`Step ${step} of 5`}>
          {[1, 2, 3, 4, 5].map(number => (
            <button type="button" key={number} className={number <= step ? 'filled' : ''} onClick={() => setStep(number)} aria-label={`Go to step ${number}`} />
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
        <a className="astra-brand" href="/" aria-label="Return to eMac Academy">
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
