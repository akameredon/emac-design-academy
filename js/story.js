/* Episode 1 and the words around results. */
(function (root) {
  const HERO = { name: 'Tobe', face: '🧑🏾', intro: 'A broke beginner with a cracked phone' };
  // [face, speaker, line, big prop]
  const EPISODE_1 = [
    ['🧑🏾', 'Narrator', 'This is Tobe. He has a cracked phone, two percent battery, and a very big dream.', '📱💔 🪫'],
    ['😩', 'Narrator', 'His pocket has been empty for so long, even the lint has moved out.', '👖💨'],
    ['👩🏾‍🍳', 'Madam Sweet', 'Tobe! My cake shop needs a flyer. A wedding planner is coming to see it today.', '🎂'],
    ['😎', 'Tobe', 'Madam, relax. I am a professional. I started yesterday.', '✨'],
    ['🫣', 'Narrator', 'He made grey words, on a grey background. Then he sent it, with confidence.', '🌫️'],
    ['🧐', 'Oga Revision', 'Who switched off the light? I cannot see the cake, the price, or your future.', '🔍'],
    ['😰', 'Tobe', 'The wedding planner is at the door. The battery says one percent. Help me fix it!', '🚪🔔']
  ];
  const CLIFFHANGER = 'The planner smiles. Then her phone rings. "Cancel the cake. The groom has disappeared." What happens to Tobe\'s first job? Episode 2 is coming.';
  const REACTIONS = {
    pass: ['Hmm. I came to complain. Now I have nothing to say.', 'Who did this? Do not tell me it is you.', 'Approved. I am as shocked as you are.', 'Finally. My eyes can rest.'],
    fail: ['My glasses are clean. The problem is the design.', 'I showed it to my goat. The goat walked away.', 'Revision! You know I live for this.', 'Close your eyes. Now open. Still wrong, abi?']
  };
  const reaction = (passed, n) => { const list = REACTIONS[passed ? 'pass' : 'fail']; return list[n % list.length]; };
  const caption = lesson => `I just completed a practice design project: ${lesson.name}, for a sample ${lesson.title.split(': ')[1]} brief.\n\nI'm learning smartphone design at eMac Design Academy, one project at a time.\n\n#GraphicDesign #LearningInPublic #eMacAcademy`;
  const api = { HERO, EPISODE_1, CLIFFHANGER, REACTIONS, reaction, caption };
  if (typeof module !== 'undefined') module.exports = api; else root.Story = api;
})(this);
