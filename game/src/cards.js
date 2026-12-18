// EMBERFALL LANTERNS — the 28-card catalogue.
// Four suits on a counter wheel: Tide douses Ember, Ember cracks Stone,
// Stone breaks Gale, Gale scatters Tide. Every suit also bends a rule:
// Ember leaves burn, Tide chills energy and heals oil, Gale draws and
// discards, Stone raises shield. Rarity: spark < lantern < beacon.

export const SUITS = {
  ember: { name: 'Ember', glyph: '✦', color: '#ff8a3d', deep: '#7a2d0e', beats: 'stone',
           verb: 'cracks', rule: 'Ember cards leave Burn: 2 oil lost at dawn.' },
  tide:  { name: 'Tide', glyph: '≈', color: '#3dc6ff', deep: '#0e3a5c', beats: 'ember',
           verb: 'douses', rule: 'Tide cards Chill: rival loses 1 spark next turn.' },
  gale:  { name: 'Gale', glyph: '≋', color: '#9fe870', deep: '#2c5216', beats: 'tide',
           verb: 'scatters', rule: 'Gale cards draw, discard and steal tempo.' },
  stone: { name: 'Stone', glyph: '◆', color: '#c9b18c', deep: '#54432a', beats: 'gale',
           verb: 'breaks', rule: 'Stone cards raise Shield that eats damage.' },
};

export const COUNTER_BONUS = 0.5; // +50% when your suit beats their last suit

