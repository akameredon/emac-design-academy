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
  { label: 'Correct social format', passed: format === '4:5', hint: 'The client requested a portrait 4:5 poster.' },
  { label: 'A clear call to action', passed: cta.trim().length >= 4, hint: 'Tell the audience what to do next.' },
  { label: 'Strong visual hierarchy', passed: hierarchy === 'headline-first', hint: 'Make the main message the first thing people notice.' }
];

export function MissionArcade({ progress, onProgressChange }: Props) {
  const [headline, setHeadline] = useState('TASTE THE CITY');
  const [cta, setCta] = useState('GET YOUR PASS');
  const [format, setFormat] = useState('4:5');
  const [hierarchy, setHierarchy] = useState('headline-first');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const palette = palettes[paletteIndex];
  const checks = useMemo(() => scoreBrief(headline, format, cta, hierarchy), [headline, format, cta, hierarchy]);
  const score = checks.filter(check => check.passed).length;
  const passed = score === checks.length;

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
        <span className="section-overline">STORY MODE / MISSION 001</span>
        <span className="mission-status"><i /> {progress.completed ? 'MISSION CLEARED' : 'LIVE BRIEF'}</span>
      </div>
      <div className="mission-intro">
        <div className="mission-coach" aria-hidden="true">
          <div className="coach-halo" />
          <div className="coach-head"><span className="coach-eye eye-left" /><span className="coach-eye eye-right" /><span className="coach-mouth" /><i className="coach-spark">✦</i></div>
          <div className="coach-body"><b>PIXEL</b><small>CREATIVE COACH</small></div>
        </div>
        <div className="mission-story">
          <span className="mission-kicker">THE BRIEF THAT ALMOST ENDED A CAREER</span>
          <h2 id="mission-title">Save the food festival.</h2>
          <p>Pixel once designed a food festival poster with the date hidden behind a giant meat pie. The festival was empty. The pie was famous. Help Pixel redeem the studio.</p>
          <div className="coach-quote">“Big headline. Clear date. Please, no giant pie this time.”</div>
        </div>
      </div>

      <div className="mission-brief">
        <div><span>CLIENT</span><strong>City Food Festival</strong></div>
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
          <p className="mission-note">Practice XP tracks learning progress only. It is not cash, a global rank or a paid client job.</p>
        </div>

        <div className="mission-preview-column">
          <div className="mission-preview-head"><span className="section-overline">LIVE ARTWORK PREVIEW</span><span>EDITABLE</span></div>
          <div className={`mission-poster ratio-${format.replace(':', '-')}`} style={{ background: `radial-gradient(circle at 78% 22%, ${palette.glow} 0, transparent 34%), linear-gradient(145deg, ${palette.background}, #090e20)`, color: palette.ink }}>
            <div className="poster-orbit orbit-a" style={{ borderColor: palette.accent }} />
            <div className="poster-orbit orbit-b" style={{ borderColor: palette.glow }} />
            <div className="poster-topline"><span>EMAC / CITY EDITION</span><span>NO. 001</span></div>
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
            {submitted && <div className={`mission-result ${passed ? 'success' : 'retry'}`}>{passed ? <><b>MISSION COMPLETE · +{progress.completed ? 0 : 100} XP</b><span>Pixel is back in business. Your design passed all four brief checks.</span></> : <><b>NOT QUITE — REFINE AND RESUBMIT</b><span>{checks.filter(check => !check.passed).map(check => check.hint).join(' ')}</span></>}</div>}
          </div>
        </div>
      </div>
      <div className="mission-rewards">
        <div><strong>{progress.xp}</strong><span>YOUR STUDIO XP</span></div>
        <div><strong>{progress.completed ? '01 / 01' : '00 / 01'}</strong><span>MISSIONS CLEARED</span></div>
        <div><strong>{progress.attempts}</strong><span>SUBMISSIONS</span></div>
      </div>
    </section>
  );
}
