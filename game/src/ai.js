// EMBERFALL LANTERNS — the rival keeper.
// The AI scores every legal play the way the hint search does, then bends
// the choice by personality: suit bias, skill (how often it takes the best
// line), counter-wheel awareness, weather timing, and the "read" — once it
// has named your favourite suit it hoards the countering suit and leads
// with it. It talks, too: every keeper has lines for counters, chains,
// low oil and the read.

import { SUITS } from './cards.js';
import { legalPlays, playCard, previewPlay, cloneState, log } from './engine.js';

export const LINES = {
  counter: [
    'Countered. The wheel turns for me.',
    'You walked into the wheel, keeper.',
    'That suit was a confession.',
  ],
  chain: [
    'A chain! Watch a professional link them.',
    'One, two, three — the coast applauds.',
  ],
  lowOil: [
    'My flame leans… but it leans toward you.',
    'Oil is a rumour. Light is a decision.',
  ],
  playerLow: [
    'Your lantern is coughing, child.',
    'I can hear your wick drowning.',
  ],
  weather: [
    'The sky fights on my side tonight.',
    'Feel that? The harbour has chosen.',
  ],
  idle: [
    'The tide keeps my secrets.',
    'Every keeper before you polished this same lens.',
    'Ships are watching. Do not embarrass the coast.',
  ],
};

function scorePlay(state, play) {
  const sim = cloneState(state);
  const before = sim.rival.oil - sim.player.oil;
  playCard(sim, 'rival', play.index);
  let score = (sim.rival.oil - sim.player.oil) - before;
  score += sim.rival.shield * 0.45 + sim.player.burn * 1.3 + sim.player.chill * 0.9;
  score += (sim.rival.hand.length - sim.player.hand.length) * 0.5;
  if (sim.over === 'rival') score += 100;
  if (sim.over === 'player') score -= 100;
  return score;
}

export function rivalTurn(state) {
  const keeper = state.keeper;
  const skill = Math.max(0.05, Math.min(0.98, keeper.skill + state.difficulty.rivalSkill));
  const counterSuit = state.readSuit
    ? Object.keys(SUITS).find(s => SUITS[s].beats === state.readSuit)
    : null;
  const played = [];
  let guard = 0;
  while (!state.over && guard++ < 12) {
    const plays = legalPlays(state, 'rival');
    if (plays.length === 0) break;
    const ranked = plays.map(p => {
      let score = scorePlay(state, p);
      const pv = previewPlay(state, 'rival', p.card);
      if (p.card.suit === keeper.suit) score += 0.6;               // personality
      if (counterSuit && p.card.suit === counterSuit) score += 1.4; // the read
      if (pv.notes.some(n => n.startsWith('COUNTER'))) score += 1.2;
      if (state.weather.favour === p.card.suit) score += 0.8;       // weather timing
      if (state.rival.chainSuit === p.card.suit) score += 0.7;      // chain building
      if (p.card.cost === 0) score += 0.3;
      return { ...p, score, pv };
    }).sort((a, b) => b.score - a.score);

    // Skill = probability of taking the best line; otherwise a near miss.
    let pick = ranked[0];
    if (state.rng() > skill && ranked.length > 1) {
      pick = ranked[Math.min(ranked.length - 1, 1 + Math.floor(state.rng() * 2))];
    }
    // A keeper with no good play keeps sparks rather than wasting a beacon.
    if (pick.score < 0.4 && pick.card.rarity === 'beacon' && state.rival.oil > 10) break;
    const result = playCard(state, 'rival', pick.index);
    if (!result) break;
    played.push(result);
    maybeTalk(state, result);
  }
  return played;
}

function maybeTalk(state, result) {
  const keeper = state.keeper;
  const roll = state.rng();
  let pool = null;
  if (result.pv.notes.some(n => n.startsWith('COUNTER'))) pool = LINES.counter;
  else if (state.rival.chain >= 3) pool = LINES.chain;
  else if (state.rival.oil <= 8) pool = LINES.lowOil;
  else if (state.player.oil <= 8) pool = LINES.playerLow;
  else if (state.weather.favour === result.card.suit) pool = LINES.weather;
  else if (roll < 0.12) pool = LINES.idle;
  if (pool && roll < 0.75) {
    log(state, `💬 ${keeper.name}: “${pool[Math.floor(state.rng() * pool.length)]}”`);
  }
}
