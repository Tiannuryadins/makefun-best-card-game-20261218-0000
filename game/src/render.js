// EMBERFALL LANTERNS — renderer.
// One screen, dense by design: rival portrait and lantern up top, weather
// banner and counter wheel in the middle band, played cards face-up on the
// table, your fanned hand along the bottom, and a harbour log down the
// side. Every system the engine tracks is visible somewhere on the table:
// oil, shield, sparks, burn, chill, chain, the read, weather, relics.

import { CARDS, CARD_BY_ID, SUITS, KEEPERS, RELICS, DIFFICULTIES } from './cards.js';
import { previewPlay, cardCost } from './engine.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardFace(card, opts = {}) {
  const suit = SUITS[card.suit];
  const cost = opts.cost ?? card.cost;
  const affordable = opts.affordable !== false;
  const pv = opts.preview;
  const hitLine = pv && pv.hit > 0 && pv.hit !== (card.hit || 0)
    ? `<div class="card-hit">⚔️ ${pv.hit}${pv.notes.length ? ' · ' + esc(pv.notes[0]) : ''}</div>` : '';
  return `
  <div class="card suit-${card.suit} rarity-${card.rarity} ${affordable ? '' : 'dim'} ${opts.hinted ? 'hinted' : ''} ${opts.selected ? 'selected' : ''}"
       ${opts.index !== undefined ? `data-play="${opts.index}"` : ''} title="${esc(card.flavour)}">
    <div class="card-top">
      <span class="card-cost" title="Sparks">${cost}⚡</span>
      <span class="card-suit" style="color:${suit.color}">${suit.glyph} ${suit.name}</span>
      <span class="card-rarity">${card.rarity === 'beacon' ? '★' : card.rarity === 'lantern' ? '◆' : '·'}</span>
    </div>
    <div class="card-art">${card.art}</div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-text">${esc(card.text)}</div>
    ${hitLine}
    <div class="card-flavour">${esc(card.flavour)}</div>
  </div>`;
}

function lantern(side, label) {
  const pct = Math.max(0, Math.min(100, (side.oil / side.maxOil) * 100));
  const flame = side.oil <= 0 ? '🌑' : side.oil <= 8 ? '🕯️' : '🏮';
  return `
  <div class="lantern-box">
    <div class="lantern-flame">${flame}</div>
    <div class="lantern-meta">
      <div class="lantern-name">${esc(side.name)}</div>
      <div class="oil-bar"><div class="oil-fill" style="width:${pct}%"></div>
        <span class="oil-num">🪔 ${Math.max(0, side.oil)}/${side.maxOil} oil</span></div>
      <div class="status-row">
        ${side.shield > 0 ? `<span class="chip shield">🛡️ ${side.shield} shield</span>` : ''}
        ${side.burn > 0 ? `<span class="chip burn">🔥 burn ${side.burn}</span>` : ''}
        ${side.chill > 0 ? `<span class="chip chill">🧊 chill ${side.chill}</span>` : ''}
        <span class="chip">⚡ ${side.sparks}/${side.maxSparks} sparks</span>
        <span class="chip">🂠 ${side.deck.length} deck</span>
        <span class="chip">♻️ ${side.discard.length}</span>
        ${side.chain >= 2 ? `<span class="chip chain">⛓️ chain ×${side.chain}</span>` : ''}
      </div>
    </div>
  </div>`;
}

function counterWheel(state) {
  const order = ['tide', 'ember', 'stone', 'gale'];
  const cells = order.map(s => {
    const suit = SUITS[s];
    const read = state.readSuit === s ? ' read' : '';
    const last = state.rival.lastSuit === s ? ' last' : '';
    return `<span class="wheel-cell${read}${last}" style="--c:${suit.color}" title="${suit.name} ${suit.verb} ${SUITS[suit.beats].name}. ${esc(suit.rule)}">${suit.glyph} ${suit.name}</span>`;
  }).join('<span class="wheel-arrow">›</span>');
  return `<div class="wheel" title="Counter wheel: each suit beats the next for +50%">${cells}<span class="wheel-arrow">↩</span></div>`;
}

