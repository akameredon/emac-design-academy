import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import { MissionArcade, type MissionArcadeProgress } from './MissionArcade';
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


type AccountRecord = {
  id: string;
  name: string;
  email: string;
  role: string;
  progress?: Record<string, unknown>;
};
type AccountResult = AccountRecord & {
  session?: { access_token: string; refresh_token?: string };
  verificationRequired?: boolean;
  message?: string;
};
type AuthSession = { access_token: string; refresh_token?: string };

function readAuthSession(): AuthSession | null {
  try { return JSON.parse(localStorage.getItem('emac_supabase_session') || 'null') as AuthSession | null; }
  catch { return null; }
}

async function accountRequest(action: string, body: Record<string, unknown> = {}): Promise<AccountResult> {
  const send = (name: string, payload: Record<string, unknown>, session: AuthSession | null) => fetch(`/api/account/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
    body: JSON.stringify(payload)
  });
  let session = readAuthSession();
  let response = await send(action, body, session);
  if (response.status === 401 && session?.refresh_token && !['login', 'register', 'refresh'].includes(action)) {
    try {
      const refreshed = await send('refresh', { refresh_token: session.refresh_token }, null);
      if (refreshed.ok) {
        const refreshData = await refreshed.json() as { session?: AuthSession };
        session = refreshData.session || null;
        if (session?.access_token) localStorage.setItem('emac_supabase_session', JSON.stringify(session));
        response = await send(action, body, session);
      } else {
        localStorage.removeItem('emac_supabase_session');
      }
    } catch {
      localStorage.removeItem('emac_supabase_session');
    }
  }
  const data = await response.json() as AccountResult & { error?: string };
  if (!response.ok) throw new Error(data.error || 'Account request failed.');
  if (data.session?.access_token) localStorage.setItem('emac_supabase_session', JSON.stringify(data.session));
  return data;
}

function JourneyArenaStrip({ moduleTitle, completion }: { moduleTitle: string; completion: number }) {
  const [arenaStatus, setArenaStatus] = useState<'ready' | 'matching' | 'live'>('ready');
  const startArena = () => {
    if (arenaStatus === 'live') {
      setArenaStatus('ready');
      return;
    }
    setArenaStatus('matching');
    window.setTimeout(() => setArenaStatus('live'), 900);
  };
  return (
    <section className="journey-arena-strip" aria-label="Creator journey and live practice">
      <article className="story-beat-panel">
        <span className="section-overline">NOW PLAYING · EPIC 01</span>
        <strong>One small twist: the brief changes after the first result.</strong>
        <small>Study: {moduleTitle}</small>
      </article>
      <article className="journey-panel">
        <div><span className="section-overline">50-BRIEF CLIMB</span><strong>{completion}% READY</strong></div>
        <div className="journey-track" aria-label={`${completion}% of the current creator journey`}><span style={{ width: `${completion}%` }} /></div>
        <ol aria-label="Creator levels">
          <li className="active"><i>1</i><span>Smartphone</span></li>
          <li><i>2</i><span>Laptop</span></li>
          <li><i>3</i><span>Master</span></li>
        </ol>
      </article>
      <article className="arena-panel">
        <div><span className="section-overline">LIVE ARENA</span><strong>{arenaStatus === 'live' ? 'Duel ready' : 'Friday flash duel'}</strong></div>
        <button type="button" onClick={startArena}>
          {arenaStatus === 'matching' ? 'Finding rival...' : arenaStatus === 'live' ? 'Return to lobby' : 'Enter arena'}
        </button>
      </article>
    </section>
  );
}

function GameWorld({ completion, onReplayEpisode }: { completion: number; onReplayEpisode: () => void }) {
  const [seconds, setSeconds] = useState(90);
  const [duelActive, setDuelActive] = useState(false);
  const [streak, setStreak] = useState(() => {
    try { return Math.max(1, Number(localStorage.getItem('emac-daily-streak') || 7)); }
    catch { return 7; }
  });
  const [xp, setXp] = useState(() => {
    try { return Math.max(0, Number(localStorage.getItem('emac-daily-xp') || 320)); }
    catch { return 320; }
  });
  const today = new Date().toISOString().slice(0, 10);
  const [questDone, setQuestDone] = useState(() => localStorage.getItem('emac-daily-quest-date') === today);
  const [questMessage, setQuestMessage] = useState('');
  const [mission, setMission] = useState(1);
  const [inviteStatus, setInviteStatus] = useState('');
  const [certificateOpen, setCertificateOpen] = useState(false);

  useEffect(() => {
    if (!duelActive || seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [duelActive, seconds]);

  useEffect(() => {
    localStorage.setItem('emac-daily-streak', String(streak));
    localStorage.setItem('emac-daily-xp', String(xp));
  }, [streak, xp]);

  const completeQuest = () => {
    if (questDone) {
      setQuestMessage('Today’s reward is already claimed.');
      return;
    }
    setQuestDone(true);
    setQuestMessage('Reward added to your local practice XP.');
    localStorage.setItem('emac-daily-quest-date', today);
    setXp(value => value + 120);
    setStreak(value => value + 1);
  };

  const inviteSquad = async () => {
    const text = 'Enter the eMac AI Design Academy and take the same visual challenge as me.';
    try {
      if (navigator.share) await navigator.share({ title: 'eMac Squad Challenge', text, url: window.location.href });
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        setInviteStatus('Invite copied');
      }
    } catch {
      setInviteStatus('Invite cancelled');
    }
  };

  return (
    <section className="game-world" aria-label="eMac learning game world">
      <div className="game-world-head">
        <div>
          <span className="section-overline">TODAY · SEASON 01</span>
          <h2>The 50-brief arena</h2>
        </div>
        <div className="game-stat" aria-label={`${streak} day streak and ${xp} XP`}>
          <strong>🔥 {streak}</strong><span>DAY STREAK</span>
          <strong>✦ {xp}</strong><span>XP</span>
        </div>
      </div>

      <div className="game-world-grid">
        <article className="episode-card">
          <div className="episode-visual" aria-label="Cinematic episode preview">
            <span className="episode-sun" /><span className="episode-orb" /><span className="episode-grid" />
            <strong>EP. 03</strong>
            <b>THE BRIEF FIGHTS BACK</b>
          </div>
          <div className="episode-copy">
            <span className="section-overline">TRAGIC-COMEDY COACH</span>
            <p>“You added a hero. Unfortunately, the hero has no hierarchy.”</p>
            <button type="button" onClick={onReplayEpisode}>Replay episode</button>
          </div>
        </article>

        <article className="duel-card">
          <div className="duel-head">
            <span className="section-overline">1V1 FLASH DUEL</span>
            <strong>{duelActive && seconds > 0 ? `${seconds}s` : seconds === 0 ? 'FINISHED' : seconds < 90 ? 'PAUSED' : 'READY'}</strong>
          </div>
          <div className="duel-rivals" aria-label="Two competing visual creators">
            <div><i>YOU</i><span><b style={{ width: `${completion}%` }} /></span></div>
            <em>VS</em>
            <div><i>RIVAL</i><span><b style={{ width: duelActive ? `${Math.max(18, 82 - seconds / 2)}%` : '18%' }} /></span></div>
          </div>
          <div className="duel-command">
            <strong>{seconds === 0 ? 'Time! Submit your strongest result.' : 'Build a 4:5 campaign poster'}</strong>
            <button type="button" onClick={() => {
              if (seconds === 0) {
                setSeconds(90);
                setDuelActive(true);
              } else {
                setDuelActive(value => !value);
              }
            }}>
              {duelActive ? 'PAUSE DUEL' : seconds === 0 ? 'PLAY AGAIN' : seconds < 90 ? 'RESUME DUEL' : 'START DUEL'}
            </button>
          </div>
        </article>

        <article className="quest-card">
          <span className="section-overline">DAILY QUEST</span>
          <strong>{questDone ? 'Quest complete' : 'Finish one visual study'}</strong>
          <div className="quest-reward"><span>+120 XP</span><i className={questDone ? 'claimed' : ''}>{questDone ? '✓' : '✦'}</i></div>
          <button type="button" onClick={completeQuest}>{questDone ? 'CLAIMED · VIEW STATUS' : 'CLAIM REWARD'}</button>
          {questMessage && <small role="status">{questMessage}</small>}
        </article>

        <article className="mission-card">
          <div className="mission-head"><span className="section-overline">PROJECT BOARD</span><strong>MISSION 0{mission}</strong></div>
          <ol>
            {[
              ['Food launch poster', '4:5 · Brand · 300 DPI'],
              ['School campaign flyer', 'A4 · Print · CMYK'],
              ['Mobile app launch card', '1080 · Social · 1:1']
            ].map(([title, meta], index) => (
              <li className={mission === index + 1 ? 'active' : ''} key={title}>
                <button type="button" onClick={() => setMission(index + 1)} aria-pressed={mission === index + 1}>
                  <i>{mission === index + 1 ? '▶' : '0' + (index + 1)}</i><span><strong>{title}</strong><small>{meta}</small></span>
                </button>
              </li>
            ))}
          </ol>
        </article>

        <article className="leaderboard-card">
          <span className="section-overline">REGIONAL LEADERBOARD</span>
          <ol>
            <li><i>01</i><strong>AYO_77</strong><span>2,840</span></li>
            <li><i>02</i><strong>ZARA.K</strong><span>2,610</span></li>
            <li className="you"><i>03</i><strong>YOU</strong><span>{xp}</span></li>
          </ol>
        </article>

        <article className="squad-card">
          <span className="section-overline">SQUAD LINK</span>
          <strong>Bring a friend. Face the same brief.</strong>
          <button type="button" onClick={inviteSquad}>INVITE SQUAD</button>
          {inviteStatus && <small role="status">{inviteStatus}</small>}
        </article>

        <article className="certificate-card">
          <span className="section-overline">MASTER PASS</span>
          <div className="certificate-seal">e<span>✦</span></div>
          <strong>{completion >= 100 ? 'Certificate unlocked' : 'Certificate preview'}</strong>
          <button type="button" onClick={() => setCertificateOpen(value => !value)}>
            {certificateOpen ? 'HIDE CERTIFICATE' : 'PREVIEW CREDENTIAL'}
          </button>
        </article>
      </div>

      {certificateOpen && (
        <div className="certificate-preview" role="dialog" aria-modal="true" aria-labelledby="certificate-title">
          <button type="button" aria-label="Close certificate preview" onClick={() => setCertificateOpen(false)}>×</button>
          <span className="section-overline">eMac AI Design Academy</span>
          <h3 id="certificate-title">VISUAL CREATOR</h3>
          <p>{completion >= 100 ? 'All required studies verified' : 'Complete the studies to unlock'}</p>
          <div><span>LOCAL PROGRESS</span><strong>{completion}%</strong></div>
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState(0);
  const [lessonReplayToken, setLessonReplayToken] = useState(0);
  const [missionProgress, setMissionProgress] = useState<MissionArcadeProgress>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('emac-mission-arcade-v1') || 'null') as MissionArcadeProgress | null;
      if (saved && typeof saved.completed === 'boolean' && typeof saved.xp === 'number' && typeof saved.bestScore === 'number' && typeof saved.attempts === 'number') return saved;
    } catch { /* Keep the initial local mission state. */ }
    return { completed: false, xp: 0, bestScore: 0, attempts: 0 };
  });
  const [account, setAccount] = useState<AccountRecord | null>(null);
  const [accountReady, setAccountReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<'login' | 'register'>('login');
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [accountMessage, setAccountMessage] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);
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

  useEffect(() => {
    localStorage.setItem('emac-mission-arcade-v1', JSON.stringify(missionProgress));
  }, [missionProgress]);

  useEffect(() => {
    let active = true;
    accountRequest('me').then(result => {
      if (!active) return;
      setAccount(result);
      const remote = Array.isArray(result.progress?.visualModules)
        ? result.progress.visualModules.filter((item): item is string => typeof item === 'string')
        : [];
      if (remote.length) setCompleted(current => [...new Set([...current, ...remote])]);
      const remoteMission = result.progress?.missionArcade as Partial<MissionArcadeProgress> | undefined;
      if (remoteMission && typeof remoteMission.completed === 'boolean' && typeof remoteMission.xp === 'number' && typeof remoteMission.bestScore === 'number' && typeof remoteMission.attempts === 'number') setMissionProgress(remoteMission as MissionArcadeProgress);
    }).catch(() => {
      if (active) setAccount(null);
    }).finally(() => {
      if (active) setAccountReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!account || !accountReady) return;
    let active = true;
    const timer = window.setTimeout(() => {
      accountRequest('save', {
        name: account.name,
        progress: { ...(account.progress || {}), visualModules: completed, missionArcade: missionProgress }
      }).then(result => {
        if (active) setAccount(result);
      }).catch(error => {
        if (active) setAccountMessage(error instanceof Error ? error.message : 'Progress sync is unavailable.');
      });
    }, 450);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [completed, missionProgress, account?.id, accountReady]);

  const submitAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAccountBusy(true);
    setAccountMessage('');
    try {
      const result = await accountRequest(accountMode, {
        email: accountEmail.trim(),
        password: accountPassword,
        name: accountName,
        progress: { visualModules: completed, missionArcade: missionProgress }
      });
      if (result.verificationRequired) {
        setAccountMessage('Account created. Verify your email, then sign in.');
        setAccountMode('login');
        return;
      }
      setAccount(result);
      setAccountReady(true);
      const remote = Array.isArray(result.progress?.visualModules)
        ? result.progress.visualModules.filter((item): item is string => typeof item === 'string')
        : [];
      setCompleted(current => [...new Set([...current, ...remote])]);
      const remoteMission = result.progress?.missionArcade as Partial<MissionArcadeProgress> | undefined;
      if (remoteMission && typeof remoteMission.completed === 'boolean' && typeof remoteMission.xp === 'number' && typeof remoteMission.bestScore === 'number' && typeof remoteMission.attempts === 'number') setMissionProgress(remoteMission as MissionArcadeProgress);
      setAccountPassword('');
      setAccountMessage('Signed in · progress sync active');
    } catch (error) {
      setAccountMessage(error instanceof Error ? error.message : 'Account request failed.');
    } finally {
      setAccountBusy(false);
    }
  };

  const logoutAccount = async () => {
    setAccountBusy(true);
    try { await accountRequest('logout'); } catch { /* Local session is still cleared below. */ }
    localStorage.removeItem('emac_supabase_session');
    setAccount(null);
    setAccountMessage('Signed out');
    setAccountBusy(false);
  };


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
          <button type="button" className="account-trigger" onClick={()=>{setAccountOpen(true);setAccountMessage('');}} aria-label={account?`Open account for ${account.name}`:'Sign in or create learner account'}><i>{account?.name?.slice(0,1).toUpperCase() || '↗'}</i><small>{account?'ACCOUNT':'SIGN IN'}</small></button>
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

          <JourneyArenaStrip moduleTitle={current.title} completion={completion} />

          <VisualLessonPlayer moduleIndex={activeModule} moduleTitle={current.title} onComplete={markComplete} completed={completed.includes(current.title)} replayToken={lessonReplayToken} />
          <GameWorld completion={completion} onReplayEpisode={() => {
            setLessonReplayToken(value => value + 1);
            document.querySelector('.visual-lesson')?.scrollIntoView({
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
              block: 'center'
            });
          }} />
          <MissionArcade progress={missionProgress} onProgressChange={setMissionProgress} />
          <VisualPractice />
        </section>
      </div>

      <footer className="footer visual-footer"><span>eMac / AI DESIGN</span><span>VISUAL FIRST · PRACTICE LED</span><span>© 2027</span></footer>

      {accountOpen && (
        <div className="account-overlay" onMouseDown={event=>{if(event.target===event.currentTarget)setAccountOpen(false);}}>
          <section className="account-dialog glass-panel" role="dialog" aria-modal="true" aria-labelledby="account-title">
            <button type="button" className="account-close" onClick={()=>setAccountOpen(false)} aria-label="Close account panel">×</button>
            <div className="account-emblem">{account?.name?.slice(0,1).toUpperCase() || 'e✦'}</div>
            <span className="section-overline">LEARNER PROFILE</span>
            <h2 id="account-title">{account ? account.name : 'Your creative progress'}</h2>
            {account ? (
              <div className="account-signed-in">
                <p>{account.email}</p>
                <div className="account-sync-state"><i /> {completed.length} / 06 VISUAL STUDIES · SYNC ACTIVE</div>
                <button type="button" className="account-submit" onClick={logoutAccount} disabled={accountBusy}>{accountBusy?'PLEASE WAIT':'SIGN OUT'}</button>
              </div>
            ) : (
              <>
                <div className="account-mode">
                  <button type="button" className={accountMode==='login'?'selected':''} onClick={()=>{setAccountMode('login');setAccountMessage('');}}>SIGN IN</button>
                  <button type="button" className={accountMode==='register'?'selected':''} onClick={()=>{setAccountMode('register');setAccountMessage('');}}>CREATE ACCOUNT</button>
                </div>
                <form className="account-form" onSubmit={submitAccount}>
                  {accountMode==='register' && <label>NAME<input value={accountName} onChange={event=>setAccountName(event.target.value)} autoComplete="name" maxLength={14} required /></label>}
                  <label>EMAIL<input type="email" value={accountEmail} onChange={event=>setAccountEmail(event.target.value)} autoComplete="email" required /></label>
                  <label>PASSWORD<input type="password" value={accountPassword} onChange={event=>setAccountPassword(event.target.value)} autoComplete={accountMode==='login'?'current-password':'new-password'} minLength={8} required /></label>
                  <button className="account-submit" type="submit" disabled={accountBusy}>{accountBusy?'PLEASE WAIT':accountMode==='login'?'SIGN IN ↗':'CREATE ACCOUNT ↗'}</button>
                </form>
              </>
            )}
            <p className="account-message" role="status" aria-live="polite">{accountMessage || 'Your existing learner account and progress stay connected.'}</p>
          </section>
        </div>
      )}
    </main>
  );
}
