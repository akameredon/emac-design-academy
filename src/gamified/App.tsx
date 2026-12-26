import { useEffect, useState } from 'react';

type Answer = { id: string; label: string };

const answers: Answer[] = [
  { id: 'a', label: 'A — Make one element clearly dominant' },
  { id: 'b', label: 'B — Add more decorations everywhere' },
  { id: 'c', label: 'C — Use the same size for every element' }
];

export function StreakBadge({ streak }: { streak: number }) {
  return (
    <div className="status-pill streak-pill" aria-label={`${streak} day streak`}>
      <span aria-hidden="true">🔥</span>
      <strong>{streak}</strong>
      <span className="status-label">day streak</span>
    </div>
  );
}

export function XpProgressBar({ xp, target }: { xp: number; target: number }) {
  const progress = Math.min(100, Math.round((xp / target) * 100));
  return (
    <div className="xp-block" aria-label={`${xp} of ${target} XP`}>
      <div className="xp-copy"><span>Level 4</span><strong>{xp} XP</strong></div>
      <div className="xp-track"><div className="xp-fill" style={{ width: `${progress}%` }} /></div>
    </div>
  );
}

export function QuestCard() {
  const quests = [
    { label: 'Finish 1 lesson', value: 1, target: 1, reward: 20 },
    { label: 'Score 80% or better', value: 1, target: 1, reward: 30 },
    { label: 'Complete 3 practice steps', value: 2, target: 3, reward: 40 }
  ];
  const complete = quests.filter(q => q.value >= q.target).length;
  return (
    <section className="side-card quest-card" aria-labelledby="quest-title">
      <div className="side-card-header">
        <div><span className="overline quest-overline">Daily quest</span><h2 id="quest-title">Level up today</h2></div>
        <span className="quest-count">{complete}/3</span>
      </div>
      <div className="quest-list">
        {quests.map(quest => (
          <div className="quest-row" key={quest.label}>
            <div className="quest-copy"><span>{quest.label}</span><strong>+{quest.reward} XP</strong></div>
            <div className="quest-track"><div style={{ width: `${Math.min(100, (quest.value / quest.target) * 100)}%` }} /></div>
          </div>
        ))}
      </div>
      <button className="chest-button" type="button" disabled={complete < quests.length}>
        <span aria-hidden="true">🎁</span>
        <span><strong>{complete === quests.length ? 'Claim chest' : 'Chest locked'}</strong><small>{complete === quests.length ? 'Ready to open' : `${3 - complete} quest${3 - complete === 1 ? '' : 's'} left`}</small></span>
      </button>
    </section>
  );
}

