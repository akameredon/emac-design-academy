import { useMemo, useState } from 'react';

export type MissionArcadeProgress = {
  completed: boolean;
  xp: number;
  bestScore: number;
  attempts: number;
};

type Props = {
  progress: MissionArcadeProgress;
  onProgressChange: (progress: MissionArcadeProgress) => void;
};

const palettes = [
  { name: 'Royal energy', background: '#101a3c', accent: '#f2c66d', glow: '#4f7cff', ink: '#fff8e9' },
  { name: 'Fresh market', background: '#123b32', accent: '#f7d66c', glow: '#e77748', ink: '#fff9e8' },
  { name: 'Night pulse', background: '#24143d', accent: '#ff9b79', glow: '#8b7cff', ink: '#fff5f0' }
];

const scoreBrief = (headline: string, format: string, cta: string, hierarchy: string) => [
  { label: 'A readable headline', passed: headline.trim().length >= 4 && headline.trim().length <= 28, hint: 'Keep the main message short and readable.' },
  { label: 'Correct social format', passed: format === '4:5', hint: 'This exercise uses a portrait 4:5 poster.' },
  { label: 'A clear call to action', passed: cta.trim().length >= 4, hint: 'Tell the audience what to do next.' },
  { label: 'Strong visual hierarchy', passed: hierarchy === 'headline-first', hint: 'Make the main message the first thing people notice.' }
];

