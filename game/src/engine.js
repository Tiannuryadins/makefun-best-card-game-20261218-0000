// EMBERFALL LANTERNS — duel engine.
// Pure state transitions: the renderer and the rival AI both read this
// state, and the hint search clones it to simulate every legal play.
// Systems modelled here: counter wheel, weather, combo chains, burn and
// chill status, shield, discard pressure, fatigue, relic passives, and
// the rival's "read" of your most-played suit.

import { CARD_BY_ID, SUITS, WEATHERS, buildDeck, shuffle } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function freshSide(name, face, maxOil) {
  return {
    name, face, oil: maxOil, maxOil, shield: 0,
    sparks: 0, maxSparks: 0, hand: [], deck: [], discard: [],
    burn: 0, chill: 0, chainSuit: null, chain: 0, lastSuit: null,
    lastHit: 0, fatigue: 0, played: { ember: 0, tide: 0, gale: 0, stone: 0 },
    firstEmberFree: false,
  };
}

export function newDuel({ seed = 1, keeper, difficulty, relics = [], playerOil = 30 }) {
  const rng = makeRng(seed);
  const rivalOil = Math.round(keeper.oil * difficulty.rivalOil);
  const bonusOil = relics.includes('oil-flask') ? 6 : 0;
  const state = {
    rng, seed, keeper, difficulty, relics: [...relics],
    round: 1, turn: 'player', over: null,
    weather: WEATHERS[0], weatherRoundsLeft: 2,
    player: freshSide('You, the New Keeper', '🧑‍🚀', playerOil + bonusOil),
    rival: freshSide(keeper.name, keeper.face, rivalOil),
    log: [], lastPlayed: { player: null, rival: null },
    readSuit: null, readStacks: 0, hint: null, banner: null,
  };
  state.player.deck = buildDeck(rng);
  state.rival.deck = buildDeck(rng);
  if (relics.includes('sailcloth')) state.player.shield = 6;
  if (relics.includes('ember-pocket')) state.player.firstEmberFree = true;
  drawCards(state, 'player', 5);
  drawCards(state, 'rival', 5);
  beginTurn(state, 'player');
  log(state, `⚓ ${keeper.name} — ${keeper.title}. “${keeper.taunt}”`);
  log(state, `🌅 ${state.weather.name}: ${state.weather.text}`);
  return state;
}

export function log(state, text) {
  state.log.unshift(text);
  if (state.log.length > 40) state.log.length = 40;
}

export function drawCards(state, who, count) {
  const side = state[who];
  for (let i = 0; i < count; i++) {
    if (side.hand.length >= 8) { log(state, `🖐️ ${side.name}'s hand is full — a card burns away.`); continue; }
    if (side.deck.length === 0) {
      if (side.discard.length === 0) {
        side.fatigue += 1;
        side.oil -= side.fatigue;
        log(state, `🥀 ${side.name} draws from an empty lantern: fatigue ${side.fatigue}.`);
        continue;
      }
      side.deck = shuffle(side.discard, state.rng);
      side.discard = [];
      log(state, `♻️ ${side.name} reshuffles the discard into the deck.`);
    }
    side.hand.push(side.deck.pop());
  }
}

function beginTurn(state, who) {
  const side = state[who];
  // Dawn: burn ticks before anything else, iron wick softens it.
  if (side.burn > 0) {
    let tick = side.burn + (state.weather.id === 'emberfall' ? 1 : 0);
    if (who === 'player' && state.relics.includes('iron-wick')) tick = Math.max(0, tick - 1);
    side.oil -= tick;
    log(state, `🔥 Burn ticks on ${side.name}: −${tick} oil (${Math.max(0, side.oil)} left).`);
    side.burn = Math.max(0, side.burn - 1);
  }
  side.maxSparks = Math.min(8, side.maxSparks + 1);
  side.sparks = side.maxSparks;
  if (who === 'player' && state.round === 1 && state.relics.includes('brass-key')) side.sparks += 1;
  if (side.chill > 0) {
    side.sparks = Math.max(0, side.sparks - side.chill);
    log(state, `🧊 Chill bites ${side.name}: −${side.chill} sparks this turn.`);
    side.chill = 0;
  }
  side.chainSuit = null; side.chain = 0;
  drawCards(state, who, 1);
  if (who === 'player' && state.relics.includes('fog-bell')
      && (state.weather.id === 'fog' || state.weather.id === 'storm')) {
    drawCards(state, who, 1);
    log(state, '🛎️ Fog Bell rings: draw an extra card.');
  }
  checkEnd(state);
}

export function cardCost(state, who, card) {
  if (who === 'player' && card.suit === 'ember' && state.player.firstEmberFree) return 0;
  return card.cost;
}

