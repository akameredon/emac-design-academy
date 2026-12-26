/* Synth sound effects and vibration. No audio files. */
let muted = false, ac;
function sfx(kind) {
  if (muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { win: [523, 659, 784, 1047], lose: [300, 220, 150], tap: [880], drama: [110, 104, 98] }[kind];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * (kind === 'drama' ? .25 : .1);
      o.type = kind === 'win' ? 'triangle' : 'sawtooth'; o.frequency.value = f;
      g.gain.setValueAtTime(.09, at); g.gain.exponentialRampToValueAtTime(.001, at + .25);
      o.connect(g).connect(ac.destination); o.start(at); o.stop(at + .26);
    });
    if (navigator.vibrate) navigator.vibrate(kind === 'win' ? [40, 40, 90] : kind === 'lose' ? 180 : 15);
  } catch (e) {}
}

function initAIHover() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('pointermove', event => {
    const card = event.target.closest('.ai-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    card.style.setProperty('--ai-x', `${x * 8}deg`);
    card.style.setProperty('--ai-y', `${y * -8}deg`);
  });
  document.addEventListener('pointerleave', () => {
    document.querySelectorAll('.ai-card').forEach(card => {
      card.style.setProperty('--ai-x', '0deg');
      card.style.setProperty('--ai-y', '0deg');
    });
  }, true);
  document.addEventListener('pointermove', event => {
    const magnetic = event.target.closest('.hover-magnetic');
    if (!magnetic) return;
    const rect = magnetic.getBoundingClientRect();
    magnetic.style.setProperty('--magnet-x', `${(event.clientX - rect.left - rect.width / 2) * .05}px`);
    magnetic.style.setProperty('--magnet-y', `${(event.clientY - rect.top - rect.height / 2) * .05}px`);
  });
  document.addEventListener('pointerout', event => {
    const magnetic = event.target.closest('.hover-magnetic');
    if (magnetic) magnetic.style.setProperty('--magnet-x', '0px');
  });
}
if (typeof document !== 'undefined') initAIHover();