async function buildMissionProofCard(headline: string, score: number, attempts: number, xpAward: number): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not prepare the proof card.');
  const background = context.createLinearGradient(0, 0, 1080, 1350);
  background.addColorStop(0, '#0b1228');
  background.addColorStop(0.58, '#172b55');
  background.addColorStop(1, '#090d1b');
  context.fillStyle = background;
  context.fillRect(0, 0, 1080, 1350);
  const glow = context.createRadialGradient(850, 280, 10, 850, 280, 440);
  glow.addColorStop(0, 'rgba(93, 210, 225, .42)');
  glow.addColorStop(1, 'rgba(93, 210, 225, 0)');
  context.fillStyle = glow;
  context.fillRect(390, 0, 690, 760);
  context.strokeStyle = 'rgba(242, 198, 109, .48)';
  context.lineWidth = 3;
  context.strokeRect(54, 54, 972, 1242);
  context.fillStyle = '#f2c66d';
  context.font = '700 34px Arial, sans-serif';
  context.fillText('eMac  /  AI DESIGN ACADEMY', 92, 142);
  context.fillStyle = '#8fe2eb';
  context.font = '700 25px Arial, sans-serif';
  context.fillText('CREATOR PROOF  •  MISSION 001', 92, 260);
  context.fillStyle = '#fff8e9';
  context.font = '800 82px Arial, sans-serif';
  const safeHeadline = headline.trim().slice(0, 28) || 'TASTE THE CITY';
  context.fillText(safeHeadline, 92, 470, 880);
  context.fillStyle = 'rgba(255, 248, 233, .72)';
  context.font = '400 34px Arial, sans-serif';
  context.fillText('CITY FOOD FESTIVAL  /  DESIGN PRACTICE', 92, 545);
  context.strokeStyle = 'rgba(255,255,255,.18)';
  context.beginPath();
  context.moveTo(92, 650);
  context.lineTo(988, 650);
  context.stroke();
  context.fillStyle = '#8fe2eb';
  context.font = '700 28px Arial, sans-serif';
  context.fillText('BRIEF CHECK', 92, 760);
  context.fillStyle = '#fff8e9';
  context.font = '800 170px Arial, sans-serif';
  context.fillText(String(score) + '/4', 86, 950);
  context.fillStyle = '#f2c66d';
  context.font = '700 48px Arial, sans-serif';
  context.fillText('+' + String(xpAward) + ' PRACTICE XP', 92, 1050);
  context.fillStyle = 'rgba(255,248,233,.72)';
  context.font = '400 25px Arial, sans-serif';
  context.fillText('SUBMISSIONS: ' + String(attempts) + '  •  KEEP CREATING', 92, 1145);
  context.fillStyle = '#fff8e9';
  context.font = '700 22px Arial, sans-serif';
  context.fillText('PRACTICE MISSION — NOT PAID CLIENT WORK OR A PROFESSIONAL CREDENTIAL', 92, 1230, 890);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(value => value ? resolve(value) : reject(new Error('The proof card could not be exported.')), 'image/png');
  });
  return new File([blob], 'emac-mission-001-proof.png', { type: 'image/png' });
}
export function MissionArcade({ progress, onProgressChange }: Props) {
  const [headline, setHeadline] = useState('TASTE THE CITY');
  const [cta, setCta] = useState('GET YOUR PASS');
  const [format, setFormat] = useState('4:5');
  const [hierarchy, setHierarchy] = useState('headline-first');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const palette = palettes[paletteIndex];
  const checks = useMemo(() => scoreBrief(headline, format, cta, hierarchy), [headline, format, cta, hierarchy]);
  const score = checks.filter(check => check.passed).length;
  const passed = score === checks.length;

  const shareProof = async () => {
    setSharing(true);
    setShareMessage('');
    try {
      const file = await buildMissionProofCard(headline, score, progress.attempts, progress.completed ? 0 : 100);
      const shareData = { files: [file], title: 'My eMac Design Mission', text: 'I completed a visual AI graphic-design practice mission at eMac Design Academy.' };
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share(shareData);
        setShareMessage('Your proof card was shared.');
      } else {
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setShareMessage('Your proof card was downloaded. You can now post it to your social profiles.');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setShareMessage(error instanceof Error ? error.message : 'Proof-card sharing is unavailable in this browser.');
    } finally {
      setSharing(false);
    }
  };
  const submit = () => {
    setSubmitted(true);
    const attempts = progress.attempts + 1;
    if (!passed) {
      onProgressChange({ ...progress, attempts });
      return;
    }
    onProgressChange({
      completed: true,
      xp: progress.completed ? progress.xp : progress.xp + 100,
      bestScore: Math.max(progress.bestScore, score),
      attempts
    });
  };

  return (
    <section className="mission-arcade glass-panel" id="mission-arcade" aria-labelledby="mission-title">
      <div className="mission-topline">
        <span className="section-overline">DESIGN PRACTICE / BRIEF 001</span>
        <span className="mission-status"><i /> {progress.completed ? 'EXERCISE COMPLETE' : 'PRACTICE BRIEF'}</span>
      </div>
      <div className="mission-intro">
        <div className="mission-coach" aria-hidden="true">
          <div className="coach-halo" />
          <div className="coach-head"><span className="coach-eye eye-left" /><span className="coach-eye eye-right" /><span className="coach-mouth" /><i className="coach-spark">✦</i></div>
          <div className="coach-body"><b>PIXEL</b><small>CREATIVE COACH</small></div>
        </div>
        <div className="mission-story">
          <span className="mission-kicker">FICTIONAL PRACTICE SCENARIO</span>
          <h2 id="mission-title">Design a food festival poster.</h2>
          <p>Create a clear poster for a made-up community food festival. This exercise is fictional and is not client work.</p>
          <div className="coach-quote">“Big headline. Clear date. Please, no giant pie this time.”</div>
        </div>
      </div>

      <div className="mission-brief">
        <div><span>SCENARIO</span><strong>Fictional City Food Festival</strong></div>
        <div><span>DELIVERABLE</span><strong>Social poster · 4:5</strong></div>
        <div><span>BRIEF</span><strong>Promote a weekend food festival</strong></div>
      </div>

      <div className="mission-workspace">
        <div className="mission-editor">
          <div className="mission-editor-head"><span className="section-overline">YOUR DESIGN STUDIO</span><span>01 / 01</span></div>
          <label className="mission-field">MAIN HEADLINE
            <input value={headline} maxLength={36} onChange={event => { setHeadline(event.target.value); setSubmitted(false); }} />
          </label>
          <label className="mission-field">CALL TO ACTION
            <input value={cta} maxLength={24} onChange={event => { setCta(event.target.value); setSubmitted(false); }} />
          </label>
          <div className="mission-field">
            <span className="mission-field-label">COLOUR DIRECTION</span>
            <div className="mission-palettes">
              {palettes.map((item, index) => <button key={item.name} type="button" className={paletteIndex === index ? 'selected' : ''} onClick={() => { setPaletteIndex(index); setSubmitted(false); }} aria-label={item.name} aria-pressed={paletteIndex === index}><i style={{ background: item.background }} /><i style={{ background: item.accent }} /><i style={{ background: item.glow }} /></button>)}
            </div>
          </div>
          <div className="mission-field">
            <span className="mission-field-label">OUTPUT FORMAT</span>
            <div className="mission-choice-row">
              {['4:5', '1:1', '16:9'].map(item => <button type="button" key={item} className={format === item ? 'selected' : ''} aria-pressed={format === item} onClick={() => { setFormat(item); setSubmitted(false); }}>{item}</button>)}
            </div>
          </div>
          <div className="mission-field">
            <span className="mission-field-label">COMPOSITION</span>
            <div className="mission-choice-row">
              <button type="button" className={hierarchy === 'headline-first' ? 'selected' : ''} aria-pressed={hierarchy === 'headline-first'} onClick={() => { setHierarchy('headline-first'); setSubmitted(false); }}>Headline first</button>
              <button type="button" className={hierarchy === 'image-first' ? 'selected' : ''} aria-pressed={hierarchy === 'image-first'} onClick={() => { setHierarchy('image-first'); setSubmitted(false); }}>Image first</button>
            </div>
          </div>
          <button className="mission-submit" type="button" onClick={submit}>SUBMIT DESIGN <span>↗</span></button>
          <p className="mission-note">Practice XP is an in-course progress measure only; it has no cash value.</p>
          {submitted && passed && <div className="mission-share-row">
            <button className="mission-share-button" type="button" onClick={shareProof} disabled={sharing}>
              {sharing ? 'PREPARING PROOF…' : 'SHARE YOUR PROOF CARD'} <span>↗</span>
            </button>
            <p className="mission-share-message" aria-live="polite">{shareMessage}</p>
          </div>}
        </div>

        <div className="mission-preview-column">
          <div className="mission-preview-head"><span className="section-overline">YOUR DESIGN</span><span>EDITABLE</span></div>
          <div className={`mission-poster ratio-${format.replace(':', '-')}`} style={{ background: `radial-gradient(circle at 78% 22%, ${palette.glow} 0, transparent 34%), linear-gradient(145deg, ${palette.background}, #090e20)`, color: palette.ink }}>
            <div className="poster-orbit orbit-a" style={{ borderColor: palette.accent }} />
            <div className="poster-orbit orbit-b" style={{ borderColor: palette.glow }} />
            <div className="poster-topline"><span>FICTIONAL DESIGN EXERCISE</span><span>NO. 001</span></div>
            <div className={`poster-main ${hierarchy}`}>
              <div className="poster-food-art" aria-hidden="true"><span>✦</span><i /><b /></div>
              <div className="poster-copy">
                <span className="poster-overline">A WEEKEND OF FLAVOUR</span>
                <h3>{headline.trim() || 'YOUR HEADLINE'}</h3>
                <p>GOOD FOOD. GREAT PEOPLE. BIG CITY ENERGY.</p>
              </div>
            </div>
            <div className="poster-bottom"><div><b>18—19 JULY</b><span>UNITY PARK · CITY CENTRE</span></div><strong style={{ background: palette.accent, color: palette.background }}>{cta.trim() || 'YOUR CTA'}</strong></div>
            <div className="poster-footer"><span>FOOD / MUSIC / CULTURE</span><span>ALL ARE WELCOME</span></div>
          </div>
          <div className="mission-scorecard">
            <div className="scorecard-head"><strong>BRIEF CHECK</strong><span>{submitted ? `${score} / 4` : 'READY WHEN YOU ARE'}</span></div>
            {checks.map((check, index) => <div className={`score-check ${submitted && check.passed ? 'passed' : ''}`} key={check.label}><i>{submitted ? (check.passed ? '✓' : '○') : String(index + 1).padStart(2, '0')}</i><span>{check.label}</span><small>{submitted && !check.passed ? check.hint : (submitted ? 'PASS' : 'CHECK')}</small></div>)}
            {submitted && <div className={`mission-result ${passed ? 'success' : 'retry'}`}>{passed ? <><b>EXERCISE COMPLETE · +{progress.completed ? 0 : 100} XP</b><span>Your design passed all four practice checks.</span></> : <><b>NOT QUITE — REFINE AND RESUBMIT</b><span>{checks.filter(check => !check.passed).map(check => check.hint).join(' ')}</span></>}</div>}
          </div>
        </div>
      </div>
      <div className="mission-rewards">
        <div><strong>{progress.xp}</strong><span>PRACTICE XP</span></div>
        <div><strong>{progress.completed ? '01 / 01' : '00 / 01'}</strong><span>EXERCISES COMPLETE</span></div>
        <div><strong>{progress.attempts}</strong><span>SUBMISSIONS</span></div>
      </div>
    </section>
  );
}
