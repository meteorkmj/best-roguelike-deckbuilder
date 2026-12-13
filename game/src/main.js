// Tidebinder — a roguelike deckbuilder descent.
//
// You are the last lantern keeper of the Ninth Tide. Chart a branching map
// of trench rooms, fight creatures whose next move is always telegraphed,
// draft cards after every battle, collect relics, rest, trade, and face the
// Mother of Trenches at the bottom. One run, permadeath, seeded maps.
//
// Controls: mouse (click a card, then click its target) and keyboard
// (1-9 select/play a card, E or Space ends the turn, M map, D deck,
// H help, S sound, Esc cancels).
//
// Screenshot states for the entry dossier: ?shot=battle|map|reward|boss|title
// with a fixed seed render real mid-run states of this same code.

import { CARDS, CARD_BY_ID, STARTER_DECK, RELICS, RELIC_BY_ID, ENEMIES, ENEMY_BY_ID, EVENTS } from './data.js';
import { icon, cardArt, keeperArt, creatureArt, backdrop } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $app = document.getElementById('app');
const $floaters = document.getElementById('floaters');
const $status = document.getElementById('status');
const params = new URLSearchParams(location.search);

// ---------- seeded randomness ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const boldNums = (s) => esc(s).replace(/(\d+)/g, '<b>$1</b>');

let uidSeq = 1;
const G = {
  screen: 'title', // title | map | battle | reward | shop | rest | event | treasure | victory | defeat
  seed: 0, rng: Math.random,
  run: null, battle: null, reward: null, shop: null, event: null, treasure: null,
  overlay: null, // { kind: 'help'|'deck'|'map'|'pile', ... }
  selectedUid: null, busy: false, log: '', banner: '', eventResult: '',
};
const ri = (lo, hi) => lo + Math.floor(G.rng() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(G.rng() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(G.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const weighted = (pairs) => {
  let total = 0;
  for (const [, w] of pairs) total += w;
  let roll = G.rng() * total;
  for (const [value, w] of pairs) { roll -= w; if (roll <= 0) return value; }
  return pairs[pairs.length - 1][0];
};
const hasRelic = (id) => G.run.relics.includes(id);
const depthOf = (row) => 240 + row * 310;

// ---------- cards ----------
function cardDef(inst) { return CARD_BY_ID[inst.id]; }
function cardFx(inst) {
  const def = cardDef(inst);
  return inst.up && def.up ? { ...def.fx, ...def.up.fx } : def.fx;
}
function makeCard(id, up = false) { return { uid: uidSeq++, id, up }; }
function randomCardId(rarityBoost = 0) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const rarity = weighted([['common', 62], ['uncommon', 30 + rarityBoost], ['rare', 8 + rarityBoost * 1.6]]);
  return pick(pool.filter((c) => c.rarity === rarity)).id;
}
function randomRelicId() {
  const left = RELICS.filter((r) => !G.run.relics.includes(r.id));
  return left.length ? pick(left).id : null;
}
function gainRelic(id) {
  if (!id || G.run.relics.includes(id)) return false;
  G.run.relics.push(id);
  if (id === 'salt-pearl') { G.run.maxHp += 8; G.run.hp = Math.min(G.run.maxHp, G.run.hp + 8); }
  return true;
}

// ---------- map generation ----------
// 13 charted rows of branching rooms, then the boss at the trench floor.
function generateMap() {
  const rows = [];
  const nodes = new Map();
  const ROWS = 13;
  for (let row = 0; row < ROWS; row++) {
    const count = row === 0 ? 3 : row === ROWS - 1 ? ri(2, 3) : ri(3, 4);
    const rowNodes = [];
    for (let col = 0; col < count; col++) {
      const node = {
        id: `n${row}-${col}`, row, col,
        x: (col + 0.5) / count,
        type: 'battle', next: [], visited: false,
      };
      node.x = Math.min(0.96, Math.max(0.04, node.x + (G.rng() - 0.5) * 0.09));
      rowNodes.push(node);
      nodes.set(node.id, node);
    }
    rows.push(rowNodes);
  }
  const boss = { id: 'boss', row: ROWS, col: 0, x: 0.5, type: 'boss', next: [], visited: false };
  nodes.set(boss.id, boss);
  rows.push([boss]);

  // Room types, with pacing rules: no elites early, a rest before the boss,
  // one treasure chest mid-descent, shops and events sprinkled between.
  for (let row = 1; row < ROWS - 1; row++) {
    for (const node of rows[row]) {
      node.type = weighted([
        ['battle', 46],
        ['elite', row >= 4 ? 13 : 0],
        ['rest', row >= 3 ? 13 : 4],
        ['shop', row >= 3 ? 11 : 0],
        ['event', 17],
      ]);
    }
  }
  rows[ROWS - 1][0].type = 'rest';
  if (rows[ROWS - 1][1]) rows[ROWS - 1][1].type = 'shop';
  pick(rows[6]).type = 'treasure';
  if (!rows.flat().some((n) => n.type === 'elite')) pick(rows[8]).type = 'elite';

  // Edges: each room leads to its nearest neighbours below; every room
  // below keeps at least one way in, so no path ever dead-ends.
  for (let row = 0; row < ROWS; row++) {
    const here = rows[row];
    const below = rows[row + 1];
    for (const node of here) {
      const sorted = [...below].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [sorted[0].id];
      if (sorted[1] && G.rng() < 0.62) node.next.push(sorted[1].id);
    }
    for (const target of below) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, nodes };
}

// ---------- run lifecycle ----------
function newRun(seed) {
  G.seed = seed >>> 0;
  G.rng = mulberry32(G.seed);
  uidSeq = 1;
  G.run = {
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], map: generateMap(), currentId: null, floor: 0,
    curseWeak: false,
    stats: { slain: 0, battles: 0, cardsAdded: 0, goldEarned: 0, elites: 0 },
  };
  G.battle = null; G.reward = null; G.shop = null; G.event = null;
  G.selectedUid = null; G.busy = false; G.overlay = null; G.eventResult = '';
  G.screen = 'map';
  G.log = 'The lantern is lit. Choose your first room.';
  render();
}
function reachableNodes() {
  const { map, currentId } = G.run;
  if (!currentId) return map.rows[0];
  return map.nodes.get(currentId).next.map((id) => map.nodes.get(id));
}
function enterNode(node) {
  const run = G.run;
  node.visited = true;
  run.currentId = node.id;
  run.floor = node.row + 1;
  G.selectedUid = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startBattle(node);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') { G.screen = 'rest'; sfx.heal(); render(); }
  else if (node.type === 'event') { G.event = pick(EVENTS); G.eventResult = ''; G.screen = 'event'; render(); }
  else if (node.type === 'treasure') {
    const gold = Math.round(ri(55, 90) * (hasRelic('tide-coin') ? 1.25 : 1));
    G.treasure = { gold, relicId: randomRelicId() };
    run.gold += gold; run.stats.goldEarned += gold;
    if (G.treasure.relicId) gainRelic(G.treasure.relicId);
    G.screen = 'treasure'; sfx.coin(); render();
  }
}

// ---------- battle setup ----------
function spawnEnemy(defId, row) {
  const def = ENEMY_BY_ID[defId];
  const scale = def.tier === 'boss' ? 1 : 1 + row * 0.034;
  const hp = Math.round(ri(def.hp[0], def.hp[1]) * scale);
  return {
    uid: uidSeq++, defId, name: def.name, art: def.art, hue: def.hue, tier: def.tier,
    hp, maxHp: hp, block: 0, dead: false, lastKind: '', summons: 0,
    status: { venom: 0, vuln: 0, weak: 0, str: 0 },
    dmgBonus: def.tier === 'boss' ? 0 : Math.floor(row / 5),
    intent: null,
  };
}
function encounterFor(node) {
  const row = node.row;
  if (node.type === 'boss') return ['mother-of-trenches'];
  if (node.type === 'elite') return [pick(ENEMIES.filter((e) => e.tier === 'elite')).id];
  const normals = ENEMIES.filter((e) => e.tier === 'normal').map((e) => e.id);
  const gentle = ['brine-skitter', 'glass-jelly', 'kelp-wraith'];
  if (row === 0) return [pick(gentle)];
  if (row <= 2) return G.rng() < 0.5 ? [pick(normals)] : [pick(gentle), pick(gentle)];
  const count = weighted([[1, 3.4], [2, 6], [3, row >= 7 ? 1.5 : 0.7]]);
  return Array.from({ length: count }, () => pick(normals));
}
function pickIntent(enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  const alive = G.battle.enemies.filter((e) => !e.dead).length;
  const options = def.moves.filter((m) => {
    if (m.kind === 'summon' && (alive >= 3 || enemy.summons >= 2)) return false;
    if (m.kind === 'buff' && enemy.lastKind === 'buff') return false;
    return true;
  });
  enemy.intent = weighted(options.map((m) => [m, m.w]));
}
function startBattle(node) {
  const run = G.run;
  run.stats.battles++;
  G.battle = {
    kind: node.type, nodeId: node.id, turn: 0, over: false,
    enemies: encounterFor(node).map((id) => spawnEnemy(id, node.row)),
    drawPile: shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: 3, playerBlock: 0,
    playerStatus: { venom: 0, vuln: 0, weak: 0, str: 0 },
    powers: { extraDraw: 0, extraEnergy: 0, turnBlock: 0, venomAura: 0 },
  };
  const b = G.battle;
  if (hasRelic('iron-anchor')) b.playerBlock += 10;
  if (hasRelic('storm-conch')) b.playerStatus.str += 1;
  if (hasRelic('venom-vial')) for (const e of b.enemies) e.status.venom += 3;
  if (run.curseWeak) { b.playerStatus.weak += 2; run.curseWeak = false; }
  for (const e of b.enemies) pickIntent(e);
  G.screen = 'battle';
  G.banner = node.type === 'boss' ? 'The Mother of Trenches' : node.type === 'elite' ? 'Elite Encounter' : '';
  G.log = node.type === 'boss'
    ? 'The trench floor. She has been waiting for the light.'
    : `Turn 1 — read the intents above each creature, then play your hand.`;
  startPlayerTurn(true);
}
function drawCards(n) {
  const b = G.battle;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) return;
    if (!b.drawPile.length) {
      if (!b.discard.length) return;
      b.drawPile = shuffle(b.discard);
      b.discard = [];
    }
    b.hand.push(b.drawPile.pop());
  }
}
function startPlayerTurn(first = false) {
  const b = G.battle;
  b.turn++;
  if (!first) b.playerBlock = 0;
  // Venom ticks at the start of the afflicted side's turn.
  if (b.playerStatus.venom > 0) {
    damagePlayer(b.playerStatus.venom, 'venom');
    b.playerStatus.venom--;
    if (checkDefeat()) return;
  }
  b.energy = b.maxEnergy + b.powers.extraEnergy + (first && hasRelic('glass-eel') ? 2 : 0);
  if (b.powers.turnBlock) b.playerBlock += b.powers.turnBlock;
  if (b.powers.venomAura) for (const e of b.enemies) if (!e.dead) e.status.venom += b.powers.venomAura;
  drawCards(5 + b.powers.extraDraw + (first && hasRelic('brass-compass') ? 2 : 0));
  G.selectedUid = null;
  render();
}

