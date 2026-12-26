/* Timed client battles, from basic to advanced. */
(function (root) {
  const t = (text, x, y, size, color, extra) => ({ text, x, y, size, color, bold: true, ...extra });
  const B = [
    { name: 'Cupcake Rescue', level: 'Basic', face: '👩🏾‍🍳', secs: 120, pass: 80, words: ['cupcakes', '500', 'order'],
      doc: { bg: '#777777', items: [t('Cupcakes today', 300, 200, 60, '#999999'), t('N500 each', 760, 230, 60, '#888888'), t('Order now', 420, 800, 60, '#8a8a8a')] } },
    { name: 'Barber Blackout', level: 'Basic', face: '🧔🏾', secs: 100, pass: 85, words: ['sharp cuts', '1500', 'book'],
      doc: { bg: '#111111', items: [t('SHARP CUTS', 520, 480, 70, '#333333'), t('N1500', 540, 500, 70, '#444444'), t('Book a chair', 900, 940, 60, '#555555'), t('✂️', 80, 60, 150, '#ffffff')] } },
    { name: 'Beat the Copycat', level: 'Intermediate', face: '👨🏾‍🏫', secs: 90, pass: 90, words: ['sale', '30%', 'saturday', 'visit'],
      doc: { bg: '#ffffff', items: [t('SALE', 200, 150, 50, '#ffc83d'), t('30% off', 800, 300, 50, '#35d07f'), t('Saturday only', 350, 420, 50, '#ff5d6c'), t('Visit us', 700, 600, 50, '#7c5cff'), t('WOW!!!', 500, 420, 90, '#ffff00'), t('🔥🔥🔥', 300, 600, 90, '#000000'), t('BEST!!!', 750, 850, 80, '#00ffff'), t('HURRY', 200, 850, 60, '#ff00ff')] } },
    { name: 'The Final Revision', level: 'Advanced', face: '🧐', secs: 90, pass: 100, words: ['grand opening', 'ada', 'friday', '10am', 'come'],
      doc: { bg: '#14142b', items: [t('🎀', 500, 500, 200, '#ffffff')] } }
  ];
  if (typeof module !== 'undefined') module.exports = B; else root.Bosses = B;
})(this);