export function CohortLeaderboard() {
  const peers = [
    { rank: 1, name: 'Ada D.', xp: 2840, emoji: '🦊' },
    { rank: 2, name: 'Tobi O.', xp: 2610, emoji: '🐯' },
    { rank: 3, name: 'Zara K.', xp: 2490, emoji: '🦁' },
    { rank: 4, name: 'You', xp: 2320, emoji: '🎨', active: true },
    { rank: 5, name: 'Lami A.', xp: 2180, emoji: '🐼' }
  ];
  return (
    <section className="side-card" aria-labelledby="leaderboard-title">
      <div className="side-card-header"><div><span className="overline">Cohort</span><h2 id="leaderboard-title">Leaderboard</h2></div><span className="live-dot">Live</span></div>
      <ol className="leaderboard">
        {peers.map(peer => (
          <li className={peer.active ? 'active-peer' : ''} key={peer.name}>
            <span className="rank">#{peer.rank}</span><span className="peer-avatar">{peer.emoji}</span>
            <strong>{peer.name}</strong><span className="peer-xp">{peer.xp.toLocaleString()} XP</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function AiHintDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <aside className={`hint-drawer ${open ? 'hint-open' : ''}`} aria-label="AI copilot hint">
      <button type="button" className="hint-toggle" onClick={() => setOpen(value => !value)} aria-expanded={open}>
        <span aria-hidden="true">✦</span>
        <span><strong>AI Copilot</strong><small>{open ? 'Hide hint' : 'Need a hint?'}</small></span>
      </button>
      {open && (
        <div className="hint-content" role="status">
          <span className="hint-step">Scaffolded hint 1</span>
          <p>Look for the element that tells people what matters first. Its size and weight should create a clear visual order.</p>
        </div>
      )}
    </aside>
  );
}

export function LessonStage() {
  const [selected, setSelected] = useState('');
  const [checked, setChecked] = useState(false);
  const [step, setStep] = useState(2);
  const correct = selected === 'a';

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === '1') setSelected('a');
      if (event.key === '2') setSelected('b');
      if (event.key === '3') setSelected('c');
      if (event.key === 'h') document.querySelector<HTMLButtonElement>('.hint-toggle')?.click();
      if (event.key === 'Enter' && selected) setChecked(true);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selected]);

  const choose = (id: string) => { setSelected(id); setChecked(false); };

  return (
    <article className="lesson-card" aria-labelledby="lesson-title">
      <div className="lesson-top">
        <div className="lesson-stepper" aria-label={`Lesson step ${step} of 5`}>
          {[1, 2, 3, 4, 5].map(number => (
            <button type="button" key={number} className={number === step ? 'active' : number < step ? 'done' : ''} onClick={() => setStep(number)} aria-label={`Step ${number}`}>
              {number < step ? '✓' : number}
            </button>
          ))}
        </div>
        <span className="lesson-xp">+40 XP</span>
      </div>
      <div className="lesson-body">
        <span className="overline xp-overline">Visual hierarchy · Lesson 2</span>
        <h1 id="lesson-title">Which change makes this flyer easier to read?</h1>
        <div className="flyer-preview" aria-label="Example flyer">
          <span className="preview-kicker">NEW BAKERY</span>
          <strong>Fresh Cakes</strong>
          <span>Birthdays · Weddings · Delivery</span>
          <button type="button" tabIndex={-1}>Order now</button>
        </div>
        <div className="answer-grid" role="radiogroup" aria-label="Choose an answer">
          {answers.map((answer, index) => (
            <button
              type="button"
              role="radio"
              aria-checked={selected === answer.id}
              key={answer.id}
              className={`answer-button ${selected === answer.id ? 'selected' : ''} ${checked && selected === answer.id ? (correct ? 'correct' : 'incorrect') : ''}`}
              onClick={() => choose(answer.id)}
            >
              <span className="answer-key">{index + 1}</span>
              <span>{answer.label}</span>
            </button>
          ))}
        </div>
        {checked && (
          <div className={`answer-summary ${correct ? 'summary-success' : 'summary-retry'}`} role="status">
            <span aria-hidden="true">{correct ? '✓' : '↻'}</span>
            <div><strong>{correct ? 'Excellent. Hierarchy restored.' : 'Almost — try the dominant headline.'}</strong><small>{correct ? '+40 XP added to today’s goal.' : 'Keep the detail and action, but change the visual priority.'}</small></div>
          </div>
        )}
      </div>
      <div className="lesson-actions">
        <span className="shortcut-note"><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> choose · <kbd>H</kbd> hint · <kbd>Enter</kbd> check</span>
        <button type="button" className="check-button" disabled={!selected} onClick={() => setChecked(true)}>
          {checked && correct ? 'Continue →' : 'Check answer'}
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const [railOpen, setRailOpen] = useState(false);

  return (
    <main className="gamified-shell">
      <header className="status-bar">
        <a className="brand" href="/" aria-label="Return to eMac Academy">
          <span aria-hidden="true">🎨</span><strong>eMac</strong>
        </a>
        <div className="status-cluster">
          <StreakBadge streak={12} />
          <XpProgressBar xp={2320} target={2600} />
          <div className="energy-pill" aria-label="Five energy remaining">♥ <strong>5</strong></div>
          <button className="rail-toggle" type="button" aria-label="Toggle gamification panel" aria-expanded={railOpen} onClick={() => setRailOpen(value => !value)}>☰</button>
        </div>
      </header>

      <div className="learning-layout">
        <section className="learning-main" aria-label="Primary learning area">
          <LessonStage />
        </section>
        <aside className={`gamification-rail ${railOpen ? 'rail-open' : ''}`} aria-label="Gamification and AI assistance">
          <QuestCard />
          <CohortLeaderboard />
          <AiHintDrawer />
        </aside>
      </div>
    </main>
  );
}