// ---------- combat resolution ----------
function attackDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.str || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
function floaterAt(selector, text, cls = '') {
  const el = document.querySelector(selector);
  if (!el) return;
  const stage = document.getElementById('stage').getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const scale = stage.width / 1280;
  const div = document.createElement('div');
  div.className = `floater ${cls}`;
  div.textContent = text;
  div.style.left = `${(rect.left + rect.width / 2 - stage.left) / scale + (Math.random() * 36 - 18)}px`;
  div.style.top = `${(rect.top + rect.height * 0.32 - stage.top) / scale}px`;
  $floaters.appendChild(div);
  setTimeout(() => div.remove(), 1100);
}
function flash(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.remove('hitflash');
  void el.offsetWidth;
  el.classList.add('hitflash');
}
const enemySel = (e) => `[data-enemy="${e.uid}"]`;

function damageEnemy(enemy, raw, { piercing = false } = {}) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (!piercing && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
    if (absorbed) floaterAt(enemySel(enemy), `-${absorbed} Block`, 'block');
  }
  enemy.hp -= dmg;
  if (dmg > 0) floaterAt(enemySel(enemy), `-${dmg}`, '');
  flash(enemySel(enemy));
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.dead = true;
    G.run.stats.slain++;
    sfx.die();
  }
  return dmg;
}
function damagePlayer(raw, kind = 'attack') {
  const b = G.battle;
  let dmg = raw;
  if (kind === 'attack' && b.playerBlock > 0) {
    const absorbed = Math.min(b.playerBlock, dmg);
    b.playerBlock -= absorbed;
    dmg -= absorbed;
    if (absorbed) floaterAt('#player-zone', `-${absorbed} Block`, 'block');
  }
  G.run.hp -= dmg;
  if (dmg > 0) {
    floaterAt('#player-zone', `-${dmg}`, kind === 'venom' ? 'venom' : 'hurt');
    flash('#player-zone');
    if (kind === 'attack') sfx.hurt();
  }
  return dmg;
}
function healPlayer(n) {
  const before = G.run.hp;
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + n);
  const healed = G.run.hp - before;
  if (healed > 0) { floaterAt('#player-zone', `+${healed} HP`, 'good'); sfx.heal(); }
  return healed;
}

function playCard(inst, targetEnemy = null) {
  const b = G.battle;
  const def = cardDef(inst);
  const fx = cardFx(inst);
  if (G.busy || b.over || b.energy < def.cost) return false;
  const targets = def.target === 'all'
    ? b.enemies.filter((e) => !e.dead)
    : def.target === 'enemy' ? [targetEnemy].filter(Boolean) : [];
  if (def.target === 'enemy' && !targets.length) return false;

  b.energy -= def.cost;
  b.hand = b.hand.filter((c) => c.uid !== inst.uid);
  G.selectedUid = null;
  sfx.playCard();
  let killed = false;
  const notes = [];

  for (const enemy of targets) {
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) {
        const dmg = attackDamage(fx.dmg, b.playerStatus, enemy.status);
        damageEnemy(enemy, dmg);
        notes.push(`${dmg} damage to ${enemy.name}`);
      }
      if (enemy.dead) killed = true;
      (fx.dmg >= 14 ? sfx.bigHit : sfx.hit)();
    }
    if (!enemy.dead) {
      if (fx.venom) { enemy.status.venom += fx.venom; floaterAt(enemySel(enemy), `Venom ${enemy.status.venom}`, 'venom'); sfx.venom(); }
      if (fx.vuln) { enemy.status.vuln += fx.vuln; floaterAt(enemySel(enemy), 'Vulnerable', 'hurt'); }
      if (fx.weak) { enemy.status.weak += fx.weak; floaterAt(enemySel(enemy), 'Weak', 'block'); }
    }
  }
  if (fx.block) { b.playerBlock += fx.block; floaterAt('#player-zone', `+${fx.block} Block`, 'block'); sfx.block(); notes.push(`gain ${fx.block} Block`); }
  if (fx.heal) { healPlayer(fx.heal); notes.push(`heal ${fx.heal}`); }
  if (fx.str) { b.playerStatus.str += fx.str; floaterAt('#player-zone', `+${fx.str} Strength`, 'good'); sfx.buff(); }
  if (fx.energy) { b.energy += fx.energy; floaterAt('#energy-orb', `+${fx.energy}`, 'good'); }
  if (fx.power) {
    for (const [key, value] of Object.entries(fx.power)) b.powers[key] += value;
    floaterAt('#player-zone', def.name, 'good'); sfx.buff();
  }
  if (fx.draw) { drawCards(fx.draw); sfx.draw(); }
  if (fx.reap && killed) { b.energy += 2; drawCards(2); notes.push('the Reaper feeds: +2 Energy, draw 2'); }

  if (def.type === 'Power' || def.exhaust) b.exhaust.push(inst);
  else b.discard.push(inst);
  G.log = `You play <b>${esc(def.name)}${inst.up ? '+' : ''}</b>${notes.length ? ` — ${esc(notes.join(', '))}.` : '.'}`;
  render();
  checkVictory();
  return true;
}