export function renderTitle(app) {
  const diff = DIFFICULTIES.map(d => `
    <button class="diff ${app.difficulty.id === d.id ? 'on' : ''}" data-diff="${d.id}">
      <b>${d.icon} ${d.name}</b><small>${d.text}</small>
    </button>`).join('');
  const keepers = KEEPERS.map((k, i) => `
    <div class="keeper-chip ${i < app.campaign ? 'beaten' : i === app.campaign ? 'next' : ''}">
      <span class="keeper-face">${k.face}</span>
      <span>${esc(k.name)}</span>
      <small>${SUITS[k.suit].glyph} ${SUITS[k.suit].name} · ${k.oil} oil</small>
      ${i < app.campaign ? '<b>🏮 lit</b>' : i === app.campaign ? '<b>▶ next</b>' : ''}
    </div>`).join('');
  const showcase = ['first-lantern', 'the-long-ebb', 'the-ninth-wind', 'the-standing-stone', 'ember-fox']
    .map(id => cardFace(CARD_BY_ID[id])).join('');
  return `
  <div class="screen title-screen">
    <div class="stars"></div>
    <header class="title-head">
      <div class="title-lanterns">🏮 🌊 🏮</div>
      <h1>EMBERFALL<br><span>LANTERNS</span></h1>
      <p class="tagline">A duel of rival lighthouse keepers: 28 harbour cards, 4 suits on a counter
      wheel, harbour weather that flips the table, combo chains, relic boons, and a rival
      who <b>reads your hand</b> — across a campaign of 8 keepers up the storm coast.</p>
      <div class="feature-strip">
        <span>⚔️ Counter wheel +50%</span><span>⛈️ Living weather</span><span>⛓️ Combo chains</span>
        <span>👁️ Rival reads you</span><span>🗝️ 12 relic boons</span><span>💡 Hint search</span>
        <span>🏮 8-keeper campaign</span><span>🂠 28 unique cards</span>
      </div>
    </header>
    <div class="showcase">${showcase}</div>
    <div class="title-cols">
      <section class="panel">
        <h2>⚓ Campaign — light all eight</h2>
        <div class="keeper-grid">${keepers}</div>
        <div class="diff-row">${diff}</div>
        <button class="big-btn" data-action="campaign">${app.campaign > 0 ? '▶ Continue the coast' : '▶ Begin the campaign'}</button>
        <button class="ghost-btn" data-action="quick">⚡ Quick duel vs a random keeper</button>
      </section>
      <section class="panel">
        <h2>📜 How a duel works</h2>
        <ul class="how">
          <li>🪔 Drain the rival's <b>lantern oil</b> to zero before yours gutters out.</li>
          <li>⚡ Sparks grow each round. Play cards, chain one suit, end your turn.</li>
          <li>⚔️ <b>Counter wheel:</b> Tide › Ember › Stone › Gale › Tide. Countering their last suit hits <b>+50%</b>.</li>
          <li>⛈️ <b>Weather</b> turns every two rounds and favours one suit, taxes another.</li>
          <li>👁️ Play one suit too often and the rival <b>reads you</b>: their counter-suit cards gain power.</li>
          <li>🗝️ Win a keeper, draft a <b>relic boon</b>. Twelve stack up the coast.</li>
          <li>💡 Stuck? <b>Hint search</b> simulates every play and shows its reasoning.</li>
        </ul>
        <button class="ghost-btn" data-action="gallery">🂠 Browse all 28 cards</button>
        <button class="ghost-btn" data-action="mute">${app.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
        ${app.best ? `<p class="best">🏆 Best run: ${app.best} keeper${app.best === 1 ? '' : 's'} lit</p>` : ''}
      </section>
    </div>
  </div>`;
}

export function renderGallery(app) {
  const bySuit = Object.keys(SUITS).map(s => `
    <h3 style="color:${SUITS[s].color}">${SUITS[s].glyph} ${SUITS[s].name} — ${SUITS[s].verb} ${SUITS[SUITS[s].beats].name}. ${esc(SUITS[s].rule)}</h3>
    <div class="gallery-row">${CARDS.filter(c => c.suit === s).map(c => cardFace(c)).join('')}</div>`).join('');
  return `<div class="screen gallery-screen">
    <h1 class="small-title">🂠 The 28 Lantern Cards</h1>
    <button class="ghost-btn" data-action="home">← Back to the harbour</button>
    ${bySuit}
  </div>`;
}

