// Tidebinder — card, relic, enemy and event definitions.
// Every name, creature and effect here is original to this game.
//
// Card fields: cost (energy), type, rarity, target ('enemy' | 'all' | 'self'),
// art (motif key drawn by art.js), hue (card-art tint), text, and fx, the
// machine-readable effect the engine resolves. `up` overrides fields when the
// card is upgraded at a rest site; `upText` is its upgraded description.

export const CARDS = [
  // ---- starting deck ----
  { id: 'lantern-strike', name: 'Lantern Strike', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', art: 'lantern', hue: 42,
    text: 'Deal 6 damage.', fx: { dmg: 6 }, upText: 'Deal 9 damage.', up: { fx: { dmg: 9 } } },
  { id: 'tide-guard', name: 'Tide Guard', cost: 1, type: 'Skill', rarity: 'starter', target: 'self', art: 'wave', hue: 199,
    text: 'Gain 5 Block.', fx: { block: 5 }, upText: 'Gain 8 Block.', up: { fx: { block: 8 } } },
  { id: 'flare-dart', name: 'Flare Dart', cost: 0, type: 'Attack', rarity: 'starter', target: 'enemy', art: 'flare', hue: 24,
    text: 'Deal 3 damage. Apply 1 Vulnerable.', fx: { dmg: 3, vuln: 1 }, upText: 'Deal 5 damage. Apply 2 Vulnerable.', up: { fx: { dmg: 5, vuln: 2 } } },

  // ---- common attacks ----
  { id: 'harpoon-jab', name: 'Harpoon Jab', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'harpoon', hue: 205,
    text: 'Deal 8 damage.', fx: { dmg: 8 }, upText: 'Deal 11 damage.', up: { fx: { dmg: 11 } } },
  { id: 'coral-shard', name: 'Coral Shard', cost: 0, type: 'Attack', rarity: 'common', target: 'enemy', art: 'coral', hue: 350,
    text: 'Deal 4 damage.', fx: { dmg: 4 }, upText: 'Deal 6 damage.', up: { fx: { dmg: 6 } } },
  { id: 'twin-currents', name: 'Twin Currents', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'currents', hue: 188,
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, upText: 'Deal 6 damage twice.', up: { fx: { dmg: 6, hits: 2 } } },
  { id: 'brine-cut', name: 'Brine Cut', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'blade', hue: 152,
    text: 'Deal 5 damage. Apply 3 Venom.', fx: { dmg: 5, venom: 3 }, upText: 'Deal 7 damage. Apply 5 Venom.', up: { fx: { dmg: 7, venom: 5 } } },
  { id: 'anchor-drop', name: 'Anchor Drop', cost: 2, type: 'Attack', rarity: 'common', target: 'enemy', art: 'anchor', hue: 222,
    text: 'Deal 15 damage.', fx: { dmg: 15 }, upText: 'Deal 20 damage.', up: { fx: { dmg: 20 } } },
  { id: 'sweeping-net', name: 'Sweeping Net', cost: 1, type: 'Attack', rarity: 'common', target: 'all', art: 'net', hue: 96,
    text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5 }, upText: 'Deal 8 damage to ALL enemies.', up: { fx: { dmg: 8 } } },
  { id: 'pressure-lance', name: 'Pressure Lance', cost: 2, type: 'Attack', rarity: 'common', target: 'enemy', art: 'lance', hue: 262,
    text: 'Deal 11 damage. Draw 1 card.', fx: { dmg: 11, draw: 1 }, upText: 'Deal 15 damage. Draw 1 card.', up: { fx: { dmg: 15, draw: 1 } } },

  // ---- common skills ----
  { id: 'kelp-weave', name: 'Kelp Weave', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'kelp', hue: 132,
    text: 'Gain 8 Block.', fx: { block: 8 }, upText: 'Gain 11 Block.', up: { fx: { block: 11 } } },
  { id: 'deep-breath', name: 'Deep Breath', cost: 0, type: 'Skill', rarity: 'common', target: 'self', art: 'bubbles', hue: 190,
    text: 'Draw 2 cards. Exhaust.', fx: { draw: 2 }, exhaust: true, upText: 'Draw 3 cards. Exhaust.', up: { fx: { draw: 3 } } },
  { id: 'lantern-flare', name: 'Lantern Flare', cost: 1, type: 'Skill', rarity: 'common', target: 'all', art: 'flare', hue: 48,
    text: 'Apply 2 Weak to ALL enemies.', fx: { weak: 2 }, upText: 'Apply 3 Weak to ALL enemies.', up: { fx: { weak: 3 } } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'wind', hue: 168,
    text: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 }, upText: 'Gain 9 Block. Draw 1 card.', up: { fx: { block: 9, draw: 1 } } },
  { id: 'salt-ward', name: 'Salt Ward', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', art: 'ward', hue: 280,
    text: 'Apply 2 Vulnerable and 2 Weak.', fx: { vuln: 2, weak: 2 }, upText: 'Apply 3 Vulnerable and 3 Weak.', up: { fx: { vuln: 3, weak: 3 } } },
  { id: 'glass-eel-dash', name: 'Glass Eel Dash', cost: 0, type: 'Skill', rarity: 'common', target: 'self', art: 'eel', hue: 176,
    text: 'Gain 4 Block. Gain 1 Energy. Exhaust.', fx: { block: 4, energy: 1 }, exhaust: true,
    upText: 'Gain 7 Block. Gain 1 Energy. Exhaust.', up: { fx: { block: 7, energy: 1 } } },

  // ---- uncommon ----
  { id: 'riptide', name: 'Riptide', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'currents', hue: 210,
    text: 'Deal 7 damage. Gain 1 Energy.', fx: { dmg: 7, energy: 1 }, upText: 'Deal 10 damage. Gain 1 Energy.', up: { fx: { dmg: 10, energy: 1 } } },
  { id: 'venom-bloom', name: 'Venom Bloom', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'all', art: 'bloom', hue: 300,
    text: 'Apply 4 Venom to ALL enemies.', fx: { venom: 4 }, upText: 'Apply 6 Venom to ALL enemies.', up: { fx: { venom: 6 } } },
  { id: 'pressure-shell', name: 'Pressure Shell', cost: 2, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'shell', hue: 36,
    text: 'Gain 16 Block.', fx: { block: 16 }, upText: 'Gain 22 Block.', up: { fx: { block: 22 } } },
  { id: 'biolume-heart', name: 'Biolume Heart', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', art: 'heart', hue: 322,
    text: 'Gain 2 Strength.', fx: { str: 2 }, upText: 'Gain 3 Strength.', up: { fx: { str: 3 } } },
  { id: 'coral-armor', name: 'Coral Armor', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', art: 'coral', hue: 14,
    text: 'At the start of your turn, gain 3 Block.', fx: { power: { turnBlock: 3 } },
    upText: 'At the start of your turn, gain 5 Block.', up: { fx: { power: { turnBlock: 5 } } } },
  { id: 'chart-the-dark', name: 'Chart the Dark', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'chart', hue: 232,
    text: 'Draw 3 cards. Exhaust.', fx: { draw: 3 }, exhaust: true, upText: 'Draw 4 cards. Exhaust.', up: { fx: { draw: 4 } } },
  { id: 'barbed-hook', name: 'Barbed Hook', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'hook', hue: 0,
    text: 'Deal 6 damage. Apply 2 Vulnerable.', fx: { dmg: 6, vuln: 2 }, upText: 'Deal 9 damage. Apply 3 Vulnerable.', up: { fx: { dmg: 9, vuln: 3 } } },
  { id: 'mending-tide', name: 'Mending Tide', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'wave', hue: 158,
    text: 'Heal 6 HP. Exhaust.', fx: { heal: 6 }, exhaust: true, upText: 'Heal 10 HP. Exhaust.', up: { fx: { heal: 10 } } },
  { id: 'storm-spear', name: 'Storm Spear', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'lance', hue: 248,
    text: 'Deal 9 damage twice.', fx: { dmg: 9, hits: 2 }, upText: 'Deal 12 damage twice.', up: { fx: { dmg: 12, hits: 2 } } },

  // ---- rare ----
  { id: 'maelstrom', name: 'Maelstrom', cost: 2, type: 'Attack', rarity: 'rare', target: 'all', art: 'vortex', hue: 196,
    text: 'Deal 10 damage and apply 2 Vulnerable to ALL enemies.', fx: { dmg: 10, vuln: 2 },
    upText: 'Deal 14 damage and apply 3 Vulnerable to ALL enemies.', up: { fx: { dmg: 14, vuln: 3 } } },
  { id: 'leviathans-wake', name: "Leviathan's Wake", cost: 3, type: 'Attack', rarity: 'rare', target: 'all', art: 'leviathan', hue: 216,
    text: 'Deal 22 damage to ALL enemies.', fx: { dmg: 22 }, upText: 'Deal 30 damage to ALL enemies.', up: { fx: { dmg: 30 } } },
  { id: 'abyssal-pact', name: 'Abyssal Pact', cost: 2, type: 'Power', rarity: 'rare', target: 'self', art: 'pact', hue: 272,
    text: 'Draw 1 extra card each turn.', fx: { power: { extraDraw: 1 } },
    upText: 'Draw 1 extra card each turn. Gain 1 Strength.', up: { fx: { power: { extraDraw: 1 }, str: 1 } } },
  { id: 'second-lantern', name: 'Second Lantern', cost: 2, type: 'Power', rarity: 'rare', target: 'self', art: 'lantern', hue: 52,
    text: 'Gain 1 Energy at the start of each turn.', fx: { power: { extraEnergy: 1 } },
    upText: 'Gain 1 Energy at the start of each turn. Draw 1 card.', up: { fx: { power: { extraEnergy: 1 }, draw: 1 } } },
  { id: 'venom-glands', name: 'Venom Glands', cost: 1, type: 'Power', rarity: 'rare', target: 'self', art: 'bloom', hue: 116,
    text: 'At the start of your turn, apply 2 Venom to ALL enemies.', fx: { power: { venomAura: 2 } },
    upText: 'At the start of your turn, apply 3 Venom to ALL enemies.', up: { fx: { power: { venomAura: 3 } } } },
  { id: 'sunken-sun', name: 'The Sunken Sun', cost: 2, type: 'Skill', rarity: 'rare', target: 'self', art: 'sun', hue: 44,
    text: 'Heal 10 HP. Gain 10 Block. Exhaust.', fx: { heal: 10, block: 10 }, exhaust: true,
    upText: 'Heal 16 HP. Gain 14 Block. Exhaust.', up: { fx: { heal: 16, block: 14 } } },
  { id: 'trench-reaper', name: 'Trench Reaper', cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'blade', hue: 340,
    text: 'Deal 16 damage. If this kills, gain 2 Energy and draw 2.', fx: { dmg: 16, reap: true },
    upText: 'Deal 22 damage. If this kills, gain 2 Energy and draw 2.', up: { fx: { dmg: 22, reap: true } } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'lantern-strike', 'lantern-strike', 'lantern-strike', 'lantern-strike',
  'tide-guard', 'tide-guard', 'tide-guard', 'tide-guard',
  'flare-dart', 'deep-breath',
];

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', hue: 42, text: 'Draw 2 extra cards on the first turn of each combat.' },
  { id: 'salt-pearl', name: 'Salt Pearl', icon: 'pearl', hue: 190, text: 'Raise max HP by 8 and heal 8.' },
  { id: 'iron-anchor', name: 'Iron Anchor', icon: 'anchor', hue: 222, text: 'Start each combat with 10 Block.' },
  { id: 'glass-eel', name: 'Glass Eel', icon: 'eel', hue: 176, text: 'Gain 2 Energy on the first turn of each combat.' },
  { id: 'venom-vial', name: 'Venom Vial', icon: 'vial', hue: 116, text: 'All enemies start combat with 3 Venom.' },
  { id: 'lantern-oil', name: 'Lantern Oil', icon: 'lantern', hue: 48, text: 'Heal 4 HP after each combat.' },
  { id: 'tide-coin', name: 'Tide Coin', icon: 'coin', hue: 52, text: 'Gain 25% more gold. Shop prices are 20% lower.' },
  { id: 'storm-conch', name: 'Storm Conch', icon: 'conch', hue: 300, text: 'Start each combat with 1 Strength.' },
  { id: 'coral-crown', name: 'Coral Crown', icon: 'crown', hue: 350, text: 'Resting heals 50% of max HP instead of 30%.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// Enemy moves: attack (dmg x hits), block, buff (Strength), debuff (Weak /
// Vulnerable on the player), summon (adds a named minion, once per move use).
export const ENEMIES = [
  { id: 'brine-skitter', name: 'Brine Skitter', hp: [24, 30], art: 'crab', hue: 14, tier: 'normal',
    moves: [{ kind: 'attack', dmg: 6, w: 3 }, { kind: 'attack', dmg: 3, hits: 2, w: 2 }, { kind: 'block', amt: 6, w: 1 }] },
  { id: 'glass-jelly', name: 'Glass Jelly', hp: [20, 26], art: 'jelly', hue: 288, tier: 'normal',
    moves: [{ kind: 'attack', dmg: 5, w: 2 }, { kind: 'debuff', weak: 1, w: 2 }, { kind: 'attack', dmg: 8, w: 1 }] },
  { id: 'kelp-wraith', name: 'Kelp Wraith', hp: [28, 34], art: 'wraith', hue: 140, tier: 'normal',
    moves: [{ kind: 'attack', dmg: 7, w: 3 }, { kind: 'debuff', vuln: 1, w: 2 }, { kind: 'buff', str: 1, w: 1 }] },
  { id: 'shellback', name: 'Shellback', hp: [38, 46], art: 'shellback', hue: 36, tier: 'normal',
    moves: [{ kind: 'block', amt: 10, w: 2 }, { kind: 'attack', dmg: 9, w: 3 }, { kind: 'buff', str: 2, w: 1 }] },
  { id: 'drowned-bell', name: 'Drowned Bell', hp: [32, 40], art: 'bell', hue: 48, tier: 'normal',
    moves: [{ kind: 'attack', dmg: 6, hits: 2, w: 2 }, { kind: 'debuff', weak: 2, w: 1 }, { kind: 'attack', dmg: 11, w: 2 }] },
  { id: 'mirror-squid', name: 'Mirror Squid', hp: [34, 42], art: 'squid', hue: 204, tier: 'normal',
    moves: [{ kind: 'attack', dmg: 4, hits: 3, w: 2 }, { kind: 'block', amt: 8, w: 1 }, { kind: 'debuff', vuln: 2, w: 1 }] },
  { id: 'lantern-angler', name: 'Lantern Angler', hp: [60, 69], art: 'angler', hue: 262, tier: 'elite',
    moves: [{ kind: 'attack', dmg: 12, w: 3 }, { kind: 'summon', id: 'glass-jelly', w: 1 }, { kind: 'debuff', weak: 2, vuln: 1, w: 1 }, { kind: 'buff', str: 2, w: 1 }] },
  { id: 'coral-brute', name: 'Coral Brute', hp: [72, 83], art: 'brute', hue: 350, tier: 'elite',
    moves: [{ kind: 'attack', dmg: 14, w: 3 }, { kind: 'block', amt: 14, w: 1 }, { kind: 'attack', dmg: 7, hits: 2, w: 2 }, { kind: 'buff', str: 2, w: 1 }] },
  { id: 'mother-of-trenches', name: 'Mother of Trenches', hp: [156, 156], art: 'leviathan', hue: 222, tier: 'boss',
    moves: [{ kind: 'attack', dmg: 16, w: 3 }, { kind: 'summon', id: 'brine-skitter', w: 1 }, { kind: 'attack', dmg: 8, hits: 2, w: 2 },
            { kind: 'debuff', weak: 2, vuln: 2, w: 1 }, { kind: 'buff', str: 3, w: 1 }, { kind: 'block', amt: 18, w: 1 }] },
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export const EVENTS = [
  { id: 'wreck', title: 'A Wrecked Bathysphere', art: 'bell', hue: 210,
    body: 'A brass diving bell rests on the silt, its porthole dark. Something glints inside — and something else may still be holding it.',
    choices: [
      { label: 'Pry it open', detail: 'Gain a random relic. Lose 8 HP.', fx: { relic: true, hp: -8 } },
      { label: 'Salvage the fittings', detail: 'Gain 70 gold.', fx: { gold: 70 } },
      { label: 'Leave it sleeping', detail: 'Heal 10 HP.', fx: { heal: 10 } },
    ] },
  { id: 'shrine', title: 'Shrine of the Ninth Tide', art: 'sun', hue: 48,
    body: 'Nine stone hands cup a still pool of light. The water shows your deck, rearranged — one card brighter, one card gone.',
    choices: [
      { label: 'Offer a card', detail: 'Remove a random card. Upgrade a random card.', fx: { removeRandom: true, upgradeRandom: true } },
      { label: 'Drink the light', detail: 'Heal 18 HP.', fx: { heal: 18 } },
      { label: 'Take the offering coins', detail: 'Gain 55 gold. Gain a curse of Weak next combat.', fx: { gold: 55, curseWeak: true } },
    ] },
  { id: 'whale', title: 'The Slow Whale', art: 'leviathan', hue: 196,
    body: 'A whale older than the trench drifts past, barnacled with tiny lanterns. It regards you with one enormous, patient eye.',
    choices: [
      { label: 'Ride in its wake', detail: 'Gain a rare card.', fx: { rareCard: true } },
      { label: 'Trade stories', detail: 'Gain 45 gold and heal 8 HP.', fx: { gold: 45, heal: 8 } },
    ] },
];