async function endTurn() {
  const b = G.battle;
  if (!b || G.busy || b.over) return;
  G.busy = true;
  G.selectedUid = null;
  sfx.turn();
  b.discard.push(...b.hand);
  b.hand = [];
  if (b.playerStatus.weak > 0) b.playerStatus.weak--;
  if (b.playerStatus.vuln > 0) b.playerStatus.vuln--;
  G.log = 'The trench answers…';
  render();
  await sleep(420);

  for (const enemy of [...b.enemies]) {
    if (enemy.dead || b.over) continue;
    enemy.block = 0;
    if (enemy.status.venom > 0) {
      damageEnemy(enemy, enemy.status.venom, { piercing: true });
      floaterAt(enemySel(enemy), 'Venom', 'venom');
      enemy.status.venom--;
      render();
      await sleep(430);
      if (checkVictory()) { G.busy = false; return; }
      if (enemy.dead) continue;
    }
    await enemyActs(enemy);
    if (checkDefeat()) { G.busy = false; return; }
    render();
    await sleep(360);
  }
  for (const enemy of b.enemies) {
    if (enemy.status.weak > 0) enemy.status.weak--;
    if (enemy.status.vuln > 0) enemy.status.vuln--;
    if (!enemy.dead) pickIntent(enemy);
  }
  G.busy = false;
  G.log = `Turn ${b.turn + 1} — your move, keeper.`;
  startPlayerTurn();
}

async function enemyActs(enemy) {
  const b = G.battle;
  const move = enemy.intent;
  enemy.lastKind = move.kind;
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dmg = attackDamage(move.dmg + enemy.dmgBonus, enemy.status, b.playerStatus);
      damagePlayer(dmg);
      sfx.hit();
      G.log = `<b>${esc(enemy.name)}</b> strikes for ${dmg}.`;
      render();
      await sleep(340);
      if (G.run.hp <= 0) return;
    }
  } else if (move.kind === 'block') {
    enemy.block += move.amt;
    floaterAt(enemySel(enemy), `+${move.amt} Block`, 'block');
    sfx.block();
    G.log = `<b>${esc(enemy.name)}</b> hardens its shell (+${move.amt} Block).`;
  } else if (move.kind === 'buff') {
    enemy.status.str += move.str;
    floaterAt(enemySel(enemy), `+${move.str} Strength`, 'hurt');
    sfx.buff();
    G.log = `<b>${esc(enemy.name)}</b> swells with the current (+${move.str} Strength).`;
  } else if (move.kind === 'debuff') {
    if (move.weak) b.playerStatus.weak += move.weak;
    if (move.vuln) b.playerStatus.vuln += move.vuln;
    floaterAt('#player-zone', move.weak ? 'Weak' : 'Vulnerable', 'hurt');
    sfx.venom();
    G.log = `<b>${esc(enemy.name)}</b> dims your lantern${move.weak ? ` (Weak ${move.weak})` : ''}${move.vuln ? ` (Vulnerable ${move.vuln})` : ''}.`;
  } else if (move.kind === 'summon') {
    enemy.summons++;
    const minion = spawnEnemy(move.id, G.run.floor);
    minion.intent = { kind: 'block', amt: 5, w: 1 };
    b.enemies.push(minion);
    sfx.buff();
    G.log = `<b>${esc(enemy.name)}</b> calls a ${esc(minion.name)} from the dark!`;
  }
}

function checkDefeat() {
  if (G.run.hp > 0) return false;
  G.run.hp = 0;
  if (G.battle) G.battle.over = true;
  G.screen = 'defeat';
  sfx.lose();
  render();
  return true;
}
function checkVictory() {
  const b = G.battle;
  if (!b || b.over || b.enemies.some((e) => !e.dead)) return false;
  b.over = true;
  const run = G.run;
  if (b.kind === 'elite') run.stats.elites++;
  let oilNote = '';
  if (hasRelic('lantern-oil')) {
    const healed = Math.min(4, run.maxHp - run.hp);
    run.hp += healed;
    if (healed) oilNote = ` Lantern Oil restores ${healed} HP.`;
  }
  if (b.kind === 'boss') {
    setTimeout(() => { G.screen = 'victory'; sfx.win(); render(); }, 650);
    G.log = 'The Mother of Trenches drifts into the dark. The lantern still burns.';
    render();
    return true;
  }
  const baseGold = b.kind === 'elite' ? ri(45, 68) : ri(17, 32);
  const gold = Math.round(baseGold * (hasRelic('tide-coin') ? 1.25 : 1));
  run.gold += gold;
  run.stats.goldEarned += gold;
  const choices = [];
  while (choices.length < 3) {
    const id = randomCardId(b.kind === 'elite' ? 9 : 0);
    if (!choices.includes(id)) choices.push(id);
  }
  G.reward = {
    gold, choices, kind: b.kind,
    relicId: b.kind === 'elite' ? randomRelicId() : null,
    note: oilNote,
  };
  if (G.reward.relicId) gainRelic(G.reward.relicId);
  setTimeout(() => { G.screen = 'reward'; sfx.coin(); render(); }, 650);
  G.log = 'The water stills. Salvage what the dark left behind.';
  render();
  return true;
}

// ---------- shop / rest / event ----------
function openShop() {
  const discount = hasRelic('tide-coin') ? 0.8 : 1;
  const priceOf = (id) => Math.round(({ common: 46, uncommon: 78, rare: 138 }[CARD_BY_ID[id].rarity] + ri(-6, 10)) * discount);
  const ids = [];
  while (ids.length < 4) {
    const id = randomCardId(4);
    if (!ids.includes(id)) ids.push(id);
  }
  G.shop = {
    cards: ids.map((id) => ({ id, price: priceOf(id), sold: false })),
    relicId: randomRelicId(), relicPrice: Math.round(165 * discount), relicSold: false,
    removePrice: Math.round(75 * discount), removeUsed: false,
  };
  G.screen = 'shop';
  sfx.coin();
  render();
}
function applyEventChoice(choice) {
  const run = G.run;
  const fx = choice.fx;
  const notes = [];
  if (fx.hp) { run.hp += fx.hp; notes.push(`You lose ${-fx.hp} HP.`); }
  if (fx.heal) { const h = Math.min(fx.heal, run.maxHp - run.hp); run.hp += h; notes.push(`You heal ${h} HP.`); sfx.heal(); }
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; notes.push(`You gain ${fx.gold} gold.`); sfx.coin(); }
  if (fx.relic) {
    const id = randomRelicId();
    if (id && gainRelic(id)) notes.push(`You claim the ${RELIC_BY_ID[id].name}.`);
    else { run.gold += 60; notes.push('No relic — but 60 gold in old coins.'); }
  }
  if (fx.rareCard) {
    const id = pick(CARDS.filter((c) => c.rarity === 'rare')).id;
    run.deck.push(makeCard(id)); run.stats.cardsAdded++;
    notes.push(`${CARD_BY_ID[id].name} joins your deck.`);
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const [gone] = run.deck.splice(Math.floor(G.rng() * run.deck.length), 1);
    notes.push(`${CARD_BY_ID[gone.id].name} dissolves into the pool.`);
  }
  if (fx.upgradeRandom) {
    const candidates = run.deck.filter((c) => !c.up);
    if (candidates.length) {
      const target = pick(candidates);
      target.up = true;
      notes.push(`${CARD_BY_ID[target.id].name} shines brighter (upgraded).`);
    }
  }
  if (fx.curseWeak) { run.curseWeak = true; notes.push('A chill follows you: Weak in your next combat.'); }
  G.eventResult = notes.join(' ');
  if (checkDefeat()) return;
  render();
}

