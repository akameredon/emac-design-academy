/* Episodes 2-5. Line: [face, speaker, english, prop, pidgin]. Each has one choice and ends in a boss battle. */
(function (root) {
  const E2 = {
    title: 'The Missing Groom', bg: 'linear-gradient(#3b1d4a,#14142b)', boss: 0,
    lines: [
      ['😭', 'Madam Sweet', 'The groom is missing! Three hundred cupcakes, and no wedding!', '🧁🧁🧁', 'Groom don miss! Three hundred cupcake, no wedding!'],
      ['🤔', 'Tobe', 'Madam, a missing groom is bad. But cupcakes can be sold today.', '💡', 'Madam, groom wey miss no good. But we fit sell cupcake today.'],
      ['👩🏾‍🍳', 'Madam Sweet', 'You have until my icing melts. Make me a sales flyer!', '☀️', 'Before my icing melt, do me sales flyer!']
    ],
    choice: [['🎯 Ask her the price first', 'Smart. No price, no sale. Tobe writes it down.'], ['🚀 Start designing at once', 'Tobe designs very fast. He forgets the price. Madam nearly forgets his name.']]
  };
  const E3 = {
    title: 'Generator of Doom', bg: 'linear-gradient(#402a12,#111)', boss: 1,
    lines: [
      ['🧔🏾', 'Mr. Bello', 'My barbing shop is empty. Even flies go to my neighbour.', '💈', 'My barbing shop empty. Even fly dey go my neighbour.'],
      ['😎', 'Tobe', 'Say no more. My phone has twelve percent and full confidence.', '📱', 'No talk again. My phone get twelve percent and full confidence.'],
      ['😱', 'Narrator', 'Then the light went off, the generator coughed, and Oga Revision walked in with a torch.', '🔦', 'Na so light go, gen cough, Oga Revision enter with torchlight.']
    ],
    choice: [['🔋 Borrow a power bank', 'The power bank belongs to Oga Revision. So does the interest.'], ['🌙 Lower screen brightness', 'Battery saved. Now Tobe designs by faith.']]
  };
  const E4 = {
    title: 'The Copycat', bg: 'linear-gradient(#0f3d3e,#0b0b16)', boss: 2,
    lines: [
      ['🕵🏾', 'Tobe', 'Wait. That flyer across the road looks exactly like mine!', '👀', 'Wait o. That flyer for road resemble my own!'],
      ['😏', 'Copy Kunle', 'Great minds think alike. Mine just thinks after yours.', '🖨️', 'Great mind dey think alike. My own dey think after your own.'],
      ['👨🏾‍🏫', 'Uncle Pixel', 'Anyone can copy one flyer. Nobody can copy what you understand. Design a better one.', '🧠', 'Person fit copy one flyer. E no fit copy wetin you sabi. Do better one.']
    ],
    choice: [['🗣️ Shout at Kunle', 'Kunle records it and posts it. It gets more views than the flyer.'], ['🤫 Improve your own work', 'Tobe says nothing. That worries Kunle more.']]
  };
  const E5 = {
    title: 'The Final Revision', bg: 'linear-gradient(#5a0f1f,#0b0b16)', boss: 3,
    lines: [
      ['🧐', 'Oga Revision', 'My own daughter is opening a shop. I need a design. I have rejected nine designers.', '9️⃣❌', 'My pikin wan open shop. I need design. I don reject nine designer.'],
      ['😨', 'Tobe', 'Nine? Does the tenth one get a chair, or a stretcher?', '🪑', 'Nine? Number ten go collect chair abi stretcher?'],
      ['🥹', 'Oga Revision', 'Get it right, and I will say a word I have never said.', '🤐', 'Do am well, I go talk one word wey I never talk.']
    ],
    choice: [['📝 Read the brief twice', 'Oga watches him read. His eyebrow moves. Nobody has seen that before.'], ['🙏🏾 Pray, then design', 'Good. Now open your eyes and read the brief.']]
  };
  const EPISODE_1_PCM = ['Dis na Tobe. Him phone crack, battery two percent, but him dream big.', 'Him pocket empty sotey lint sef don relocate.', 'Tobe! My cake shop need flyer. Wedding planner dey come see am today.', 'Madam, relax. I be professional. I start yesterday.', 'He put grey word on top grey background. Then e send am, with confidence.', 'Who off light? I no see cake, price, or your future.', 'Planner don reach door. Battery one percent. Abeg help me!'];
  const api = { LATER: [E2, E3, E4, E5], EPISODE_1_PCM };
  if (typeof module !== 'undefined') module.exports = api; else root.Season = api;
})(this);