export function renderTable(app) {
  const s = app.duel;
  const hintedIndex = app.hint && app.hint[0] ? app.hint[0].index : -1;
  const rivalBacks = s.rival.hand.map(() =>
    `<div class="card back"><div class="back-art">🏮</div><div class="back-name">EMBERFALL</div></div>`).join('');
  const hand = s.player.hand.map((id, i) => {
    const card = CARD_BY_ID[id];
    return cardFace(card, {
      index: i,
      cost: cardCost(s, 'player', card),
      affordable: cardCost(s, 'player', card) <= s.player.sparks && s.turn === 'player' && !s.over,
      preview: previewPlay(s, 'player', card),
      hinted: i === hintedIndex,
    });
  }).join('');
  const lastP = s.lastPlayed.player ? cardFace(CARD_BY_ID[s.lastPlayed.player.id]) : '<div class="empty-slot">your last card</div>';
  const lastR = s.lastPlayed.rival ? cardFace(CARD_BY_ID[s.lastPlayed.rival.id]) : '<div class="empty-slot">rival\'s last card</div>';
  const relics = s.relics.length
    ? s.relics.map(id => { const r = RELICS.find(x => x.id === id); return `<span class="chip relic" title="${esc(r.text)}">${r.icon} ${r.name}</span>`; }).join('')
    : '<span class="chip">no relics yet — win a keeper</span>';
  const readChip = s.readSuit
    ? `<span class="chip read-chip">👁️ Read: you favour ${SUITS[s.readSuit].name} — rival counter +${s.readStacks}</span>`
    : `<span class="chip">👁️ Not read yet — vary your suits</span>`;
  const hintBox = app.hint && app.hint.length ? `
    <div class="hint-box">💡 <b>Hint search</b> simulated ${app.hint.length} plays.
      Best: <b>${esc(app.hint[0].name)}</b>${app.hint[0].reasons.length ? ' — ' + esc(app.hint[0].reasons.join('; ')) : ''}.
      ${app.hint[1] ? `Runner-up: ${esc(app.hint[1].name)}.` : ''}</div>` : '';
  const banner = app.banner ? `<div class="banner">${app.banner.icon} ${esc(app.banner.text)}</div>` : '';
  return `
  <div class="screen table-screen weather-${s.weather.id}">
    <div class="table-main">
      <div class="rival-row">
        <div class="portrait">${s.keeper.face}<small>${esc(s.keeper.title)}</small></div>
        ${lantern(s.rival)}
        <div class="rival-hand">${rivalBacks}</div>
      </div>
      <div class="mid-band">
        <div class="weather-box">${s.weather.icon} <b>${s.weather.name}</b><small>${esc(s.weather.text)} Turns in ${s.weatherRoundsLeft} round${s.weatherRoundsLeft === 1 ? '' : 's'}.</small></div>
        ${counterWheel(s)}
        <div class="round-box">🌙 Round ${s.round}<small>${s.turn === 'player' ? 'Your move, keeper' : esc(s.keeper.name) + ' is thinking…'}</small></div>
      </div>
      ${banner}
      <div class="played-row">
        <div class="played"><label>rival played</label>${lastR}</div>
        <div class="table-centre">
          <div class="centre-lantern">🏮</div>
          <div class="centre-note">Counter their last suit for +50%.<br>Chain one suit to build combo.</div>
          ${readChip}
          <div class="relic-row">${relics}</div>
        </div>
        <div class="played"><label>you played</label>${lastP}</div>
      </div>
      ${hintBox}
      <div class="player-row">
        ${lantern(s.player)}
        <div class="controls">
          <button class="big-btn end-btn" data-action="end" ${s.turn !== 'player' || s.over ? 'disabled' : ''}>🌅 End turn</button>
          <button class="ghost-btn" data-action="hint">💡 Hint search</button>
          <button class="ghost-btn" data-action="concede">🏳️ Concede</button>
          <button class="ghost-btn" data-action="mute">${app.muted ? '🔇' : '🔊'}</button>
        </div>
      </div>
      <div class="hand-row">${hand || '<div class="empty-slot">No cards — end your turn and draw at dawn.</div>'}</div>
    </div>
    <aside class="log-panel">
      <h3>⚓ Harbour log</h3>
      <div class="log-lines">${s.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="suit-tally">
        <h4>Your suit tally ${s.readSuit ? '(read!)' : ''}</h4>
        ${Object.entries(s.player.played).map(([suit, n]) =>
          `<div class="tally"><span style="color:${SUITS[suit].color}">${SUITS[suit].glyph} ${SUITS[suit].name}</span><b>${n}</b></div>`).join('')}
      </div>
    </aside>
  </div>`;
}