// cost = sparks, hit = oil damage, ward = shield gained, mend = oil healed,
// draw = cards drawn, burn/chill = status stacks, self = oil you pay,
// echo = repeat last card's hit at half, drain = heal equal to damage dealt.
export const CARDS = [
  // ---- EMBER: burn and burst, paid for in your own oil ----
  { id:'cinder-moth', suit:'ember', name:'Cinder Moth', cost:1, hit:3, burn:1, rarity:'spark',
    art:'🦋', text:'Hit 3. Burn 1.', flavour:'It only ever flies toward somebody else\'s light.' },
  { id:'lamp-oil-splash', suit:'ember', name:'Lamp-Oil Splash', cost:1, hit:2, burn:2, rarity:'spark',
    art:'🪔', text:'Hit 2. Burn 2.', flavour:'A keeper\'s oldest argument.' },
  { id:'wick-trimmer', suit:'ember', name:'Wick Trimmer', cost:2, hit:5, rarity:'spark',
    art:'✂️', text:'Hit 5.', flavour:'Shorter wick, sharper flame.' },
  { id:'ember-fox', suit:'ember', name:'Ember Fox', cost:3, hit:6, draw:1, rarity:'lantern',
    art:'🦊', text:'Hit 6. Draw 1.', flavour:'It steals sparks and leaves pawprints of ash.' },
  { id:'signal-flare', suit:'ember', name:'Signal Flare', cost:2, hit:4, burn:1, self:2, rarity:'lantern',
    art:'🎆', text:'Hit 4. Burn 1. Lose 2 oil.', flavour:'Every ship for miles now knows where you stand.' },
  { id:'phoenix-wick', suit:'ember', name:'Phoenix Wick', cost:4, hit:8, mend:3, rarity:'lantern',
    art:'🔥', text:'Hit 8. Mend 3 oil.', flavour:'The flame that refuses its own funeral.' },
  { id:'first-lantern', suit:'ember', name:'The First Lantern', cost:6, hit:12, burn:3, rarity:'beacon',
    art:'🏮', text:'Hit 12. Burn 3.', flavour:'Lit before the harbour had a name.' },

  // ---- TIDE: chill, mend, and slow drowning ----
  { id:'bucket-brigade', suit:'tide', name:'Bucket Brigade', cost:1, hit:2, mend:2, rarity:'spark',
    art:'🪣', text:'Hit 2. Mend 2 oil.', flavour:'Six keepers, one bucket, no questions.' },
  { id:'cold-snap', suit:'tide', name:'Cold Snap', cost:1, hit:3, chill:1, rarity:'spark',
    art:'🧊', text:'Hit 3. Chill 1.', flavour:'The flame leans away from the wind off the water.' },
  { id:'undertow', suit:'tide', name:'Undertow', cost:2, hit:5, chill:1, rarity:'spark',
    art:'🌊', text:'Hit 5. Chill 1.', flavour:'It does not pull you under. It persuades.' },
  { id:'tide-reader', suit:'tide', name:'Tide Reader', cost:2, hit:3, draw:2, rarity:'lantern',
    art:'🐚', text:'Hit 3. Draw 2.', flavour:'She hears tomorrow in a shell and charges by the hour.' },
  { id:'drowned-bell', suit:'tide', name:'Drowned Bell', cost:3, hit:7, chill:2, rarity:'lantern',
    art:'🔔', text:'Hit 7. Chill 2.', flavour:'It still rings, once, for every ship it failed.' },
  { id:'moonpool', suit:'tide', name:'Moonpool', cost:3, mend:8, draw:1, rarity:'lantern',
    art:'🌕', text:'Mend 8 oil. Draw 1.', flavour:'Drink deep; the moon does not keep accounts.' },
  { id:'the-long-ebb', suit:'tide', name:'The Long Ebb', cost:6, hit:11, chill:2, mend:4, rarity:'beacon',
    art:'🌌', text:'Hit 11. Chill 2. Mend 4.', flavour:'Everything the sea lent, it takes back with interest.' },

  // ---- GALE: tempo, draw, discard, echo ----
  { id:'gust', suit:'gale', name:'Harbour Gust', cost:0, hit:2, rarity:'spark',
    art:'💨', text:'Hit 2. Free.', flavour:'The harbour exhales and somebody\'s hat is gone.' },
  { id:'paper-kite', suit:'gale', name:'Paper Kite', cost:1, hit:2, draw:1, rarity:'spark',
    art:'🪁', text:'Hit 2. Draw 1.', flavour:'Flown by children, feared by candles.' },
  { id:'crosswind', suit:'gale', name:'Crosswind', cost:2, hit:5, discard:1, rarity:'spark',
    art:'🌬️', text:'Hit 5. Rival discards 1.', flavour:'It takes the card they were saving for later.' },
  { id:'storm-petrel', suit:'gale', name:'Storm Petrel', cost:3, hit:6, draw:1, discard:1, rarity:'lantern',
    art:'🐦', text:'Hit 6. Draw 1. Rival discards 1.', flavour:'Small bird, enormous weather report.' },
  { id:'echo-gale', suit:'gale', name:'Echo Gale', cost:2, echo:true, rarity:'lantern',
    art:'🌀', text:'Repeat your last hit at half strength.', flavour:'The cliff says it back, slightly louder.' },
  { id:'squall-line', suit:'gale', name:'Squall Line', cost:4, hit:9, discard:1, rarity:'lantern',
    art:'⛈️', text:'Hit 9. Rival discards 1.', flavour:'A wall of weather with your name on the deed.' },
  { id:'the-ninth-wind', suit:'gale', name:'The Ninth Wind', cost:6, hit:10, draw:2, discard:2, rarity:'beacon',
    art:'🌪️', text:'Hit 10. Draw 2. Rival discards 2.', flavour:'Eight winds have names. This one has a reputation.' },

  // ---- STONE: shield, patience, and the wall that hits back ----
  { id:'breakwater', suit:'stone', name:'Breakwater', cost:1, ward:5, rarity:'spark',
    art:'🧱', text:'Ward 5 shield.', flavour:'Built to be hit so the harbour does not have to be.' },
  { id:'cobble-toss', suit:'stone', name:'Cobble Toss', cost:1, hit:3, ward:2, rarity:'spark',
    art:'🪨', text:'Hit 3. Ward 2.', flavour:'Undignified. Effective.' },
  { id:'keeper-wall', suit:'stone', name:'Keeper\'s Wall', cost:2, ward:8, rarity:'spark',
    art:'🏰', text:'Ward 8 shield.', flavour:'Every keeper adds one stone and one secret.' },
  { id:'anchor-drop', suit:'stone', name:'Anchor Drop', cost:3, hit:7, ward:3, rarity:'lantern',
    art:'⚓', text:'Hit 7. Ward 3.', flavour:'Gravity, weaponised by sailors.' },
  { id:'granite-turtle', suit:'stone', name:'Granite Turtle', cost:3, hit:4, ward:7, mend:2, rarity:'lantern',
    art:'🐢', text:'Hit 4. Ward 7. Mend 2.', flavour:'It has outlived four lighthouses and counting.' },
  { id:'lighthouse-foundation', suit:'stone', name:'Foundation Stone', cost:4, ward:12, draw:1, rarity:'lantern',
    art:'🗼', text:'Ward 12. Draw 1.', flavour:'Laid by a keeper who never saw the light it holds.' },
  { id:'the-standing-stone', suit:'stone', name:'The Standing Stone', cost:6, hit:9, ward:10, rarity:'beacon',
    art:'🗿', text:'Hit 9. Ward 10.', flavour:'Older than the coast. Patient as geology.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// A 30-card deck: sparks in pairs, lanterns in pairs, one beacon per suit
// shuffled in by weight — both keepers draw from the same honest recipe.
export function buildDeck(rng) {
  const deck = [];
  for (const card of CARDS) {
    const copies = card.rarity === 'beacon' ? 1 : 2;
    for (let i = 0; i < copies; i++) deck.push(card.id);
  }
  // 24 pairs + 4 beacons = 52 is a full shoe; trim to a 30-card duel deck
  // keeping every beacon and a spread of the rest.
  const beacons = deck.filter(id => CARD_BY_ID[id].rarity === 'beacon');
  const rest = shuffle(deck.filter(id => CARD_BY_ID[id].rarity !== 'beacon'), rng);
  return shuffle([...beacons, ...rest.slice(0, 26)], rng);
}

export function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Weather over the harbour, rotating every two rounds. Each sky favours
// one suit and taxes another, so the table itself is a moving opponent.
export const WEATHERS = [
  { id:'calm', name:'Calm Glass', icon:'🌅', favour:null, tax:null,
    text:'No wind, no swell. Honest cards only.' },
  { id:'storm', name:'Storm Front', icon:'⛈️', favour:'gale', tax:'ember',
    text:'Gale hits +2. Ember hits −1.' },
  { id:'hightide', name:'High Tide', icon:'🌊', favour:'tide', tax:'stone',
    text:'Tide hits +2. Stone ward halved.' },
  { id:'emberfall', name:'Emberfall', icon:'🌋', favour:'ember', tax:'tide',
    text:'Ember hits +2 and burn ticks +1. Tide mend halved.' },
  { id:'fog', name:'Lantern Fog', icon:'🌫️', favour:'stone', tax:'gale',
    text:'Stone ward +3. Gale draw effects fail in the fog.' },
];

// Campaign: eight rival keepers up the coast, each with a suit bias the
// player can read before the duel — and a personality that talks.
export const KEEPERS = [
  { name:'Pell the Apprentice', face:'🧑‍🎨', suit:'gale', oil:24, skill:0.25,
    taunt:'I polished this lens myself. Mostly.', title:'Keeper of the First Post' },
  { name:'Widow Bram', face:'👵', suit:'stone', oil:28, skill:0.35,
    taunt:'Forty years I have kept this light. Sit down.', title:'Keeper of Breakwater Row' },
  { name:'Captain Ilo', face:'🧔', suit:'tide', oil:30, skill:0.45,
    taunt:'The sea lends me cards and I never repay.', title:'Keeper of the Drowned Bell' },
  { name:'Sister Vex', face:'🧕', suit:'ember', oil:32, skill:0.55,
    taunt:'Your lantern smokes, child. Let me fix it.', title:'Keeper of the Ember Chapel' },
  { name:'The Cartographer', face:'🗺️', suit:'gale', oil:34, skill:0.62,
    taunt:'I have mapped every way you lose. Page one:', title:'Keeper of the Ninth Wind' },
  { name:'Old Man Tern', face:'👴', suit:'tide', oil:36, skill:0.7,
    taunt:'Read the water, not the cards. Too late.', title:'Keeper of the Long Ebb' },
  { name:'Marshal Quill', face:'🎩', suit:'stone', oil:38, skill:0.8,
    taunt:'Discipline. Stone. Patience. Then the anchor.', title:'Keeper of the Standing Stone' },
  { name:'The First Keeper', face:'👑', suit:'ember', oil:44, skill:0.92,
    taunt:'I lit the first lantern. Yours is a candle.', title:'Keeper of All Eight Lights' },
];

// Relic boons drafted after each campaign win: 12 passives that stack.
export const RELICS = [
  { id:'brass-key', icon:'🗝️', name:'Brass Key', text:'Start each duel with +1 spark.' },
  { id:'oil-flask', icon:'🧴', name:'Oil Flask', text:'+6 max oil, mend 6 now.' },
  { id:'storm-glass', icon:'🔮', name:'Storm Glass', text:'Weather favour bonus is +3 instead of +2.' },
  { id:'counterweight', icon:'⚖️', name:'Counterweight', text:'Counter hits deal +75% instead of +50%.' },
  { id:'chain-link', icon:'⛓️', name:'Chain Link', text:'Combo chains add +2 per link instead of +1.' },
  { id:'fog-bell', icon:'🛎️', name:'Fog Bell', text:'Draw an extra card each turn in fog or storm.' },
  { id:'tide-chart', icon:'🧭', name:'Tide Chart', text:'Hint search also reveals the rival\'s best reply.' },
  { id:'iron-wick', icon:'🕯️', name:'Iron Wick', text:'Burn on you ticks for 1 less (min 0).' },
  { id:'sailcloth', icon:'⛵', name:'Sailcloth Cloak', text:'Start each duel with 6 shield.' },
  { id:'ember-pocket', icon:'🧤', name:'Ember Pocket', text:'Your first Ember card each duel costs 0.' },
  { id:'deep-well', icon:'🕳️', name:'Deep Well', text:'Mend effects heal +2 extra oil.' },
  { id:'readers-eye', icon:'👁️', name:'Reader\'s Eye', text:'The rival needs 5 same-suit plays to read you, not 3.' },
];

export const DIFFICULTIES = [
  { id:'calm', name:'Calm Sea', icon:'🌅', rivalOil:0.9, rivalSkill:-0.15,
    text:'A gentle first night on the coast.' },
  { id:'storm', name:'Storm Watch', icon:'⛈️', rivalOil:1.0, rivalSkill:0,
    text:'The intended duel. The rival reads you.' },
  { id:'tempest', name:'Tempest', icon:'🌪️', rivalOil:1.2, rivalSkill:0.12,
    text:'For keepers who enjoy being read like a chart.' },
];