export function legalPlays(state, who) {
  const side = state[who];
  return side.hand
    .map((id, index) => ({ id, index, card: CARD_BY_ID[id] }))
    .filter(p => cardCost(state, who, p.card) <= side.sparks);
}

// Preview the numbers a play would produce, for card faces and the hint.
export function previewPlay(state, who, card) {
  const foe = state[who === 'player' ? 'rival' : 'player'];
  const me = state[who];
  let hit = card.hit || 0;
  if (card.echo) hit = Math.ceil((me.lastHit || 0) / 2);
  const notes = [];
  if (hit > 0) {
    if (state.weather.favour === card.suit) {
      const bonus = who === 'player' && state.relics.includes('storm-glass') ? 3 : 2;
      hit += bonus; notes.push(`weather +${bonus}`);
    }
    if (state.weather.tax === card.suit && card.suit === 'ember') { hit -= 1; notes.push('weather −1'); }
    if (foe.lastSuit && SUITS[card.suit].beats === foe.lastSuit) {
      const rate = who === 'player' && state.relics.includes('counterweight') ? 0.75 : 0.5;
      hit += Math.ceil(hit * rate);
      notes.push(`COUNTER +${Math.round(rate * 100)}%`);
    }
    if (me.chainSuit === card.suit && me.chain >= 1) {
      const per = who === 'player' && state.relics.includes('chain-link') ? 2 : 1;
      hit += me.chain * per;
      notes.push(`combo chain ×${me.chain + 1}`);
    }
    if (who === 'rival' && state.readSuit === card.suit && state.readStacks > 0) {
      hit += state.readStacks;
      notes.push(`read you: +${state.readStacks}`);
    }
  }
  let ward = card.ward || 0;
  if (ward > 0 && state.weather.id === 'hightide' && card.suit === 'stone') ward = Math.ceil(ward / 2);
  if (ward > 0 && state.weather.id === 'fog' && card.suit === 'stone') ward += 3;
  let mend = card.mend || 0;
  if (mend > 0 && state.weather.id === 'emberfall' && card.suit === 'tide') mend = Math.ceil(mend / 2);
  if (mend > 0 && who === 'player' && state.relics.includes('deep-well')) mend += 2;
  return { hit: Math.max(0, hit), ward, mend, notes };
}

export function playCard(state, who, handIndex) {
  if (state.over) return null;
  const me = state[who];
  const foeWho = who === 'player' ? 'rival' : 'player';
  const foe = state[foeWho];
  const id = me.hand[handIndex];
  if (!id) return null;
  const card = CARD_BY_ID[id];
  const cost = cardCost(state, who, card);
  if (cost > me.sparks) return null;

  me.sparks -= cost;
  me.hand.splice(handIndex, 1);
  me.discard.push(id);
  if (who === 'player' && card.suit === 'ember') me.firstEmberFree = false;
  me.played[card.suit] += 1;

  const pv = previewPlay(state, who, card);
  const parts = [];
  if (pv.hit > 0) {
    const through = Math.max(0, pv.hit - foe.shield);
    const eaten = pv.hit - through;
    foe.shield -= eaten;
    foe.oil -= through;
    me.lastHit = pv.hit;
    parts.push(eaten > 0 ? `hit ${pv.hit} (${eaten} eaten by shield, ${through} through)` : `hit ${pv.hit}`);
  }
  if (pv.ward > 0) { me.shield += pv.ward; parts.push(`ward +${pv.ward}`); }
  if (pv.mend > 0) {
    const healed = Math.min(pv.mend, me.maxOil - me.oil);
    me.oil += healed; parts.push(`mend ${healed}`);
  }
  if (card.burn) { foe.burn += card.burn; parts.push(`burn ${card.burn}`); }
  if (card.chill) { foe.chill += card.chill; parts.push(`chill ${card.chill}`); }
  if (card.self) { me.oil -= card.self; parts.push(`paid ${card.self} oil`); }
  if (card.draw) {
    if (state.weather.id === 'fog' && card.suit === 'gale') parts.push('draw lost in fog');
    else { drawCards(state, who, card.draw); parts.push(`draw ${card.draw}`); }
  }
  if (card.discard) {
    let taken = 0;
    for (let i = 0; i < card.discard && foe.hand.length > 0; i++) {
      const at = Math.floor(state.rng() * foe.hand.length);
      foe.discard.push(foe.hand.splice(at, 1)[0]);
      taken += 1;
    }
    if (taken) parts.push(`rival discards ${taken}`);
  }

  // Combo chain: same suit back-to-back inside one turn.
  if (me.chainSuit === card.suit) me.chain += 1;
  else { me.chainSuit = card.suit; me.chain = 1; }
  me.lastSuit = card.suit;
  state.lastPlayed[who] = { id, notes: pv.notes, hit: pv.hit };

  const counterNote = pv.notes.find(n => n.startsWith('COUNTER'));
  log(state, `${card.art} ${me.name} plays ${card.name} (${SUITS[card.suit].name} ${card.cost}⚡): ${parts.join(', ') || 'a quiet card'}.${counterNote ? ` ⚔️ COUNTER: ${SUITS[card.suit].name} ${SUITS[card.suit].verb} ${SUITS[foe.lastSuit].name}!` : ''}`);
  if (me.chain >= 3) log(state, `⛓️ Combo chain ×${me.chain} for ${me.name}!`);

  if (who === 'player') updateRead(state);
  checkEnd(state);
  return { card, pv };
}

