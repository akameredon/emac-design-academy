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
