import { useEffect, useState } from 'react';

type Props = {
  moduleIndex: number;
  moduleTitle: string;
  completed: boolean;
  onComplete: () => void;
  replayToken: number;
};

const stages = [
  ['IDEA', 'PROMPT', 'ARTWORK', 'REFINE'],
  ['MOOD', 'PALETTE', 'LIGHT', 'STYLE'],
  ['HERO', 'HIERARCHY', 'SPACE', 'FINISH'],
  ['SOURCE', 'PROTECT', 'EDIT', 'COMPARE'],
  ['MARK', 'TYPE', 'LOCKUP', 'BRAND'],
  ['SIZE', 'MARGINS', 'DETAIL', 'EXPORT']
];

const palettes = [
  ['#101b36', '#27c6d8', '#f0b66c'],
  ['#241a38', '#ef9d75', '#f1d7a8'],
  ['#112f36', '#79c8b0', '#f3c66f'],
  ['#222a45', '#8ca4ff', '#e9a28c'],
  ['#17213d', '#d9b16e', '#e7eaf5'],
  ['#142d40', '#6ac6dc', '#f4d18b']
];

function ArtworkScene({ moduleIndex, frame }: { moduleIndex: number; frame: number }) {
  const palette = palettes[moduleIndex];
  const common = { stroke: 'rgba(255,255,255,.35)', strokeWidth: 1 };
  return (
    <svg className={`lesson-art lesson-art-${moduleIndex} frame-${frame}`} viewBox="0 0 720 470" role="img" aria-label={`${stages[moduleIndex][frame]} visual demonstration`}>
      <defs>
        <radialGradient id="lessonOrb"><stop stopColor="#fff3d4" /><stop offset=".3" stopColor={palette[2]} /><stop offset="1" stopColor={palette[1]} /></radialGradient>
        <filter id="lessonShadow"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect x="0" y="0" width="720" height="470" rx="28" fill="#0b1020" />
      <circle cx="590" cy="80" r="170" fill={palette[1]} opacity=".13" filter="url(#lessonShadow)" />
      <g className="lesson-grid" opacity=".13" stroke="#dce8ff" strokeWidth="1">
        {Array.from({length:13},(_,i)=><line key={`v${i}`} x1={i*60} y1="0" x2={i*60} y2="470" />)}
        {Array.from({length:9},(_,i)=><line key={`h${i}`} x1="0" y1={i*60} x2="720" y2={i*60} />)}
      </g>
      {moduleIndex === 0 && <>
        <g className="lesson-source" transform={frame===0?'translate(42 95) scale(.9)':'translate(20 80) scale(.68)'} opacity={frame===3?.3:1}>
          <rect width="190" height="250" rx="18" fill="#202b49" {...common}/><rect x="22" y="24" width="146" height="12" rx="6" fill={palette[1]}/><rect x="22" y="53" width="112" height="8" rx="4" fill="#eaf0ff" opacity=".6"/><circle cx="95" cy="145" r="62" fill="url(#lessonOrb)"/><rect x="22" y="220" width="100" height="8" rx="4" fill="#eaf0ff" opacity=".6"/>
        </g>
        <path className="lesson-flow" d="M235 225 C300 110 340 350 405 220" fill="none" stroke={palette[1]} strokeWidth="5" strokeDasharray="10 12" strokeLinecap="round"/>
        <g className="lesson-poster" transform={frame<2?'translate(500 90) scale(.55)':'translate(415 58) scale(.92)'}>
          <rect width="230" height="330" rx="13" fill={palette[0]} stroke="rgba(255,255,255,.45)"/><circle cx="144" cy="115" r="72" fill="url(#lessonOrb)"/><path d="M20 215H210" stroke="#fff" strokeWidth="3"/><text x="20" y="252" fill="#fff" fontSize="32" fontWeight="800">MAKE</text><text x="20" y="285" fill="#fff" fontSize="32" fontWeight="800">IT MATTER</text>
        </g>
      </>}
      {moduleIndex === 1 && <>
        <rect x="72" y="55" width="576" height="360" rx="24" fill={frame<2?palette[0]:'#18233b'} stroke="rgba(255,255,255,.3)"/>
        <circle className="lesson-orb" cx="360" cy={frame<2?185:155} r={frame===0?54:118} fill="url(#lessonOrb)"/>
        <path d="M120 315 Q350 215 600 315" fill="none" stroke={palette[1]} strokeWidth={frame===3?18:6} strokeLinecap="round"/>
        <g className="lesson-swatches">{palette.map((c,i)=><rect key={c} x={205+i*105} y="345" width="78" height="34" rx="10" fill={c} stroke="rgba(255,255,255,.45)"/>)}</g>
        <text x="100" y="100" fill="#fff" fontSize="18" letterSpacing="5">ART DIRECTION</text>
      </>}
      {moduleIndex === 2 && <>
        <rect x="180" y="35" width="360" height="400" rx="16" fill={palette[0]} stroke="rgba(255,255,255,.45)"/>
        <g className="lesson-layout-guides" opacity={frame===0?.8:.18} stroke={palette[1]} strokeDasharray="7 7"><path d="M220 70V400M500 70V400M220 210H500M220 350H500"/></g>
        <circle cx="360" cy={frame<2?190:160} r={frame===0?52:112} fill="url(#lessonOrb)"/>
        <rect x="230" y={frame<2?290:300} width={frame<2?260:210} height="18" rx="9" fill="#fff"/>
        <rect x="230" y="328" width="175" height="8" rx="4" fill="#d9e1f2" opacity=".65"/>
        <rect x="230" y="365" width="120" height="34" rx="12" fill={palette[1]}/>
      </>}
      {moduleIndex === 3 && <>
        <rect x="60" y="50" width="600" height="370" rx="22" fill={frame<2?'#27354d':palette[0]}/>
        <path d="M360 50V420" stroke="#fff" strokeWidth="2" strokeDasharray="8 8" opacity=".7"/>
        <g className="lesson-portrait">
          <path d="M210 340 Q225 250 280 245 Q330 245 345 340V390H210Z" fill={palette[1]}/>
          <ellipse cx="280" cy="190" rx="69" ry="88" fill="#a66f58"/>
          <path d="M213 180 Q205 85 285 92 Q350 94 350 190 Q326 140 285 143 Q244 141 213 180" fill="#20202a"/>
          <circle cx="258" cy="190" r="5" fill="#181b26"/><circle cx="306" cy="190" r="5" fill="#181b26"/><path d="M270 225Q282 233 295 224" fill="none" stroke="#6c3d38" strokeWidth="4" strokeLinecap="round"/>
        </g>
        <g opacity={frame<2?.18:1}><circle cx="540" cy="120" r="42" fill={palette[2]}/><path d="M480 320L580 220" stroke={palette[1]} strokeWidth="18" strokeLinecap="round"/></g>
        <rect x="75" y="70" width="125" height="30" rx="15" fill="#111827" opacity=".8"/><text x="137" y="90" fill="#fff" textAnchor="middle" fontSize="12">BEFORE</text>
        <rect x="520" y="70" width="110" height="30" rx="15" fill="#111827" opacity=".8"/><text x="575" y="90" fill="#fff" textAnchor="middle" fontSize="12">AFTER</text>
      </>}
      {moduleIndex === 4 && <>
        <rect x="78" y="55" width="564" height="360" rx="20" fill={palette[0]} stroke="rgba(255,255,255,.3)"/>
        <circle cx="205" cy="180" r={frame<2?42:62} fill="none" stroke={palette[1]} strokeWidth="9"/>
        <path d="M180 180L205 140L230 180L205 220Z" fill={palette[2]}/>
        <text x="295" y="175" fill="#fff" fontSize={frame<2?40:54} fontWeight="800" letterSpacing="-3">NOVA</text>
        <text x="298" y="210" fill={palette[1]} fontSize="15" letterSpacing="7">CREATIVE HOUSE</text>
        <path d="M120 290H600" stroke="#fff" opacity=".3"/><rect x="120" y="315" width="150" height="9" rx="5" fill={palette[1]}/><rect x="120" y="340" width="250" height="7" rx="4" fill="#fff" opacity=".5"/>
        <g opacity={frame===3?1:.2}><rect x="470" y="290" width="120" height="75" rx="12" fill={palette[2]}/><text x="530" y="335" textAnchor="middle" fill={palette[0]} fontSize="16" fontWeight="800">BRAND</text></g>
      </>}
      {moduleIndex === 5 && <>
        <rect x="82" y="55" width="340" height="360" rx="15" fill={palette[0]} stroke="rgba(255,255,255,.45)"/>
        <rect x="110" y="82" width="284" height="306" rx="6" fill="none" stroke={palette[1]} strokeWidth="2" strokeDasharray="8 7"/>
        <circle cx="252" cy="190" r="80" fill="url(#lessonOrb)"/>
        <text x="120" y="315" fill="#fff" fontSize="32" fontWeight="800">PRINT</text><text x="120" y="350" fill="#fff" fontSize="14" letterSpacing="4">READY ART</text>
        <g className="lesson-export" transform={frame<2?'translate(480 135) scale(.7)':'translate(460 95) scale(1)'}>
          <rect width="175" height="230" rx="16" fill="#18233b" stroke="rgba(255,255,255,.4)"/><path d="M28 45H145M28 70H125M28 95H145" stroke="#fff" opacity=".6" strokeWidth="7" strokeLinecap="round"/><rect x="28" y="125" width="119" height="55" rx="8" fill={palette[1]}/><text x="87" y="158" fill={palette[0]} textAnchor="middle" fontSize="18" fontWeight="900">PDF</text>
        </g>
      </>}
      <g transform="translate(28 24)"><circle r="6" fill={palette[1]}/><circle cx="18" r="6" fill={palette[2]}/><circle cx="36" r="6" fill="#dfe7ff" opacity=".6"/></g>
    </svg>
  );
}

