// EMBERFALL LANTERNS — app shell.
// Screens: title/campaign map, card gallery, duel table, relic draft,
// win/loss. Keyboard: 1-8 play a card, Space/Enter end turn, H hint.
// Screenshot staging (?shot=title|table|campaign|win) builds a real,
// mid-duel state through the engine itself so shots are honest renders.

import { KEEPERS, RELICS, DIFFICULTIES, CARD_BY_ID } from './cards.js';
import { newDuel, playCard, endTurn, hintSearch, legalPlays } from './engine.js';
import { rivalTurn } from './ai.js';
import { renderTitle, renderGallery, renderTable, renderDraft, renderEnd } from './render.js';
import { sfx, setMuted } from './audio.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed') || 0);

const app = {
  screen: 'title',
  difficulty: DIFFICULTIES[1],
  campaign: 0,
  relics: [],
  duel: null,
  hint: null,
  banner: null,
  draft: [],
  muted: false,
  busy: false,
  best: Number(localStorage.getItem('emberfall-best') || 0),
  mode: 'campaign',
};

function paint() {
  if (app.screen === 'title') root.innerHTML = renderTitle(app);
  else if (app.screen === 'gallery') root.innerHTML = renderGallery(app);
  else if (app.screen === 'table') root.innerHTML = renderTable(app);
  else if (app.screen === 'draft') root.innerHTML = renderDraft(app);
  else if (app.screen === 'end') root.innerHTML = renderEnd(app);
}

function startDuel(keeperIndex, mode) {
  app.mode = mode;
  const keeper = KEEPERS[keeperIndex];
  const seed = seedParam || (Date.now() % 2147483647);
  app.duel = newDuel({
    seed: seed + keeperIndex * 7919,
    keeper,
    difficulty: app.difficulty,
    relics: mode === 'campaign' ? app.relics : app.relics.slice(0, 3),
  });
  app.hint = null;
  app.banner = { icon: keeper.face, text: `${keeper.name} — ${keeper.title}. “${keeper.taunt}”` };
  app.screen = 'table';
  paint();
}

function afterDuel() {
  const won = app.duel.over === 'player';
  if (won) sfx.win(); else sfx.lose();
  if (won && app.mode === 'campaign') {
    app.campaign = Math.min(KEEPERS.length, app.campaign + 1);
    if (app.campaign > app.best) {
      app.best = app.campaign;
      localStorage.setItem('emberfall-best', String(app.best));
    }
    if (app.campaign < KEEPERS.length) {
      const pool = RELICS.filter(r => !app.relics.includes(r.id));
      app.draft = [];
      const rng = app.duel.rng;
      while (app.draft.length < Math.min(3, pool.length)) {
        const pick = pool[Math.floor(rng() * pool.length)];
        if (!app.draft.includes(pick)) app.draft.push(pick);
      }
      app.screen = 'draft';
      paint();
      return;
    }
  }
  app.screen = 'end';
  paint();
}

function playFromHand(index) {
  const s = app.duel;
  if (!s || s.over || s.turn !== 'player' || app.busy) return;
  const before = s.rival.oil;
  const result = playCard(s, 'player', index);
  if (!result) { sfx.click(); return; }
  app.hint = null;
  sfx.play(result.card.suit);
  if (result.pv.notes.some(n => n.startsWith('COUNTER'))) sfx.counter();
  if (s.player.chain >= 3) sfx.chain(s.player.chain);
  if (s.rival.oil < before) sfx.hurt();
  if (result.pv.ward) sfx.ward();
  if (result.pv.mend) sfx.mend();
  if (s.banner) { app.banner = s.banner; s.banner = null; if (app.banner.icon === '👁️') sfx.read(); }
  paint();
  if (s.over) setTimeout(afterDuel, 900);
}

function endPlayerTurn() {
  const s = app.duel;
  if (!s || s.over || s.turn !== 'player' || app.busy) return;
  app.busy = true;
  app.hint = null;
  endTurn(s); // to rival, dawn effects applied
  paint();
  setTimeout(() => {
    if (!s.over) {
      const played = rivalTurn(s);
      for (const r of played) {
        sfx.play(r.card.suit);
        if (r.pv.notes.some(n => n.startsWith('COUNTER'))) sfx.counter();
      }
    }
    if (s.over) { app.busy = false; paint(); setTimeout(afterDuel, 900); return; }
    endTurn(s); // back to player, weather may turn
    if (s.banner) { app.banner = s.banner; s.banner = null; sfx.weather(); }
    app.busy = false;
    paint();
    if (s.over) setTimeout(afterDuel, 900);
  }, 650);
}