// ---------- rendering ----------
function statusChips(status, block) {
  const chips = [];
  if (block > 0) chips.push(`<span class="chip block has-tip" data-tip="Block absorbs attack damage. It fades at the start of the owner's turn.">${icon('shield', 14)} ${block}</span>`);
  if (status.str) chips.push(`<span class="chip str has-tip" data-tip="Strength: attacks deal ${status.str} extra damage.">${icon('sword', 14)} +${status.str}</span>`);
  if (status.venom > 0) chips.push(`<span class="chip venom has-tip" data-tip="Venom: takes ${status.venom} damage at the start of its turn, then Venom falls by 1.">${icon('drop', 14)} ${status.venom}</span>`);
  if (status.vuln > 0) chips.push(`<span class="chip vuln has-tip" data-tip="Vulnerable: takes 50% more attack damage for ${status.vuln} turn(s).">${icon('eye', 14)} ${status.vuln}</span>`);
  if (status.weak > 0) chips.push(`<span class="chip weak has-tip" data-tip="Weak: deals 25% less attack damage for ${status.weak} turn(s).">${icon('moon', 14)} ${status.weak}</span>`);
  return chips.join('');
}
function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><i style="width:${pct}%"></i><span>${hp} / ${maxHp}</span></div>`;
}
function cardHTML(inst, opts = {}) {
  const def = cardDef(inst);
  const text = inst.up && def.upText ? def.upText : def.text;
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.unplayable ? 'unplayable' : '', opts.pickable ? 'pickable' : '',
    opts.selected ? 'selected' : '', opts.sold ? 'sold' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-uid="${inst.uid}"${opts.data || ''}` : '';
  return `<div class="${classes}"${style}${action} role="button" aria-label="${esc(def.name)}, cost ${def.cost}, ${esc(text)}">
    <div class="cost">${def.cost}</div>
    ${opts.keyhint ? `<div class="keyhint">${opts.keyhint}</div>` : ''}
    <div class="cname">${esc(def.name)}${inst.up ? ' <span class="plus">+</span>' : ''}</div>
    <div class="cart">${cardArt(def.art, def.hue)}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${boldNums(text)}</div>
    <div class="crarity">${def.rarity === 'starter' ? 'keeper' : def.rarity}</div>
    ${opts.price !== undefined ? `<div class="price">${icon('coin', 14)} ${opts.price}</div>` : ''}
  </div>`;
}
function relicHTML(id, big = false) {
  const relic = RELIC_BY_ID[id];
  if (big) {
    return `<div class="panel relic-card"><div class="ricon">${icon(relic.icon, 38)}</div>
      <h3>${esc(relic.name)}</h3><p>${esc(relic.text)}</p></div>`;
  }
  return `<span class="relic has-tip" data-tip="${esc(relic.name)} — ${esc(relic.text)}">${icon(relic.icon, 19)}</span>`;
}
function topbarHTML() {
  const run = G.run;
  if (!run || G.screen === 'title') return '';
  return `<div id="topbar">
    <span class="brand">Tidebinder</span>
    <span class="hpwrap"><span class="stat" style="color:#ff9a86">${icon('heart', 19)}</span>${hpBar(run.hp, run.maxHp)}</span>
    <span class="stat">${icon('coin', 18)} ${run.gold}</span>
    <span class="stat has-tip" data-tip="Your deck: ${run.deck.length} cards. Press D to view it.">${icon('deck', 18)} ${run.deck.length}</span>
    <span class="stat">${icon('drop', 17)} ${depthOf(Math.max(0, run.floor - 1)).toLocaleString('en-US')} m</span>
    <span id="relics">${run.relics.map((id) => relicHTML(id)).join('')}</span>
    <span class="spacer"></span>
    <button class="iconbtn" data-action="open-map" title="Chart (M)">${icon('map', 19)}</button>
    <button class="iconbtn" data-action="open-deck" title="Deck (D)">${icon('deck', 19)}</button>
    <button class="iconbtn" data-action="toggle-sound" title="Sound (S)">${icon(isMuted() ? 'mute' : 'sound', 19)}</button>
    <button class="iconbtn" data-action="open-help" title="How to play (H)">${icon('help', 19)}</button>
  </div>`;
}
function intentHTML(enemy) {
  const move = enemy.intent;
  if (!move) return '';
  if (move.kind === 'attack') {
    const dmg = attackDamage(move.dmg + enemy.dmgBonus, enemy.status, { vuln: 0 });
    const label = move.hits ? `${dmg} × ${move.hits}` : `${dmg}`;
    return `<div class="intent" title="Intent: attack for ${label}${G.battle.playerStatus.vuln ? ' (you are Vulnerable: +50%)' : ''}">${icon('sword', 17)} ${label}</div>`;
  }
  if (move.kind === 'block') return `<div class="intent safe" title="Intent: gain ${move.amt} Block">${icon('shield', 17)} ${move.amt}</div>`;
  if (move.kind === 'buff') return `<div class="intent buff" title="Intent: gain ${move.str} Strength">${icon('up', 17)} +${move.str} Str</div>`;
  if (move.kind === 'summon') return `<div class="intent buff" title="Intent: summon help">${icon('skull', 17)} Summon</div>`;
  const parts = [];
  if (move.weak) parts.push(`Weak ${move.weak}`);
  if (move.vuln) parts.push(`Vuln ${move.vuln}`);
  return `<div class="intent buff" title="Intent: ${parts.join(', ')} on you">${icon('moon', 17)} ${parts.join(' · ')}</div>`;
}