export function VisualLessonPlayer({ moduleIndex, moduleTitle, completed, onComplete, replayToken }: Props) {
  const [frame, setFrame] = useState(0);
  const [visited, setVisited] = useState<number[]>([0]);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [shareStatus, setShareStatus] = useState('');
  const [celebrating, setCelebrating] = useState(false);
  const [finishHint, setFinishHint] = useState('');

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReducedMotion(query.matches); setPlaying(!query.matches); };
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    setFrame(0);
    setVisited([0]);
    setPlaying(!reducedMotion);
    setCelebrating(false);
    setFinishHint('');
  }, [moduleIndex, reducedMotion]);

  useEffect(() => {
    setFrame(0);
    setVisited([0]);
    setPlaying(!reducedMotion);
    setCelebrating(false);
    setFinishHint('');
  }, [replayToken, reducedMotion]);

  const showFrame = (nextFrame: number) => {
    setFrame(nextFrame);
    setVisited(value => value.includes(nextFrame) ? value : [...value, nextFrame]);
  };

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = window.setInterval(() => {
      setFrame(value => {
        const nextFrame = (value + 1) % 4;
        setVisited(seen => seen.includes(nextFrame) ? seen : [...seen, nextFrame]);
        return nextFrame;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, moduleIndex]);

  const canComplete = visited.length === 4;
  const finishLesson = () => {
    if (!canComplete && !completed) {
      const nextUnseen = [0, 1, 2, 3].find(index => !visited.includes(index));
      setFinishHint('View each scene to finish this study. Jumped to the next scene.');
      setPlaying(false);
      if (nextUnseen !== undefined) showFrame(nextUnseen);
      return;
    }
    setFinishHint('');
    onComplete();
    setCelebrating(true);
    if ('vibrate' in navigator) navigator.vibrate?.([35, 25, 60]);
  };
  const shareProof = async () => {
    const text = `I completed “${moduleTitle}” in the eMac AI Design Academy visual studio.`;
    try {
      if (navigator.share) await navigator.share({ title: 'eMac AI Design Academy', text });
      else {
        await navigator.clipboard.writeText(text);
        setShareStatus('Copied to clipboard');
      }
    } catch {
      setShareStatus('Sharing cancelled');
    }
  };
  return (
    <section className="visual-lesson glass-panel" aria-label={`Animated visual lesson: ${moduleTitle}`}>
      <div className="visual-lesson-head">
        <div><span className="section-overline">WATCH · SEE · MAKE</span><h2>{moduleTitle}</h2></div>
        <span className="lesson-live"><i /> VISUAL</span>
      </div>
      <div className="visual-stage">
        <ArtworkScene moduleIndex={moduleIndex} frame={frame} />
        <div className="visual-stage-label">{stages[moduleIndex][frame]}</div>
        <div className="visual-stage-index">0{frame+1} <span>/ 04</span></div>
      </div>
      <div className="visual-timeline" aria-label="Lesson sequence">
        {stages[moduleIndex].map((label,index)=><button type="button" key={label} className={frame===index?'active':''} onClick={()=>showFrame(index)} aria-label={`Show ${label} frame`} aria-pressed={frame===index}><span>{label}</span></button>)}
      </div>
      <div className="visual-controls">
        <button type="button" className="secondary-button" onClick={()=>setPlaying(value=>!value)} aria-label={playing?'Pause animation':'Play animation'}>{playing?'Ⅱ':'▶'}</button>
        <button type="button" className="secondary-button" onClick={()=>showFrame(0)} aria-label="Replay lesson">↺</button>
        <button type="button" className="primary-button" onClick={()=>showFrame((frame+1)%4)} aria-label="Next lesson scene">→</button>
        <button type="button" className="lesson-complete" onClick={finishLesson}>{completed?'✓':'FINISH'}</button>
        {completed && <button type="button" className="lesson-share" onClick={shareProof}>SHARE PROOF</button>}
      </div>
      {shareStatus && <p className="lesson-share-status" role="status">{shareStatus}</p>}
      {finishHint && <p className="lesson-share-status" role="status">{finishHint}</p>}
      {celebrating && <div className="dopamine-burst" aria-hidden="true">{Array.from({ length: 10 }, (_, index) => <i key={index} />)}</div>}
      <div className="visual-lesson-progress" role="progressbar" aria-label="Lesson scenes viewed" aria-valuemin={0} aria-valuemax={4} aria-valuenow={visited.length}><span style={{width:`${visited.length*25}%`}}/></div>
    </section>
  );
}
