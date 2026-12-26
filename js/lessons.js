/* 500 lessons = 25 design skills x 20 client types. One source for lessons, projects and tests. */
(function (root) {
  // key: [icon, choices]. The first choice is the "weak" default.
  const CONTROLS = {
    bg: ['🖼️', ['grey', 'dark', 'light']],
    head: ['🔠', ['small', 'big', 'huge']],
    align: ['↔️', ['mixed', 'left', 'center', 'right']],
    gap: ['↕️', ['tight', 'airy']],
    accent: ['🎨', ['grey', 'gold', 'green', 'red']],
    weight: ['🅱️', ['thin', 'bold']],
    caps: ['Aa', ['normal', 'UPPER']],
    button: ['👆', ['plain', 'button']],
    margin: ['🔲', ['edge', 'safe']],
    photo: ['📷', ['none', 'small', 'big']],
    extra: ['🧹', ['crowded', 'clean']],
    order: ['🔀', ['action top', 'action bottom']]
  };
  // [icon, name, problem, fix, reason, target]
  const SKILLS = [
    ['🌗','Dark contrast','the words fade into the background','use a dark background with a bright accent','strong contrast is seen first',{bg:'dark',accent:'gold'}],
    ['☀️','Light and clean','a dull background makes the offer look old','use a light background and a strong red accent','light designs feel fresh and open',{bg:'light',accent:'red'}],
    ['🔠','Big headline','every word is fighting for attention','make the headline the biggest thing','the eye needs one place to start',{head:'huge'}],
    ['🎯','Centre line','the pieces do not line up','put everything on the centre line','alignment makes a design look planned',{align:'center'}],
    ['⬅️','Left edge','the lines start in different places','line the text up on the left edge','a shared edge is easy to read',{align:'left',margin:'safe'}],
    ['➡️','Right edge','the layout has no direction','line the text up on the right edge','one firm edge holds a design together',{align:'right',margin:'safe'}],
    ['🫁','Breathing space','everything is squeezed together','add space between the items','space helps each message stand alone',{gap:'airy'}],
    ['🔲','Safe margins','the words touch the edge and can be cut off','keep a safe margin all round','printing and cropping will not eat your text',{margin:'safe'}],
    ['🅱️','Bold type','thin letters disappear on a small screen','use bold letters','people read flyers on small phones',{weight:'bold'}],
    ['📣','Capital headline','the headline sounds quiet','put the short headline in capitals','a few capital words feel like a shout',{caps:'UPPER',head:'big'}],
    ['👆','Call to action','people do not know what to do next','turn the action into a button','a clear button invites a response',{button:'button',accent:'green'}],
    ['🔀','Reading order','the action comes before the offer','move the action to the bottom','people read the offer and then act',{order:'action bottom'}],
    ['📷','Hero picture','there is nothing to show the product','add one big picture','a picture tells the story quickly',{photo:'big'}],
    ['🖼️','Small picture','the message needs help but not a takeover','add a small supporting picture','the words stay in charge',{photo:'small',head:'big'}],
    ['🧹','Remove clutter','extra stickers distract the eye','remove what does not help','less noise means a clearer offer',{extra:'clean'}],
    ['💛','Gold for value','the offer does not feel special','use a gold accent on a dark background','gold on dark suggests quality',{accent:'gold',bg:'dark',weight:'bold'}],
    ['💚','Green for go','the design does not invite action','use a green button','green often reads as go',{accent:'green',button:'button'}],
    ['❤️','Red for urgency','a limited offer looks ordinary','use a red accent with a big headline','red pulls the eye to urgent news',{accent:'red',head:'huge'}],
    ['📱','Status post','the post is hard to read on a phone status','use a huge bold headline with safe margins','status viewers only glance for a moment',{head:'huge',weight:'bold',margin:'safe'}],
    ['🖨️','Print flyer','the flyer will look busy on paper','use a light background, safe margins and no clutter','clean light designs print clearly',{bg:'light',margin:'safe',extra:'clean'}],
    ['🏷️','Product label','the product name is lost on the shelf','centre a bold capital name','a buyer scans a shelf very fast',{align:'center',caps:'UPPER',weight:'bold'}],
    ['🎉','Event poster','the event does not feel exciting','use a dark background, a huge headline and space','guests must catch the event from far away',{bg:'dark',head:'huge',gap:'airy'}],
    ['🛒','Sales post','the picture and the order button are missing','show a big picture and a button','buyers want to see it and then order',{photo:'big',button:'button'}],
    ['🤫','Quiet luxury','too much is shouting at once','use a clean, airy layout with a small picture','calm space can feel expensive',{extra:'clean',gap:'airy',photo:'small'}],
    ['✅','Final check','the design is not ready to send','clean it, add margins and put the action last','checking before sending builds client trust',{extra:'clean',margin:'safe',order:'action bottom'}]
  ];
  // [icon, business, headline, detail, action]
  const CLIENTS = [
    ['🍰','cake shop','Fresh Cakes','Birthdays and weddings','Order now'],
    ['✂️','barber','Sharp Cuts','Open all week','Book a chair'],
    ['👗','fashion designer','New Styles','Made to measure','Get measured'],
    ['⛪','church programme','Thanksgiving','Sunday 9am','Join us'],
    ['🎓','school','Admissions Open','Nursery to secondary','Enrol today'],
    ['🍲','food vendor','Hot Jollof','Lunch delivered','Order now'],
    ['📱','phone repairer','Phone Repairs','Screens and batteries','Visit us'],
    ['💄','makeup artist','Bridal Glam','Home service','Book a date'],
    ['🚗','car wash','Sparkle Wash','Inside and out','Drive in'],
    ['🏠','estate agent','Flats to Let','Inspection daily','Call today'],
    ['🥚','egg seller','Farm Eggs','Crates available','Order a crate'],
    ['🛢️','red oil seller','Pure Red Oil','Litres and kegs','Buy now'],
    ['💊','pharmacy','We Are Open','Ask our pharmacist','Walk in'],
    ['🏋️','gym','Get Active','Morning classes','Start now'],
    ['📸','photographer','Photo Day','Studio and outdoor','Book a slot'],
    ['🧵','tailoring school','Learn to Sew','Weekend classes','Register'],
    ['🚚','delivery service','Fast Delivery','Across town','Send a parcel'],
    ['🖥️','computer centre','Learn Computing','Beginners welcome','Sign up'],
    ['🎂','event planner','Party Planning','Big and small events','Plan with us'],
    ['🧴','skincare brand','Glow Lotion','For everyday care','Shop now']
  ];
  const DEFAULTS = Object.fromEntries(Object.entries(CONTROLS).map(([k, v]) => [k, v[1][0]]));

  // A tidy design. Each lesson weakens only the settings it teaches.
  const TIDY = { bg: 'dark', head: 'big', align: 'center', gap: 'airy', accent: 'gold', weight: 'bold', caps: 'normal',
    button: 'button', margin: 'safe', photo: 'small', extra: 'clean', order: 'action bottom' };
  const startState = lesson => ({ ...TIDY, ...Object.fromEntries(Object.keys(lesson.target).map(k => [k, DEFAULTS[k]])) });

  const lessons = [];
  CLIENTS.forEach((c, ci) => SKILLS.forEach((s, si) => {
    const [icon, name, problem, fix, reason, target] = s;
    lessons.push({
      id: ci * SKILLS.length + si, client: ci, skill: si, icon, name,
      title: `${name}: ${c[1]}`,
      content: { emoji: c[0], headline: c[2], detail: c[3], action: c[4] },
      voice: [
        `Here is a design for a ${c[1]}. Look closely: ${problem}.`,
        `To fix it, ${fix}.`,
        `Now ${c[2]} works better, because ${reason}. Your turn.`
      ],
      target
    });
  }));

  // What the screen shows during scene 0, 1 and 2.
  function sceneState(lesson, i) {
    const keys = Object.keys(lesson.target);
    const applied = i === 0 ? 0 : i === 1 ? 1 : keys.length;
    const state = startState(lesson);
    keys.slice(0, applied).forEach(k => { state[k] = lesson.target[k]; });
    return state;
  }
  const check = (lesson, state) => Object.entries(lesson.target).map(([key, want]) => ({ key, ok: state[key] === want }));

  // Money moves only when a real client has paid. Amounts in whole naira.
  function split(clientPaid, feePercent, approved) {
    if (!(clientPaid > 0) || !(approved > 0)) return { platform: 0, each: 0 };
    const each = Math.floor(clientPaid * (100 - feePercent) / 100 / approved);
    return { platform: clientPaid - each * approved, each };
  }

  const api = { CONTROLS, SKILLS, CLIENTS, DEFAULTS, lessons, startState, sceneState, check, split, ENTRY_FEE: 1000, PROJECTS_TO_UNLOCK: 50 };
  if (typeof module !== 'undefined') module.exports = api; else root.Academy = api;
})(this);