function battleHTML() {
  const b = G.battle;
  const run = G.run;
  const selected = b.hand.find((c) => c.uid === G.selectedUid);
  const targeting = selected && cardDef(selected).target === 'enemy';
  const alive = b.enemies.filter((e) => !e.dead);
  const slots = alive.length <= 1 ? [900] : alive.length === 2 ? [745, 1020] : [640, 880, 1100];
  let slotIndex = 0;
  const enemies = b.enemies.map((enemy) => {
    const left = enemy.dead ? 900 : slots[Math.min(slotIndex++, slots.length - 1)] - (enemy.tier === 'boss' ? 175 : 125);
    return `<div class="combatant enemy-zone ${enemy.tier === 'boss' ? 'boss' : ''} ${enemy.dead ? 'dead' : ''} ${targeting && !enemy.dead ? 'targetable' : ''}"
        data-enemy="${enemy.uid}" data-action="enemy" style="left:${left}px">
      ${enemy.dead ? '' : intentHTML(enemy)}
      <div class="art">${creatureArt(enemy.art, enemy.hue, enemy.tier === 'boss')}</div>
      <div class="nameplate">${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      <div class="chips">${statusChips(enemy.status, enemy.block)}</div>
    </div>`;
  }).join('');
  const n = b.hand.length;
  const hand = b.hand.map((inst, i) => {
    const def = cardDef(inst);
    const offset = i - (n - 1) / 2;
    const style = `transform: rotate(${(offset * 3.4).toFixed(1)}deg) translateY(${Math.abs(offset) * 7}px); z-index:${10 + i}`;
    return cardHTML(inst, {
      style, keyhint: i + 1, action: 'card',
      unplayable: def.cost > b.energy,
      selected: inst.uid === G.selectedUid,
    });
  }).join('');
  return `<div class="battle">
    ${G.banner ? `<div class="turn-banner">${esc(G.banner)}</div>` : ''}
    <div id="battle-log">${G.log}</div>
    <div class="combatant" id="player-zone">
      <div class="art">${keeperArt()}</div>
      <div class="nameplate">The Lantern Keeper</div>
      ${hpBar(run.hp, run.maxHp)}
      <div class="chips">${statusChips(b.playerStatus, b.playerBlock)}</div>
    </div>
    ${enemies}
    ${targeting ? `<div id="target-hint">Choose a target for ${esc(cardDef(selected).name)} — Esc to cancel</div>` : ''}
    <div id="hand-zone">
      <div id="energy-orb"><div><div class="num">${b.energy}<span style="font-size:22px">/${b.maxEnergy + b.powers.extraEnergy}</span></div><div class="lbl">Energy</div></div></div>
      <div class="pile" id="draw-pile" data-action="pile" data-pile="draw">
        <div class="stack">${icon('deck', 30)}</div><div class="count">${b.drawPile.length}</div><div class="plabel">Draw</div></div>
      <div id="hand">${hand}</div>
      <div class="pile" id="discard-pile" data-action="pile" data-pile="discard">
        <div class="stack">${icon('deck', 30)}</div><div class="count">${b.discard.length}</div><div class="plabel">Discard</div></div>
      <div class="pile" id="exhaust-pile" data-action="pile" data-pile="exhaust">
        <div class="stack">${icon('moon', 28)}</div><div class="count">${b.exhaust.length}</div><div class="plabel">Spent</div></div>
      <button class="btn gold big" id="end-turn" data-action="end-turn" ${G.busy || b.over ? 'disabled' : ''}>End Turn</button>
    </div>
  </div>`;
}

