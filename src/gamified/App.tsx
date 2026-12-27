import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import { VisualLessonPlayer } from './VisualLessonPlayer';
import { MissionArcade, type MissionArcadeProgress } from './MissionArcade';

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

const emptyMissionProgress: MissionArcadeProgress = { completed: false, xp: 0, bestScore: 0, attempts: 0 };
function readMissionProgress(): MissionArcadeProgress {
  try {
    const value = JSON.parse(localStorage.getItem('emac-mission-arcade-v1') || 'null') as Partial<MissionArcadeProgress> | null;
    return { completed: Boolean(value?.completed), xp: Math.max(0, Number(value?.xp) || 0), bestScore: Math.max(0, Number(value?.bestScore) || 0), attempts: Math.max(0, Number(value?.attempts) || 0) };
  } catch { return emptyMissionProgress; }
}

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

export default function App() {
  const [activeModule, setActiveModule] = useState(0);
  const [account, setAccount] = useState<AccountRecord | null>(null);
  const [accountReady, setAccountReady] = useState(false);
  const [missionProgress, setMissionProgress] = useState<MissionArcadeProgress>(readMissionProgress);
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
      if (remoteMission) setMissionProgress(current => ({
        completed: current.completed || Boolean(remoteMission.completed),
        xp: Math.max(current.xp, Number(remoteMission.xp) || 0),
        bestScore: Math.max(current.bestScore, Number(remoteMission.bestScore) || 0),
        attempts: Math.max(current.attempts, Number(remoteMission.attempts) || 0)
      }));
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
        progress: { visualModules: completed }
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
      if (remoteMission) setMissionProgress(current => ({ completed: current.completed || Boolean(remoteMission.completed), xp: Math.max(current.xp, Number(remoteMission.xp) || 0), bestScore: Math.max(current.bestScore, Number(remoteMission.bestScore) || 0), attempts: Math.max(current.attempts, Number(remoteMission.attempts) || 0) }));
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

          <VisualLessonPlayer moduleIndex={activeModule} moduleTitle={current.title} onComplete={markComplete} completed={completed.includes(current.title)} />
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