// The rival reads you: after enough plays of one suit it names that suit,
// stacks a bonus on its own cards of the countering suit, and says so.
function updateRead(state) {
  const threshold = state.relics.includes('readers-eye') ? 5 : 3;
  const counts = state.player.played;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (top[1] >= threshold && state.readSuit !== top[0]) {
    state.readSuit = top[0];
    state.readStacks = 1;
    const counter = Object.keys(SUITS).find(s => SUITS[s].beats === top[0]);
    log(state, `👁️ ${state.keeper.name} reads you: “You favour ${SUITS[top[0]].name}. I brought ${SUITS[counter].name}.” Rival ${SUITS[counter].name} cards +1.`);
    state.banner = { icon: '👁️', text: `${state.keeper.name} reads your ${SUITS[top[0]].name} habit!` };
  } else if (state.readSuit && top[0] === state.readSuit) {
    state.readStacks = Math.min(4, 1 + Math.floor((top[1] - threshold) / 2));
  }
}

export function endTurn(state) {
  if (state.over) return;
  if (state.turn === 'player') {
    state.turn = 'rival';
    beginTurn(state, 'rival');
  } else {
    state.turn = 'player';
    state.round += 1;
    state.weatherRoundsLeft -= 1;
    if (state.weatherRoundsLeft <= 0) {
      const next = WEATHERS[Math.floor(state.rng() * WEATHERS.length)];
      state.weather = next;
      state.weatherRoundsLeft = 2;
      log(state, `${next.icon} Weather turns: ${next.name} — ${next.text}`);
      state.banner = { icon: next.icon, text: `${next.name}: ${next.text}` };
    }
    beginTurn(state, 'player');
  }
  checkEnd(state);
}

function checkEnd(state) {
  if (state.over) return;
  if (state.rival.oil <= 0 && state.player.oil > 0) state.over = 'player';
  else if (state.player.oil <= 0) state.over = 'rival';
  if (state.over === 'player') log(state, `🏮 ${state.keeper.name}'s lantern gutters out. The light is yours.`);
  if (state.over === 'rival') log(state, `🌑 Your lantern drowns in the dark. ${state.keeper.name} keeps the coast.`);
}

// Clone for simulation: functions and rng are shared, data is deep-copied.
export function cloneState(state) {
  const copy = JSON.parse(JSON.stringify({
    round: state.round, turn: state.turn, over: state.over,
    weather: state.weather, weatherRoundsLeft: state.weatherRoundsLeft,
    player: state.player, rival: state.rival, log: [],
    lastPlayed: state.lastPlayed, readSuit: state.readSuit,
    readStacks: state.readStacks, relics: state.relics,
  }));
  copy.rng = state.rng;
  copy.keeper = state.keeper;
  copy.difficulty = state.difficulty;
  copy.hint = null; copy.banner = null;
  return copy;
}

// Hint search: simulate every legal play (and ending the turn) on a clone
// and rank by oil swing, shield, status and card advantage.
export function hintSearch(state) {
  const plays = legalPlays(state, 'player');
  const scored = plays.map(p => {
    const sim = cloneState(state);
    const before = sim.player.oil - sim.rival.oil;
    playCard(sim, 'player', p.index);
    let score = (sim.player.oil - sim.rival.oil) - before;
    score += sim.player.shield * 0.4 + sim.rival.burn * 1.2 + sim.rival.chill * 0.8;
    score += (sim.player.hand.length - sim.rival.hand.length) * 0.5;
    if (sim.over === 'player') score += 100;
    const pv = previewPlay(state, 'player', p.card);
    const reasons = [...pv.notes];
    if (pv.hit >= state.rival.oil + state.rival.shield && pv.hit > 0) reasons.push('lethal');
    if (p.card.burn) reasons.push(`burn ${p.card.burn} keeps ticking`);
    if (p.card.chill) reasons.push('chill steals their sparks');
    if (p.card.draw) reasons.push('draws into more options');
    if (pv.ward) reasons.push(`ward ${pv.ward} before their turn`);
    if (pv.mend) reasons.push(`mend ${pv.mend} oil`);
    return { index: p.index, id: p.id, name: p.card.name, score, reasons };
  }).sort((a, b) => b.score - a.score);
  return scored;
}