const NODE_META = {
  battle: ['battle', 'Battle'], elite: ['elite', 'Elite — relic reward'], rest: ['rest', 'Rest — heal or upgrade'],
  shop: ['shop', 'Shop'], event: ['event', 'Strange event'], treasure: ['chest', 'Treasure'], boss: ['boss', 'The Mother of Trenches'],
};
function mapHTML(interactive = true) {
  const { rows, nodes } = G.run.map;
  const reach = new Set(reachableNodes().map((n) => n.id));
  const W = 1060, H = 588;
  const pos = (node) => ({ x: 76 + node.x * (W - 152), y: H - 34 - node.row * ((H - 72) / 13) });
  let edges = '';
  for (const node of nodes.values()) {
    for (const nextId of node.next) {
      const a = pos(node), c = pos(nodes.get(nextId));
      const onPath = node.visited && nodes.get(nextId).visited;
      const open = interactive && node.id === G.run.currentId && reach.has(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${c.x}" y2="${c.y}"
        stroke="${onPath ? '#f2c96a' : open ? '#8df0b2' : 'rgba(140,200,214,.34)'}"
        stroke-width="${onPath || open ? 3.4 : 2}" stroke-dasharray="${onPath ? '0' : '5 6'}"/>`;
    }
  }
  const nodeEls = [...nodes.values()].map((node) => {
    const p = pos(node);
    const [iconName, label] = NODE_META[node.type];
    const cls = ['map-node', node.type,
      node.visited && node.id !== G.run.currentId ? 'visited' : '',
      node.id === G.run.currentId ? 'current' : '',
      interactive && reach.has(node.id) ? 'reachable' : ''].join(' ');
    return `<div class="${cls}" style="left:${p.x}px; top:${p.y}px" title="${label} — depth ${depthOf(node.row).toLocaleString('en-US')} m"
      ${interactive && reach.has(node.id) ? `data-action="node" data-node="${node.id}"` : ''}>${icon(iconName, node.type === 'boss' ? 32 : 21)}</div>`;
  }).join('');
  return `<div class="map-wrap"><svg class="edges" viewBox="0 0 ${W} ${H}">${edges}</svg>${nodeEls}</div>
    <div class="map-legend">
      <span>${icon('battle', 16)} Battle</span><span>${icon('elite', 16)} Elite (relic)</span>
      <span>${icon('rest', 16)} Rest</span><span>${icon('shop', 16)} Shop</span>
      <span>${icon('event', 16)} Event</span><span>${icon('chest', 16)} Treasure</span>
      <span>${icon('boss', 16)} Boss</span>
    </div>`;
}

function titleHTML() {
  const best = Number(localStorage.getItem('tidebinder-best-depth') || 0);
  return `<div class="title-screen">
    <div class="title-leviathan">${creatureArt('leviathan', 222, true)}</div>
    <div class="title-keeper">${keeperArt()}</div>
    <div class="title-block">
      <div class="title-kicker">A roguelike deckbuilder descent</div>
      <h1 class="game-title">Tidebinder</h1>
      <div class="title-sub">Keep the last lantern lit. The trench is listening.</div>
      <div class="title-actions">
        <button class="btn gold big" data-action="start">Begin the Descent</button>
        <button class="btn ghost big" data-action="open-help">How to Play</button>
      </div>
      <div class="title-meta">
        Chart <b>14 rooms</b> of branching trench · draft from <b>${CARDS.length} cards</b> · claim <b>${RELICS.length} relics</b><br>
        Every creature telegraphs its next move. One run. No second lantern.
        ${best ? `<br>Deepest descent so far: <b>${best.toLocaleString('en-US')} m</b>` : ''}
      </div>
    </div>
  </div>`;
}
function rewardHTML() {
  const r = G.reward;
  return `<div class="screen">
    <h2>${r.kind === 'elite' ? 'Elite Salvaged' : 'Victory'}</h2>
    <p class="lede">The current carries the spoils to your light.${esc(r.note || '')} Choose a card for your deck, or leave them to the deep.</p>
    <div class="loot-line"><span>${icon('coin', 22)} +${r.gold} gold</span>
      ${r.relicId ? `<span>${icon(RELIC_BY_ID[r.relicId].icon, 22)} ${esc(RELIC_BY_ID[r.relicId].name)} claimed</span>` : ''}</div>
    <div class="choice-row">
      ${r.choices.map((id) => cardHTML(makeCard(id), { pickable: true, action: 'reward-card', data: ` data-card="${id}"` })).join('')}
      ${r.relicId ? relicHTML(r.relicId, true) : ''}
    </div>
    <div class="screen-actions"><button class="btn ghost" data-action="reward-skip">Skip — take only the gold</button></div>
  </div>`;
}
function shopHTML() {
  const s = G.shop;
  const run = G.run;
  return `<div class="screen">
    <h2>The Sunken Market</h2>
    <p class="lede">A hermit crab in a diver's helmet tends the stall. “Cards for the keeper. Fair prices, mostly.” You carry <b style="color:#ffd98a">${run.gold} gold</b>.</p>
    <div class="choice-row" style="margin-top:34px">
      ${s.cards.map((item, i) => cardHTML(makeCard(item.id), {
        pickable: !item.sold && run.gold >= item.price, sold: item.sold,
        unplayable: run.gold < item.price, price: item.sold ? 'Sold' : item.price,
        action: 'buy-card', data: ` data-index="${i}"`,
      })).join('')}
    </div>
    <div class="choice-row" style="margin-top:44px; gap:22px">
      ${s.relicId ? `<div class="panel relic-card" style="width:250px">
          <div class="ricon">${icon(RELIC_BY_ID[s.relicId].icon, 38)}</div>
          <h3>${esc(RELIC_BY_ID[s.relicId].name)}</h3><p>${esc(RELIC_BY_ID[s.relicId].text)}</p>
          <p style="margin-top:12px"><button class="btn gold" data-action="buy-relic" ${s.relicSold || run.gold < s.relicPrice ? 'disabled' : ''}>
            ${s.relicSold ? 'Sold' : `Buy — ${s.relicPrice} gold`}</button></p></div>` : ''}
      <div class="panel relic-card" style="width:250px">
        <div class="ricon">${icon('moon', 38)}</div>
        <h3>Forget a Card</h3><p>The crab snips one card from your deck forever. A thinner deck draws its best cards more often.</p>
        <p style="margin-top:12px"><button class="btn" data-action="buy-remove" ${s.removeUsed || run.gold < s.removePrice ? 'disabled' : ''}>
          ${s.removeUsed ? 'Done' : `Remove — ${s.removePrice} gold`}</button></p></div>
    </div>
    <div class="screen-actions" style="margin-top:34px"><button class="btn gold big" data-action="leave-shop">Back to the Chart</button></div>
  </div>`;
}
function restHTML() {
  const run = G.run;
  const healPct = hasRelic('coral-crown') ? 0.5 : 0.3;
  const healAmt = Math.min(Math.round(run.maxHp * healPct), run.maxHp - run.hp);
  return `<div class="screen">
    <h2>A Quiet Ledge</h2>
    <p class="lede">Warm vents breathe through the rock. For a little while, nothing in the dark is hunting you. HP ${run.hp} / ${run.maxHp}.</p>
    <div class="choice-row">
      <div class="panel option-card" data-action="rest-heal">
        <div class="oicon">${icon('heart', 46)}</div><h3>Rest</h3>
        <p>Sleep beside the lantern and heal <b>${healAmt} HP</b> (${Math.round(healPct * 100)}% of max).</p></div>
      <div class="panel option-card" data-action="rest-upgrade">
        <div class="oicon">${icon('up', 46)}</div><h3>Tend the Deck</h3>
        <p>Upgrade one card permanently — stronger numbers, same cost. Choose from your deck.</p></div>
    </div>
    <div class="screen-actions"><button class="btn ghost" data-action="to-map">Press on without resting</button></div>
  </div>`;
}
function eventHTML() {
  const ev = G.event;
  const artFor = { bell: 'bell', sun: 'jelly', leviathan: 'leviathan' }[ev.art] || 'jelly';
  return `<div class="screen">
    <h2>${esc(ev.title)}</h2>
    <div class="event-art">${creatureArt(artFor, ev.hue)}</div>
    <p class="lede">${esc(ev.body)}</p>
    ${G.eventResult ? `<p class="lede" style="color:#ffd98a; margin-top:18px">${esc(G.eventResult)}</p>
      <div class="screen-actions"><button class="btn gold big" data-action="to-map">Back to the Chart</button></div>`
    : `<div class="choice-row">
        ${ev.choices.map((choice, i) => `<div class="panel option-card" data-action="event-choice" data-index="${i}" style="width:300px">
          <h3 style="font-size:22px">${esc(choice.label)}</h3><p>${esc(choice.detail)}</p></div>`).join('')}
      </div>`}
  </div>`;
}
function treasureHTML() {
  const t = G.treasure;
  return `<div class="screen">
    <h2>A Drowned Strongbox</h2>
    <p class="lede">The lock gives with a sigh of old air. Inside, packed in oilcloth against the sea:</p>
    <div class="loot-line"><span>${icon('coin', 22)} +${t.gold} gold</span></div>
    ${t.relicId ? `<div class="choice-row">${relicHTML(t.relicId, true)}</div>` : '<p class="lede" style="margin-top:24px">Only coins — but coins spend.</p>'}
    <div class="screen-actions"><button class="btn gold big" data-action="to-map">Back to the Chart</button></div>
  </div>`;
}
function endHTML(won) {
  const run = G.run;
  const depth = depthOf(Math.max(0, run.floor - 1));
  const best = Number(localStorage.getItem('tidebinder-best-depth') || 0);
  if (depth > best) localStorage.setItem('tidebinder-best-depth', String(depth));
  return `<div class="screen">
    <div class="event-art" style="width:250px">${won ? keeperArt() : creatureArt('leviathan', 222, true)}</div>
    <h2>${won ? 'The Lantern Endures' : 'The Light Goes Out'}</h2>
    <p class="lede">${won
      ? 'Below you, the Mother of Trenches turns away from the light. Above you, impossibly far, is morning. You begin the long climb, deck in hand.'
      : `At ${depth.toLocaleString('en-US')} metres the dark closes over the lantern. The trench keeps your cards. It always keeps the cards.`}</p>
    <div class="stats-row">
      <div class="panel stat-box"><div class="v">${depth.toLocaleString('en-US')} m</div><div class="k">Depth reached</div></div>
      <div class="panel stat-box"><div class="v">${run.stats.slain}</div><div class="k">Creatures slain</div></div>
      <div class="panel stat-box"><div class="v">${run.deck.length}</div><div class="k">Cards in deck</div></div>
      <div class="panel stat-box"><div class="v">${run.relics.length}</div><div class="k">Relics claimed</div></div>
      <div class="panel stat-box"><div class="v">${run.stats.goldEarned}</div><div class="k">Gold salvaged</div></div>
    </div>
    <div class="screen-actions">
      <button class="btn gold big" data-action="start">New Descent</button>
      <button class="btn ghost big" data-action="to-title">Title</button>
    </div>
    <p class="lede" style="font-size:14.5px; color:#8fb8c4">Run seed ${G.seed} — every descent charts a different trench.</p>
  </div>`;
}
function helpHTML() {
  return `<div class="overlay" data-action="close-overlay"><div class="panel" data-stop="1">
    <h2>How to Play</h2>
    <p>You are the <b>lantern keeper</b>, descending a branching trench to face the Mother of Trenches.
    Survive 13 charted rooms, build your deck as you go, and keep the light lit.</p>
    <div class="cols" style="margin-top:12px">
      <div>
        <p><b style="color:#ffd98a">Combat</b></p>
        <ul>
          <li>Each turn: <b>3 Energy</b>, draw <b>5 cards</b>. Unplayed cards are discarded.</li>
          <li>Click a card, then click its target. Self and ALL-enemy cards play on the click.</li>
          <li>The badge above a creature is its <b>intent</b> — exactly what it will do next.</li>
          <li><b>Block</b> absorbs attack damage and fades at the start of its owner's turn.</li>
        </ul>
        <p><b style="color:#ffd98a">Statuses</b></p>
        <ul>
          <li><b>Venom</b> — damage at the start of its turn, then -1.</li>
          <li><b>Vulnerable</b> — takes 50% more attack damage.</li>
          <li><b>Weak</b> — deals 25% less attack damage.</li>
          <li><b>Strength</b> — attacks deal that much extra.</li>
        </ul>
      </div>
      <div>
        <p><b style="color:#ffd98a">The descent</b></p>
        <ul>
          <li>Win battles to draft 1 of 3 cards and earn gold.</li>
          <li>Elites and treasure grant <b>relics</b> — permanent powers.</li>
          <li>Rest to heal or upgrade a card; shop to buy and thin your deck.</li>
          <li>Death is permanent. The boss ends the run, one way or the other.</li>
        </ul>
        <p><b style="color:#ffd98a">Keys</b></p>
        <ul>
          <li><kbd>1</kbd>–<kbd>9</kbd> select / play a card</li>
          <li><kbd>E</kbd> or <kbd>Space</kbd> end turn · <kbd>Esc</kbd> cancel</li>
          <li><kbd>M</kbd> chart · <kbd>D</kbd> deck · <kbd>H</kbd> help · <kbd>S</kbd> sound</li>
        </ul>
      </div>
    </div>
    <p style="margin-top:16px; text-align:center"><button class="btn gold" data-action="close-overlay">Back to the Descent</button></p>
  </div></div>`;
}
function overlayHTML() {
  const o = G.overlay;
  if (!o) return '';
  if (o.kind === 'help') return helpHTML();
  if (o.kind === 'map') {
    return `<div class="overlay" data-action="close-overlay"><div class="panel" data-stop="1" style="padding:18px 26px">
      <h2 style="text-align:center; margin-bottom:2px">The Chart</h2>${mapHTML(false)}
      <p style="text-align:center; margin-top:8px"><button class="btn gold" data-action="close-overlay">Close (M)</button></p>
    </div></div>`;
  }
  if (o.kind === 'deck' || o.kind === 'pile') {
    const cards = o.kind === 'deck' ? G.run.deck : o.cards;
    const title = o.kind === 'deck'
      ? (o.mode === 'upgrade' ? 'Choose a card to upgrade' : o.mode === 'remove' ? 'Choose a card to forget' : `Your Deck — ${cards.length} cards`)
      : o.title;
    const sorted = [...cards].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
    return `<div class="overlay" data-action="close-overlay"><div class="panel" data-stop="1" style="width:1040px">
      <h2 style="text-align:center">${esc(title)}</h2>
      <div class="deck-grid">${sorted.map((inst) => cardHTML(inst, {
        pickable: !!o.mode && !(o.mode === 'upgrade' && inst.up),
        unplayable: o.mode === 'upgrade' && inst.up,
        action: o.mode ? 'deck-pick' : '', data: '',
      })).join('') || '<p>No cards here.</p>'}</div>
      <p style="text-align:center"><button class="btn gold" data-action="close-overlay">${o.mode ? 'Cancel' : 'Close (D)'}</button></p>
    </div></div>`;
  }
  return '';
}

function render() {
  if (G.banner) { const banner = G.banner; setTimeout(() => { if (G.banner === banner) { G.banner = ''; } }, 1450); }
  const deep = G.run ? Math.max(0, G.run.floor - 1) : 0;
  let body = '';
  if (G.screen === 'title') body = titleHTML();
  else if (G.screen === 'map') {
    body = `<div class="screen" style="padding-top:58px">
      <h2 style="font-size:34px">Chart the Trench</h2>
      <p class="lede" style="margin-top:2px; font-size:16.5px">${esc(G.log)} Glowing rooms are within reach — the Mother waits at ${depthOf(13).toLocaleString('en-US')} m.</p>
      ${mapHTML(true)}</div>`;
  }
  else if (G.screen === 'battle') body = battleHTML();
  else if (G.screen === 'reward') body = rewardHTML();
  else if (G.screen === 'shop') body = shopHTML();
  else if (G.screen === 'rest') body = restHTML();
  else if (G.screen === 'event') body = eventHTML();
  else if (G.screen === 'treasure') body = treasureHTML();
  else if (G.screen === 'victory') body = endHTML(true);
  else if (G.screen === 'defeat') body = endHTML(false);
  $app.innerHTML = `${backdrop(G.seed + deep * 7 + 3, deep)}${topbarHTML()}${body}${overlayHTML()}`;
  $status.textContent = G.log.replace(/<[^>]+>/g, '');
}

// ---------- input ----------
function selectOrPlay(inst) {
  const b = G.battle;
  if (!b || G.busy || b.over) return;
  const def = cardDef(inst);
  if (def.cost > b.energy) { G.log = `Not enough Energy for <b>${esc(def.name)}</b> (needs ${def.cost}).`; sfx.click(); render(); return; }
  if (def.target === 'enemy') {
    G.selectedUid = G.selectedUid === inst.uid ? null : inst.uid;
    sfx.select();
    render();
  } else {
    playCard(inst);
  }
}
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'close-overlay' && el.classList.contains('overlay') && event.target.closest('[data-stop]')) return;
  const run = G.run;
  switch (action) {
    case 'start': sfx.select(); newRun(params.has('seed') ? Number(params.get('seed')) : (Date.now() % 2147483647)); break;
    case 'to-title': G.screen = 'title'; G.run = null; render(); break;
    case 'to-map': G.screen = 'map'; G.log = 'Choose the next room.'; sfx.click(); render(); break;
    case 'open-help': G.overlay = { kind: 'help' }; sfx.click(); render(); break;
    case 'open-deck': if (run) { G.overlay = { kind: 'deck' }; sfx.click(); render(); } break;
    case 'open-map': if (run) { G.overlay = { kind: 'map' }; sfx.click(); render(); } break;
    case 'close-overlay': G.overlay = null; sfx.click(); render(); break;
    case 'toggle-sound': setMuted(!isMuted()); if (!isMuted()) sfx.select(); render(); break;
    case 'node': {
      const node = run.map.nodes.get(el.dataset.node);
      if (node && reachableNodes().includes(node)) { sfx.select(); enterNode(node); }
      break;
    }
    case 'card': {
      const inst = G.battle?.hand.find((c) => c.uid === Number(el.dataset.uid));
      if (inst) selectOrPlay(inst);
      break;
    }
    case 'enemy': {
      const enemy = G.battle?.enemies.find((e) => e.uid === Number(el.dataset.enemy));
      const inst = G.battle?.hand.find((c) => c.uid === G.selectedUid);
      if (enemy && inst && !enemy.dead) playCard(inst, enemy);
      break;
    }
    case 'end-turn': endTurn(); break;
    case 'pile': {
      const b = G.battle;
      if (!b) break;
      const piles = { draw: [b.drawPile, `Draw Pile — ${b.drawPile.length} cards (shown sorted)`],
        discard: [b.discard, `Discard Pile — ${b.discard.length} cards`],
        exhaust: [b.exhaust, `Spent — ${b.exhaust.length} cards (gone for this combat)`] };
      const [cards, title] = piles[el.dataset.pile];
      G.overlay = { kind: 'pile', cards, title };
      sfx.click(); render();
      break;
    }
    case 'reward-card': {
      run.deck.push(makeCard(el.dataset.card));
      run.stats.cardsAdded++;
      G.log = `${CARD_BY_ID[el.dataset.card].name} joins your deck (${run.deck.length} cards). Choose the next room.`;
      G.screen = 'map'; sfx.buff(); render();
      break;
    }
    case 'reward-skip': G.screen = 'map'; G.log = 'You travel light. Choose the next room.'; render(); break;
    case 'buy-card': {
      const item = G.shop.cards[Number(el.dataset.index)];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price; item.sold = true;
        run.deck.push(makeCard(item.id)); run.stats.cardsAdded++;
        sfx.coin(); render();
      }
      break;
    }
    case 'buy-relic': {
      const s = G.shop;
      if (s.relicId && !s.relicSold && run.gold >= s.relicPrice) {
        run.gold -= s.relicPrice; s.relicSold = true;
        gainRelic(s.relicId); sfx.coin(); render();
      }
      break;
    }
    case 'buy-remove':
      if (!G.shop.removeUsed && run.gold >= G.shop.removePrice) { G.overlay = { kind: 'deck', mode: 'remove' }; render(); }
      break;
    case 'leave-shop': G.screen = 'map'; G.log = 'The crab waves a claw. Choose the next room.'; render(); break;
    case 'rest-heal': {
      const pct = hasRelic('coral-crown') ? 0.5 : 0.3;
      run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * pct));
      G.screen = 'map'; G.log = `Rested. HP ${run.hp} / ${run.maxHp}. Choose the next room.`;
      sfx.heal(); render();
      break;
    }
    case 'rest-upgrade': G.overlay = { kind: 'deck', mode: 'upgrade' }; render(); break;
    case 'deck-pick': {
      const inst = run.deck.find((c) => c.uid === Number(el.dataset.uid));
      const mode = G.overlay?.mode;
      if (!inst || !mode) break;
      if (mode === 'upgrade' && !inst.up) {
        inst.up = true;
        G.overlay = null; G.screen = 'map';
        G.log = `${CARD_BY_ID[inst.id].name} upgraded. Choose the next room.`;
        sfx.buff(); render();
      } else if (mode === 'remove') {
        run.gold -= G.shop.removePrice;
        G.shop.removeUsed = true;
        run.deck = run.deck.filter((c) => c.uid !== inst.uid);
        G.overlay = null;
        sfx.coin(); render();
      }
      break;
    }
    case 'event-choice': applyEventChoice(G.event.choices[Number(el.dataset.index)]); break;
    default: break;
  }
});
document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (G.overlay) { G.overlay = null; render(); }
    else if (G.selectedUid) { G.selectedUid = null; render(); }
    return;
  }
  if (key === 'h') { G.overlay = G.overlay?.kind === 'help' ? null : { kind: 'help' }; render(); return; }
  if (key === 's') { setMuted(!isMuted()); render(); return; }
  if (!G.run) {
    if (key === 'enter' && G.screen === 'title') newRun(Date.now() % 2147483647);
    return;
  }
  if (key === 'm') { G.overlay = G.overlay?.kind === 'map' ? null : { kind: 'map' }; render(); return; }
  if (key === 'd') { G.overlay = G.overlay?.kind === 'deck' ? null : { kind: 'deck' }; render(); return; }
  if (G.screen === 'battle' && !G.overlay) {
    if (/^[1-9]$/.test(key)) {
      const inst = G.battle.hand[Number(key) - 1];
      if (inst) selectOrPlay(inst);
    } else if (key === 'e' || key === ' ') {
      event.preventDefault();
      endTurn();
    }
  }
});

// ---------- screenshot states (?shot=...) ----------
// Real mid-run states of the same engine, arranged so the dossier cover
// shows the deck, hand, energy, enemy intents and the chart at a glance.
function shotRun(seed) {
  newRun(seed);
  const run = G.run;
  run.deck.push(makeCard('twin-currents'), makeCard('kelp-weave'), makeCard('brine-cut'),
    makeCard('biolume-heart'), makeCard('sweeping-net'), makeCard('maelstrom'));
  run.deck[0].up = true;
  run.relics = ['brass-compass', 'iron-anchor', 'venom-vial'];
  run.gold = 137;
  // Walk a plausible path so the chart shows history + open choices.
  let node = run.map.rows[0][1];
  for (let step = 0; step < 5; step++) {
    node.visited = true;
    run.currentId = node.id;
    run.floor = node.row + 1;
    node = node.next.map((id) => run.map.nodes.get(id)).sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))[0];
  }
  return node;
}
function setupShot(kind, seed) {
  if (kind === 'title') { G.screen = 'title'; render(); return; }
  const next = shotRun(seed);
  const run = G.run;
  if (kind === 'map') {
    run.hp = 54;
    G.screen = 'map';
    G.log = 'Five rooms behind you. The chart branches — every path ends at the Mother.';
    render();
    return;
  }
  if (kind === 'reward') {
    run.hp = 47;
    gainRelic('storm-conch');
    G.reward = { gold: 58, kind: 'elite', relicId: 'storm-conch', note: '',
      choices: ['maelstrom', 'abyssal-pact', 'pressure-shell'] };
    G.screen = 'reward';
    render();
    return;
  }
  // battle / boss: a composed mid-combat position.
  const boss = kind === 'boss';
  const node = boss ? run.map.nodes.get('boss') : { ...next, type: 'battle', row: 5 };
  if (boss) { node.visited = true; run.currentId = 'boss'; run.floor = 14; run.relics.push('storm-conch'); }
  run.hp = boss ? 49 : 54;
  startBattle(node);
  const b = G.battle;
  b.turn = boss ? 4 : 3;
  b.playerBlock = 9;
  b.playerStatus.str = 1;
  if (boss) {
    const minion = spawnEnemy('brine-skitter', 0);
    minion.hp = 17; minion.intent = { kind: 'attack', dmg: 6, w: 1 };
    b.enemies.push(minion);
    b.enemies[0].hp = 121;
    b.enemies[0].status.venom = 4;
    b.enemies[0].status.vuln = 2;
    b.enemies[0].intent = { kind: 'attack', dmg: 16, w: 1 };
    b.hand = [makeCard('leviathans-wake'), makeCard('lantern-strike', true), makeCard('pressure-shell'),
      makeCard('venom-bloom'), makeCard('second-lantern')];
    G.log = 'Turn 4 — she intends <b>16</b>. Your Block is 9. Spend the turn well, keeper.';
  } else {
    b.enemies = [spawnEnemy('mirror-squid', 5), spawnEnemy('kelp-wraith', 5)];
    b.enemies[0].hp = 26; b.enemies[0].status.venom = 3; b.enemies[0].status.vuln = 1;
    b.enemies[0].intent = { kind: 'attack', dmg: 4, hits: 3, w: 1 };
    b.enemies[1].hp = 31; b.enemies[1].block = 6; b.enemies[1].status.weak = 1;
    b.enemies[1].intent = { kind: 'debuff', vuln: 1, w: 1 };
    for (const e of b.enemies) e.dmgBonus = 0;
    b.hand = [makeCard('twin-currents'), makeCard('kelp-weave'), makeCard('brine-cut'),
      makeCard('lantern-flare'), makeCard('maelstrom')];
    G.log = 'Turn 3 — the Squid intends <b>4 × 3</b>; the Wraith will dim your lantern. Block is 9.';
  }
  b.energy = 3;
  b.discard = [makeCard('tide-guard'), makeCard('flare-dart'), makeCard('deep-breath'), makeCard('lantern-strike')];
  b.exhaust = [makeCard('biolume-heart')];
  b.drawPile = b.drawPile.slice(0, 6);
  G.banner = '';
  G.screen = 'battle';
  render();
}

// ---------- boot ----------
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const shot = params.get('shot');
if (shot) setupShot(shot, Number(params.get('seed') || 20261213));
else render();

// Small handle for automated play-testing of the real UI.
window.__tide = {
  G,
  summary() {
    const b = G.battle;
    return {
      screen: G.screen, busy: G.busy,
      hp: G.run?.hp, gold: G.run?.gold, deck: G.run?.deck.length,
      floor: G.run?.floor, relics: G.run?.relics.length,
      hand: b?.hand.map((c) => c.id), energy: b?.energy, turn: b?.turn,
      enemies: b?.enemies.map((e) => ({ name: e.name, hp: e.hp, dead: e.dead, intent: e.intent?.kind })),
      draw: b?.drawPile.length, discard: b?.discard.length,
    };
  },
};