function rosterStrip(app) {
  const cells = KEEPERS.map((k, i) => `
    <div class="keeper-chip ${i < app.campaign ? 'beaten' : i === app.campaign ? 'next' : ''}">
      <span class="keeper-face">${k.face}</span><span>${esc(k.name)}</span>
      <small>${SUITS[k.suit].glyph} ${SUITS[k.suit].name} · ${k.oil} oil</small>
      ${i < app.campaign ? '<b>🏮 lit</b>' : i === app.campaign ? '<b>▶ next</b>' : '<b>🌑 dark</b>'}
    </div>`).join('');
  return `<div class="roster-strip"><h3>⚓ The storm coast — ${app.campaign} of 8 lights lit</h3>
    <div class="keeper-grid">${cells}</div></div>`;
}

export function renderDraft(app) {
  const choices = app.draft.map(r => `
    <button class="relic-card" data-relic="${r.id}">
      <div class="relic-icon">${r.icon}</div>
      <b>${r.name}</b>
      <p>${esc(r.text)}</p>
      <small>Stacks with your other boons</small>
    </button>`).join('');
  return `<div class="screen end-screen">
    <div class="end-lantern">🏮✨🏮</div>
    <h1 class="small-title">${esc(app.duel.keeper.name)}'s light is yours!</h1>
    <p class="tagline">Keeper ${app.campaign} of 8 lit. Choose a relic boon before the next stretch of coast —
    the rival ahead has been watching how you play.</p>
    <div class="draft-row">${choices}</div>
    <p class="best">Relics carried: ${app.relics.length ? app.relics.map(id => { const r = RELICS.find(x => x.id === id); return `${r.icon} ${r.name}`; }).join(' · ') : 'none yet'}</p>
    ${rosterStrip(app)}
  </div>`;
}

export function renderEnd(app) {
  const s = app.duel;
  const won = s.over === 'player';
  const champion = won && app.campaign >= KEEPERS.length;
  return `<div class="screen end-screen ${won ? 'won' : 'lost'}">
    <div class="end-lantern">${champion ? '👑🏮👑' : won ? '🏮🎆🏮' : '🌑🌊🌑'}</div>
    <h1 class="small-title">${champion ? 'ALL EIGHT LIGHTS ARE LIT'
      : won ? `${esc(s.keeper.name)}'s lantern gutters out`
      : 'Your lantern drowns in the dark'}</h1>
    <p class="tagline">${champion
      ? 'The whole storm coast burns steady because of you, First Keeper. Ships will tell this story wrong for a hundred years.'
      : won ? 'The harbour cheers from the breakwater. One more light up the coast is waiting.'
      : `“${esc(s.keeper.taunt)}” — ${esc(s.keeper.name)} keeps this stretch of coast. The tide will lend you another night.`}</p>
    <div class="end-stats">
      <span>🌙 ${s.round} rounds</span>
      <span>🪔 Your oil ${Math.max(0, s.player.oil)}/${s.player.maxOil}</span>
      <span>🪔 Rival oil ${Math.max(0, s.rival.oil)}/${s.rival.maxOil}</span>
      <span>🏮 Keepers lit ${app.campaign}/8</span>
      <span>🗝️ Relics ${app.relics.length}</span>
      ${s.readSuit ? `<span>👁️ Read as a ${SUITS[s.readSuit].name} keeper</span>` : '<span>👁️ Never read</span>'}
    </div>
    <div class="log-panel end-log"><h3>⚓ How the night went</h3>
      <div class="log-lines">${s.log.slice(0, 10).map(l => `<div>${esc(l)}</div>`).join('')}</div></div>
    ${rosterStrip(app)}
    <div class="end-buttons">
      ${won && !champion ? '<button class="big-btn" data-action="next">▶ Sail to the next keeper</button>' : ''}
      ${!won ? '<button class="big-btn" data-action="retry">🌅 Try this keeper again</button>' : ''}
      <button class="ghost-btn" data-action="home">⚓ Back to the harbour</button>
      <button class="ghost-btn" data-action="quick">⚡ Quick duel</button>
    </div>
  </div>`;
}