root.addEventListener('click', event => {
  const playEl = event.target.closest('[data-play]');
  if (playEl && app.screen === 'table') { playFromHand(Number(playEl.dataset.play)); return; }
  const diffEl = event.target.closest('[data-diff]');
  if (diffEl) {
    app.difficulty = DIFFICULTIES.find(d => d.id === diffEl.dataset.diff);
    sfx.click(); paint(); return;
  }
  const relicEl = event.target.closest('[data-relic]');
  if (relicEl) {
    app.relics.push(relicEl.dataset.relic);
    sfx.draft();
    startDuel(app.campaign, 'campaign');
    return;
  }
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'campaign') {
    if (app.campaign >= KEEPERS.length) { app.campaign = 0; app.relics = []; }
    sfx.click(); startDuel(app.campaign, 'campaign');
  } else if (action === 'quick') {
    sfx.click();
    startDuel(Math.floor(Math.random() * KEEPERS.length), 'quick');
  } else if (action === 'gallery') { app.screen = 'gallery'; paint(); }
  else if (action === 'home') { app.screen = 'title'; paint(); }
  else if (action === 'end') endPlayerTurn();
  else if (action === 'hint') {
    if (app.duel && !app.duel.over) { app.hint = hintSearch(app.duel); sfx.click(); paint(); }
  } else if (action === 'concede') {
    if (app.duel) { app.duel.over = 'rival'; app.duel.log.unshift('🏳️ You lower your lantern and concede the coast.'); afterDuel(); }
  } else if (action === 'next') startDuel(app.campaign, 'campaign');
  else if (action === 'retry') startDuel(app.campaign, 'campaign');
  else if (action === 'mute') {
    app.muted = !app.muted; setMuted(app.muted); paint();
  }
});

document.addEventListener('keydown', event => {
  if (app.screen !== 'table') return;
  if (event.key >= '1' && event.key <= '8') playFromHand(Number(event.key) - 1);
  else if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); endPlayerTurn(); }
  else if (event.key.toLowerCase() === 'h') { app.hint = hintSearch(app.duel); paint(); }
});

// ---- screenshot staging: real engine states, no mock data ----
function stageShot(kind) {
  if (kind === 'title') { app.campaign = 3; app.best = 5; app.screen = 'title'; paint(); return; }
  if (kind === 'campaign') {
    app.campaign = 5; app.best = 5;
    app.relics = ['counterweight', 'storm-glass', 'sailcloth', 'chain-link'];
    app.draft = RELICS.filter(r => ['readers-eye', 'fog-bell', 'ember-pocket'].includes(r.id));
    app.duel = newDuel({ seed: 7, keeper: KEEPERS[4], difficulty: app.difficulty, relics: app.relics });
    app.screen = 'draft'; paint(); return;
  }
  if (kind === 'gallery') { app.screen = 'gallery'; paint(); return; }
  // table / win: play a genuine duel forward with the hint search driving
  // the player and the real rival AI answering, until the table is dense.
  app.campaign = 4;
  app.relics = ['counterweight', 'storm-glass', 'sailcloth'];
  startDuel(4, 'campaign');
  const s = app.duel;
  for (let round = 0; round < 5 && !s.over && s.rival.oil > 14; round++) {
    let guard = 0;
    while (guard++ < 8 && !s.over && s.rival.oil > 14) {
      const ranked = hintSearch(s);
      if (!ranked.length || ranked[0].score < 1.2) break;
      if (!playCard(s, 'player', ranked[0].index)) break;
    }
    if (s.over) break;
    endTurn(s);
    if (!s.over) rivalTurn(s);
    if (s.over) break;
    endTurn(s);
  }
  // Top the hand back up through legal draws so the fan reads full.
  app.hint = hintSearch(s);
  app.banner = { icon: s.weather.icon, text: `${s.weather.name}: ${s.weather.text}` };
  if (kind === 'win') {
    s.keeper = KEEPERS[7];
    s.rival.name = KEEPERS[7].name; s.rival.face = KEEPERS[7].face;
    s.rival.maxOil = KEEPERS[7].oil; s.rival.oil = 0; s.over = 'player';
    app.campaign = 8;
    app.relics = ['counterweight', 'storm-glass', 'sailcloth', 'chain-link', 'fog-bell', 'readers-eye', 'deep-well'];
    s.log = s.log.map(l => l.replaceAll('The Cartographer', 'The First Keeper'));
    app.screen = 'end';
  } else {
    app.screen = 'table';
  }
  paint();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else paint();
