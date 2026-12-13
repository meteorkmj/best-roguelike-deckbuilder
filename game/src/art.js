// Tidebinder — all artwork is drawn here as inline SVG: the lantern keeper,
// nine trench creatures, card motifs, relic icons and UI glyphs. No image
// files, no emoji, no external assets.

const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

// Small UI glyphs (sword, shield, arrow, skull, heart, coin, drop, eye...).
const ICON_PATHS = {
  sword: 'M4 20 L16 8 M14 4 l6 6 -3 1 -4 -4 z M6 14 l4 4 M3 21 l2 -2',
  shield: 'M12 3 l7 3 v6 c0 4 -3 7 -7 9 c-4 -2 -7 -5 -7 -9 V6 z',
  up: 'M12 20 V6 M6 11 l6 -6 6 6',
  skull: 'M7 18 v-6 a5 5 0 1 1 10 0 v6 M9 21 h6 M9.5 13 h.01 M14.5 13 h.01',
  heart: 'M12 20 C6 15 4 12 4 9 a4.5 4.5 0 0 1 8 -3 a4.5 4.5 0 0 1 8 3 c0 3 -2 6 -8 11 z',
  coin: 'M12 4 a8 8 0 1 0 .01 0 M12 8 v8 M9.5 10 h4 a1.8 1.8 0 0 1 0 3.6 h-3 a1.8 1.8 0 0 0 0 3.4 h4',
  drop: 'M12 3 c3 4.5 6 8 6 11 a6 6 0 1 1 -12 0 c0 -3 3 -6.5 6 -11 z',
  eye: 'M2 12 c3 -5 6 -7 10 -7 s7 2 10 7 c-3 5 -6 7 -10 7 s-7 -2 -10 -7 z M12 12 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
  bolt: 'M13 2 L5 13 h5 l-1 9 8 -11 h-5 z',
  moon: 'M20 14 A8.5 8.5 0 1 1 10 4 a7 7 0 0 0 10 10 z',
  star: 'M12 3 l2.7 5.6 6.1 .8 -4.5 4.2 1.1 6 -5.4 -3 -5.4 3 1.1 -6 L3.2 9.4 l6.1 -.8 z',
  crown: 'M4 18 L3 8 l6 4 3 -7 3 7 6 -4 -1 10 z M4 21 h16',
  compass: 'M12 3 a9 9 0 1 0 .01 0 M15.5 8.5 L13 13 l-4.5 2.5 L11 11 z',
  pearl: 'M12 5 a7 7 0 1 0 .01 0 M9 9 a3.5 3.5 0 0 1 3 -2',
  vial: 'M10 3 h4 M11 3 v5 l-3.5 6 a5 5 0 0 0 9 0 L13 8 V3 M8 15 h8',
  conch: 'M5 19 a8 8 0 1 1 11 -9 a6 6 0 1 0 -8 7 a4 4 0 1 1 5 -5',
  lantern: 'M9 3 h6 M12 3 v3 M8 6 h8 l1.5 12 h-11 z M12 10 a2.6 2.6 0 1 0 .01 0 M8 21 h8',
  anchor: 'M12 4 a2 2 0 1 0 .01 0 M12 6 v13 M5 13 a7 7 0 0 0 14 0 M5 13 l-1.5 -3 M5 13 l3.5 -.5 M19 13 l1.5 -3 M19 13 l-3.5 -.5 M7 9 h10',
  eel: 'M3 15 c4 -7 8 3 12 -3 c2 -3 4 -3 6 -2 M17 6 l4 4 -5 1 M6 18 c3 -3 6 1 9 -2',
  map: 'M4 5 l5 -2 6 2 5 -2 v14 l-5 2 -6 -2 -5 2 z M9 3 v14 M15 5 v14',
  deck: 'M7 4 h11 v15 H7 z M4 7 v13 h11',
  sound: 'M4 10 v4 h3 l5 4 V6 l-5 4 z M15 9 a4.5 4.5 0 0 1 0 6 M17.5 6.5 a8 8 0 0 1 0 11',
  mute: 'M4 10 v4 h3 l5 4 V6 l-5 4 z M16 9 l6 6 M22 9 l-6 6',
  help: 'M12 4 a8 8 0 1 0 .01 0 M9.5 9.5 a2.6 2.6 0 1 1 3.4 2.4 c-.8 .3 -.9 .8 -.9 1.6 M12 17.5 h.01',
  chest: 'M4 10 a8 5 0 0 1 16 0 z M4 10 h16 v9 H4 z M10 13 h4 v4 h-4 z',
  shop: 'M5 9 l1.5 -4 h11 L19 9 M5 9 a3 3 0 0 0 6 0 a3 3 0 0 0 6 0 a3 3 0 0 0 2 -1 v11 H5 z',
  rest: 'M4 19 c4 -6 8 -9 16 -9 c-2 6 -6 9 -12 9 z M7 19 c1 -5 4 -9 9 -11',
  event: 'M12 3 l1.8 5.2 L19 10 l-5.2 1.8 L12 17 l-1.8 -5.2 L5 10 l5.2 -1.8 z M19 16 l.8 2.2 L22 19 l-2.2 .8 L19 22 l-.8 -2.2 L16 19 l2.2 -.8 z',
  elite: 'M12 2 l2.4 4.9 5.4.8 -3.9 3.8.9 5.4 -4.8 -2.6 -4.8 2.6.9 -5.4 -3.9 -3.8 5.4 -.8 z M12 9 v5',
  battle: 'M5 19 L17 7 M14 4 l6 6 -3 1 -4 -4 z M19 19 L7 7 M10 4 L4 10 l3 1 4 -4 z',
  boss: 'M6 20 v-7 a6 6 0 1 1 12 0 v7 M6 16 h12 M9 12.5 h.01 M15 12.5 h.01 M9 20 v-3 M12 20 v-3 M15 20 v-3 M4 7 l-2 -4 M20 7 l2 -4',
};

export function icon(name, size = 16, color = 'currentColor') {
  const d = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

// ---- card motifs: a small scene per art key, tinted by the card's hue ----
export function cardArt(art, hue) {
  const a = hsl(hue, 85, 68), b = hsl(hue, 70, 45), c = hsl((hue + 40) % 360, 90, 78), dark = hsl(hue, 60, 16);
  const glow = `<circle cx="60" cy="38" r="30" fill="${hsl(hue, 90, 60, 0.25)}"/>`;
  const bubbles = `<circle cx="18" cy="18" r="3" fill="none" stroke="${c}" opacity=".6"/><circle cx="104" cy="14" r="2.2" fill="none" stroke="${c}" opacity=".5"/><circle cx="96" cy="58" r="3.6" fill="none" stroke="${c}" opacity=".45"/><circle cx="24" cy="60" r="2" fill="none" stroke="${c}" opacity=".5"/>`;
  const scenes = {
    lantern: `${glow}<path d="M48 8 h24 M60 8 v8 M46 16 h28 l4 40 H42 z" fill="${dark}" stroke="${a}" stroke-width="3"/><circle cx="60" cy="36" r="10" fill="${c}"/><path d="M42 56 h36 M50 64 h20" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`,
    wave: `<path d="M4 46 q14 -22 28 0 t28 0 t28 0 t28 0" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path d="M4 60 q14 -18 28 0 t28 0 t28 0 t28 0" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round" opacity=".7"/><circle cx="88" cy="20" r="9" fill="${c}"/>`,
    flare: `${glow}<path d="M60 6 L66 28 L88 20 L70 36 L92 44 L68 46 L76 68 L60 50 L44 68 L52 46 L28 44 L50 36 L32 20 L54 28 z" fill="${a}"/><circle cx="60" cy="38" r="8" fill="#fff7e0"/>`,
    harpoon: `<path d="M18 64 L86 14" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path d="M86 14 l14 -6 -4 15 -8 3 z M74 26 l10 2 -7 7 z" fill="${c}"/><path d="M18 64 q16 8 30 2" fill="none" stroke="${b}" stroke-width="3"/>`,
    coral: `<path d="M60 68 V34 M60 46 C46 44 40 34 42 22 M60 40 C74 38 80 28 78 16 M48 68 C44 56 34 52 28 54 M72 68 C76 56 86 52 92 54" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="20" r="5" fill="${c}"/><circle cx="78" cy="14" r="5" fill="${c}"/><circle cx="60" cy="30" r="5" fill="${c}"/>`,
    currents: `<path d="M8 26 q26 -16 52 0 t52 0 M8 44 q26 -16 52 0 t52 0 M8 62 q26 -16 52 0 t52 0" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path d="M100 18 l10 8 -12 4 M100 36 l10 8 -12 4" fill="${c}"/>`,
    blade: `<path d="M30 66 C34 40 52 18 90 8 C84 44 62 64 34 70 z" fill="${a}"/><path d="M34 66 C52 46 70 28 88 12" stroke="${dark}" stroke-width="3" fill="none"/><path d="M22 58 l12 12 M18 72 l8 -8" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    anchor: `<circle cx="60" cy="14" r="7" fill="none" stroke="${a}" stroke-width="5"/><path d="M60 21 v40 M38 34 h44 M28 46 a32 22 0 0 0 64 0" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/><path d="M28 46 l-4 -12 M28 46 l12 -2 M92 46 l4 -12 M92 46 l-12 -2" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    net: `<path d="M16 10 h88 M16 10 q44 34 88 0 M22 24 q38 28 76 0 M32 36 q28 20 56 0 M44 46 q16 12 32 0" fill="none" stroke="${a}" stroke-width="3"/><path d="M30 12 q6 26 24 40 M60 18 v38 M90 12 q-6 26 -24 40" fill="none" stroke="${b}" stroke-width="2.4"/><circle cx="52" cy="40" r="6" fill="${c}"/><circle cx="72" cy="34" r="4.5" fill="${c}"/>`,
    lance: `<path d="M14 66 L92 16" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path d="M92 16 l16 -10 -6 18 z" fill="${c}"/><path d="M36 40 l-14 2 M48 30 l-14 0 M60 22 l-12 -3" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`,
    kelp: `<path d="M38 70 C30 48 46 36 38 14 M60 70 C52 44 68 34 60 8 M82 70 C74 48 90 38 82 16" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="30" r="4" fill="${c}"/><circle cx="74" cy="44" r="4" fill="${c}"/>`,
    bubbles: `<circle cx="42" cy="48" r="16" fill="${hsl(hue, 85, 65, 0.3)}" stroke="${a}" stroke-width="3"/><circle cx="74" cy="30" r="12" fill="${hsl(hue, 85, 65, 0.3)}" stroke="${a}" stroke-width="3"/><circle cx="88" cy="56" r="8" fill="${hsl(hue, 85, 65, 0.3)}" stroke="${a}" stroke-width="3"/><path d="M36 42 a8 8 0 0 1 6 -6 M69 25 a6 6 0 0 1 5 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    ward: `${glow}<path d="M60 6 l30 12 v20 c0 18 -13 28 -30 36 c-17 -8 -30 -18 -30 -36 V18 z" fill="${dark}" stroke="${a}" stroke-width="4"/><path d="M60 20 l4.5 10 11 1.5 -8 7.5 2 11 -9.5 -5.5 -9.5 5.5 2 -11 -8 -7.5 11 -1.5 z" fill="${c}"/>`,
    eel: `<path d="M10 52 C34 22 52 66 78 34 C88 22 98 20 108 24" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round"/><path d="M98 14 l14 10 -16 4 z" fill="${c}"/><circle cx="96" cy="24" r="3" fill="${dark}"/><path d="M28 44 l-6 12 M52 52 l-4 12" stroke="${b}" stroke-width="5" stroke-linecap="round"/>`,
    bloom: `<path d="M60 70 V40" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M60 40 C44 40 34 28 36 12 C52 14 60 24 60 40 C60 24 68 14 84 12 C86 28 76 40 60 40z" fill="${a}"/><circle cx="60" cy="34" r="7" fill="${c}"/><circle cx="42" cy="52" r="3.4" fill="${c}"/><circle cx="80" cy="56" r="3.4" fill="${c}"/>`,
    shell: `<path d="M22 62 a38 38 0 0 1 76 0 z" fill="${a}"/><path d="M60 24 v38 M38 32 l12 30 M82 32 L70 62 M26 48 l26 14 M94 48 L68 62" stroke="${dark}" stroke-width="3" opacity=".55"/><path d="M16 62 h88" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    heart: `${glow}<path d="M60 66 C38 50 30 40 30 29 a15 15 0 0 1 30 -6 a15 15 0 0 1 30 6 c0 11 -8 21 -30 37z" fill="${a}"/><path d="M42 30 a9 9 0 0 1 8 -7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
    chart: `<rect x="22" y="10" width="76" height="56" rx="6" fill="${dark}" stroke="${a}" stroke-width="3"/><path d="M34 52 q14 -24 28 -16 t24 -14" fill="none" stroke="${c}" stroke-width="3.4" stroke-dasharray="6 5"/><circle cx="34" cy="52" r="4.5" fill="${a}"/><path d="M82 18 l8 8 M90 18 l-8 8" stroke="${hsl(0, 85, 68)}" stroke-width="4" stroke-linecap="round"/>`,
    hook: `<path d="M74 8 v34 a18 18 0 1 1 -36 0" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round"/><path d="M74 8 l12 12 -16 3 z M38 42 l-14 -4 8 13 z" fill="${c}"/>`,
    vortex: `<path d="M60 38 m-30 0 a30 22 0 1 1 30 22 a22 15 0 1 0 -22 -15 a14 9 0 1 1 14 9" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="38" r="6" fill="${c}"/>`,
    leviathan: `<path d="M6 50 C30 24 66 16 96 30 L114 18 L106 42 C112 52 112 58 106 66 L96 52 C66 66 30 62 6 50z" fill="${a}"/><circle cx="94" cy="38" r="4" fill="${dark}"/><path d="M84 50 l5 8 5 -7 5 7 4 -8" fill="#fff" opacity=".9"/><path d="M40 30 q6 -12 18 -14 M34 58 q8 8 20 8" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    pact: `${glow}<circle cx="60" cy="38" r="26" fill="none" stroke="${a}" stroke-width="4"/><path d="M60 16 l6 16 17 1 -13 11 4 17 -14 -9 -14 9 4 -17 -13 -11 17 -1 z" fill="none" stroke="${c}" stroke-width="3"/>`,
    sun: `${glow}<circle cx="60" cy="38" r="17" fill="${a}"/><path d="M60 8 v10 M60 58 v10 M30 38 h10 M80 38 h10 M39 17 l7 7 M74 52 l7 7 M81 17 l-7 7 M46 52 l-7 7" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M8 72 q13 -9 26 0 t26 0 t26 0 t26 0" fill="none" stroke="${b}" stroke-width="4"/>`,
    wind: `<path d="M12 30 h52 a12 12 0 1 0 -12 -12 M8 46 h70 a12 12 0 1 1 -12 12 M16 62 h34" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/>`,
  };
  const body = scenes[art] || scenes.wave;
  return `<svg viewBox="0 0 120 76" class="card-art-svg" aria-hidden="true"><rect width="120" height="76" fill="${hsl(hue, 55, 13)}"/>${bubbles}${body}</svg>`;
}

// ---- the lantern keeper (player) ----
export function keeperArt() {
  return `<svg viewBox="0 0 220 260" class="creature-svg" aria-hidden="true">
    <defs><radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="45%" stop-color="#ffc85e" stop-opacity=".45"/><stop offset="100%" stop-color="#ffc85e" stop-opacity="0"/>
    </radialGradient></defs>
    <ellipse cx="110" cy="244" rx="62" ry="12" fill="#000" opacity=".35"/>
    <circle cx="168" cy="150" r="72" fill="url(#lampGlow)"/>
    <path d="M86 128 q-16 44 -10 92 l22 0 q2 -40 8 -64 q6 24 8 64 l22 0 q6 -48 -10 -92 z" fill="#274b63"/>
    <path d="M76 220 h24 l2 14 H72 z M112 220 h26 l4 14 h-32 z" fill="#17303f"/>
    <path d="M72 78 q38 -18 76 0 l8 58 q-46 16 -92 0 z" fill="#2e6b7a"/>
    <path d="M72 78 q38 -18 76 0 l3 22 q-41 -14 -82 0 z" fill="#3d8b96"/>
    <rect x="98" y="96" width="24" height="34" rx="6" fill="#c9973f"/>
    <circle cx="110" cy="104" r="5" fill="#ffe9a8"/><circle cx="110" cy="118" r="5" fill="#7fd4c9"/>
    <path d="M74 86 q-26 18 -30 52 l16 6 q6 -26 20 -38 z" fill="#2e6b7a"/>
    <path d="M146 86 q24 12 30 40 l-15 7 q-6 -22 -19 -32 z" fill="#2e6b7a"/>
    <circle cx="110" cy="52" r="34" fill="#b8863b"/>
    <circle cx="110" cy="52" r="34" fill="none" stroke="#8a6224" stroke-width="4"/>
    <circle cx="110" cy="54" r="24" fill="#12303e"/>
    <circle cx="110" cy="54" r="24" fill="none" stroke="#e0aa4e" stroke-width="4"/>
    <ellipse cx="102" cy="56" rx="11" ry="13" fill="#f2c99a"/>
    <circle cx="99" cy="54" r="2.6" fill="#20303a"/><circle cx="109" cy="54" r="2.6" fill="#20303a"/>
    <path d="M98 66 q6 4 12 0" stroke="#8a5a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M92 40 a20 20 0 0 1 14 -8" stroke="#cfeef2" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="82" cy="42" r="4" fill="#8a6224"/><circle cx="138" cy="42" r="4" fill="#8a6224"/><circle cx="110" cy="20" r="4" fill="#8a6224"/>
    <path d="M160 124 q8 -8 16 0" stroke="#8a6224" stroke-width="4" fill="none"/>
    <path d="M152 128 h32 l4 44 h-40 z" fill="#3a2c14" stroke="#c9973f" stroke-width="3.4"/>
    <circle cx="168" cy="150" r="12" fill="#ffe9a8"/>
    <path d="M156 138 h24 M155 162 h26" stroke="#c9973f" stroke-width="2.6"/>
    <path d="M44 138 q-8 6 -4 14 M40 160 q-6 8 0 14" stroke="#7fd4c9" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
  </svg>`;
}

// ---- trench creatures, one silhouette family per art key ----
export function creatureArt(art, hue, big = false) {
  const a = hsl(hue, 62, 52), b = hsl(hue, 70, 36), c = hsl((hue + 36) % 360, 92, 72), dark = hsl(hue, 65, 18);
  const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r + 2.6}" fill="#fff8e6"/><circle cx="${x}" cy="${y}" r="${r}" fill="#14202a"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
  const glowEye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const bodies = {
    crab: `<ellipse cx="110" cy="216" rx="70" ry="11" fill="#000" opacity=".35"/>
      <path d="M52 168 q-34 6 -40 34 M62 182 q-30 12 -30 36 M168 168 q34 6 40 34 M158 182 q30 12 30 36" stroke="${b}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M44 128 q-30 -26 -52 -14 q4 30 34 34 q14 2 20 -8 z M176 128 q30 -26 52 -14 q-4 30 -34 34 q-14 2 -20 -8 z" fill="${a}"/>
      <path d="M40 118 q-14 -16 -30 -14 M180 118 q14 -16 30 -14" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="110" cy="150" rx="66" ry="46" fill="${a}"/>
      <path d="M52 138 q58 -26 116 0 M60 164 q50 20 100 0" stroke="${b}" stroke-width="5" fill="none" opacity=".8"/>
      <path d="M84 108 l-8 -26 M110 102 v-28 M136 108 l8 -26" stroke="${b}" stroke-width="6" stroke-linecap="round"/>
      ${glowEye(76, 76, 5)}${glowEye(110, 68, 5)}${glowEye(144, 76, 5)}
      <path d="M88 168 q22 12 44 0 l-6 12 h-32 z" fill="${dark}"/>`,
    jelly: `<ellipse cx="110" cy="224" rx="52" ry="9" fill="#000" opacity=".3"/>
      <path d="M64 118 q-10 44 4 78 M88 126 q-6 48 6 84 M112 128 q0 50 10 82 M136 126 q6 48 -4 80 M156 116 q12 42 0 74" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/>
      <path d="M40 122 a70 62 0 0 1 140 0 q-18 12 -35 0 q-17 12 -35 0 q-18 12 -35 0 q-17 12 -35 0z" fill="${hsl(hue, 80, 66, 0.88)}"/>
      <path d="M62 92 a48 40 0 0 1 44 -30" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>
      <circle cx="88" cy="96" r="9" fill="${c}" opacity=".8"/><circle cx="126" cy="84" r="7" fill="${c}" opacity=".7"/><circle cx="140" cy="106" r="6" fill="${c}" opacity=".7"/>
      ${eye(92, 112, 4.4)}${eye(128, 112, 4.4)}`,
    wraith: `<ellipse cx="110" cy="226" rx="48" ry="9" fill="#000" opacity=".35"/>
      <path d="M110 26 q52 10 50 74 q-2 56 -16 96 l-14 -26 -12 30 -12 -30 -14 26 q-14 -40 -16 -96 q-2 -64 34 -74z" fill="${hsl(hue, 55, 34, 0.94)}"/>
      <path d="M76 60 q-24 40 -16 92 M144 60 q24 40 16 92" stroke="${a}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M84 44 q26 -12 52 0" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${glowEye(92, 84, 5)}${glowEye(128, 84, 5)}
      <ellipse cx="110" cy="116" rx="11" ry="16" fill="${dark}"/>
      <path d="M70 150 q14 10 28 2 M122 152 q14 8 28 -2" stroke="${c}" stroke-width="4" fill="none" opacity=".8"/>`,
    shellback: `<ellipse cx="110" cy="218" rx="74" ry="11" fill="#000" opacity=".35"/>
      <path d="M56 190 q-14 18 -8 28 h22 q4 -14 2 -28 z M150 190 q14 18 8 28 h-22 q-4 -14 -2 -28z" fill="${b}"/>
      <path d="M28 176 a84 78 0 0 1 164 0 z" fill="${a}"/>
      <path d="M110 98 v78 M66 112 l26 64 M154 112 l-26 64 M36 146 l52 30 M184 146 l-52 30" stroke="${dark}" stroke-width="5" opacity=".5"/>
      <path d="M84 122 h52 l-8 34 h-36 z" fill="${hsl(hue, 70, 62)}" opacity=".85"/>
      <circle cx="196" cy="168" r="17" fill="${b}"/>${eye(200, 162, 3.6)}
      <path d="M188 182 q10 5 20 0" stroke="${dark}" stroke-width="3.4" fill="none"/>
      <path d="M28 176 h164" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
    bell: `<ellipse cx="110" cy="224" rx="56" ry="10" fill="#000" opacity=".35"/>
      <path d="M84 34 q26 -20 52 0" stroke="${b}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M110 22 a58 66 0 0 1 58 66 l10 66 q-68 20 -136 0 l10 -66 a58 66 0 0 1 58 -66z" fill="${a}"/>
      <path d="M52 154 q58 18 116 0" stroke="${b}" stroke-width="7" fill="none"/>
      <path d="M72 60 a44 52 0 0 0 -14 60" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".45"/>
      <circle cx="110" cy="182" r="17" fill="${dark}"/>${glowEye(103, 180, 3.6)}${glowEye(118, 180, 3.6)}
      <path d="M62 96 h96 M68 122 h84" stroke="${b}" stroke-width="5" opacity=".7"/>
      <circle cx="110" cy="78" r="9" fill="${c}"/>`,
    squid: `<ellipse cx="110" cy="228" rx="54" ry="9" fill="#000" opacity=".3"/>
      <path d="M70 150 q-16 40 -4 70 M92 158 q-8 42 4 66 M118 158 q4 44 16 64 M142 150 q18 38 8 68" stroke="${a}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M110 18 q54 26 50 84 q-3 44 -26 62 h-48 q-23 -18 -26 -62 q-4 -58 50 -84z" fill="${hsl(hue, 68, 56)}"/>
      <path d="M64 66 q-30 -6 -40 -30 q30 -4 46 16z M156 66 q30 -6 40 -30 q-30 -4 -46 16z" fill="${b}"/>
      <path d="M84 44 a40 52 0 0 1 30 -20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".5"/>
      ${eye(90, 106, 6)}${eye(130, 106, 6)}
      <path d="M98 136 q12 8 24 0" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="76" cy="82" r="5" fill="${c}"/><circle cx="146" cy="78" r="5" fill="${c}"/><circle cx="110" cy="62" r="5" fill="${c}"/>`,
    angler: `<ellipse cx="110" cy="220" rx="72" ry="11" fill="#000" opacity=".4"/>
      <path d="M110 58 q14 -38 52 -44" stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="168" cy="16" r="26" fill="${c}" opacity=".3"/><circle cx="168" cy="16" r="12" fill="${c}"/>
      <path d="M26 128 q10 -62 84 -66 q74 4 84 66 q-8 58 -84 62 q-76 -4 -84 -62z" fill="${a}"/>
      <path d="M182 108 q26 -18 34 -42 q10 34 -12 58z M40 178 q-24 14 -26 36 q24 -2 36 -24z" fill="${b}"/>
      <path d="M52 150 q58 34 116 0 q-8 30 -58 32 q-50 -2 -58 -32z" fill="${dark}"/>
      <path d="M64 156 l7 16 7 -14 8 16 7 -15 8 15 7 -14 8 14 6 -13" fill="#fff8e6"/>
      ${glowEye(84, 104, 5.4)}${glowEye(138, 104, 5.4)}
      <circle cx="58" cy="124" r="4.4" fill="${c}"/><circle cx="164" cy="124" r="4.4" fill="${c}"/><circle cx="110" cy="84" r="4.4" fill="${c}"/>`,
    brute: `<ellipse cx="110" cy="222" rx="70" ry="11" fill="#000" opacity=".4"/>
      <path d="M52 108 q-38 14 -36 58 q2 30 30 34 l14 -30 q-16 -6 -14 -24 q2 -20 20 -28z M168 108 q38 14 36 58 q-2 30 -30 34 l-14 -30 q16 -6 14 -24 q-2 -20 -20 -28z" fill="${b}"/>
      <path d="M62 84 q48 -26 96 0 l12 104 q-60 22 -120 0z" fill="${a}"/>
      <path d="M76 70 q-6 -34 14 -48 M110 62 q0 -38 20 -50 M144 70 q8 -32 -8 -48" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="90" cy="20" r="7" fill="${c}"/><circle cx="132" cy="10" r="7" fill="${c}"/><circle cx="136" cy="20" r="6" fill="${c}"/>
      ${glowEye(90, 106, 5)}${glowEye(130, 106, 5)}
      <path d="M84 140 q26 14 52 0 l-6 16 h-40z" fill="${dark}"/>
      <path d="M70 168 h80" stroke="${b}" stroke-width="6" stroke-linecap="round"/>`,
    leviathan: `<ellipse cx="110" cy="226" rx="86" ry="12" fill="#000" opacity=".45"/>
      <path d="M8 150 q40 -66 118 -70 l52 -34 q10 34 -6 62 q16 26 6 60 l-52 -32 q-78 -4 -118 14z" fill="${a}"/>
      <path d="M30 138 q70 26 138 4" stroke="${b}" stroke-width="7" fill="none"/>
      <path d="M58 96 q8 -30 34 -42 M84 88 q14 -26 38 -32" stroke="${b}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M128 128 l8 18 8 -16 8 16 8 -15 7 13" fill="#fff8e6"/>
      ${glowEye(146, 104, 6)}
      <circle cx="66" cy="118" r="5" fill="${c}"/><circle cx="92" cy="108" r="5" fill="${c}"/><circle cx="118" cy="116" r="5" fill="${c}"/>
      <path d="M44 164 q10 22 34 26 M96 168 q12 18 34 18" stroke="${b}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="176" cy="52" r="30" fill="${c}" opacity=".22"/><circle cx="176" cy="52" r="11" fill="${c}"/>`,
  };
  const body = bodies[art] || bodies.jelly;
  return `<svg viewBox="0 0 220 240" class="creature-svg${big ? ' big' : ''}" aria-hidden="true">${body}</svg>`;
}

// Decorative trench backdrop: rock silhouettes, god-rays, plankton specks.
// `seed` shifts the specks so each screen feels like a different depth.
export function backdrop(seed = 1, deep = 0) {
  let s = seed * 2654435761 % 4294967296;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  let specks = '';
  for (let i = 0; i < 70; i++) {
    specks += `<circle cx="${(rnd() * 1280).toFixed(0)}" cy="${(rnd() * 800).toFixed(0)}" r="${(0.8 + rnd() * 2).toFixed(1)}" fill="#bfe9ef" opacity="${(0.12 + rnd() * 0.4).toFixed(2)}"/>`;
  }
  let kelp = '';
  for (let i = 0; i < 9; i++) {
    const x = 30 + rnd() * 1220, h = 90 + rnd() * 170, lean = (rnd() - 0.5) * 60;
    kelp += `<path d="M${x.toFixed(0)} 800 q${lean.toFixed(0)} ${(-h / 2).toFixed(0)} ${(lean / 2).toFixed(0)} ${(-h).toFixed(0)}" stroke="#0d3a3a" stroke-width="${(5 + rnd() * 6).toFixed(0)}" fill="none" stroke-linecap="round" opacity=".8"/>`;
  }
  const top = Math.max(0, 0.34 - deep * 0.03);
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#14425e"/><stop offset="42%" stop-color="#0b2c44"/><stop offset="100%" stop-color="#04141f"/>
    </linearGradient></defs>
    <rect width="1280" height="800" fill="url(#sea)"/>
    <g opacity="${top.toFixed(2)}" fill="#9fd8e8">
      <polygon points="180,0 300,0 430,800 240,800"/><polygon points="520,0 600,0 760,800 620,800"/>
      <polygon points="880,0 1010,0 1180,800 1010,800"/>
    </g>
    ${specks}
    <path d="M0 800 V640 q90 -70 170 -30 q70 34 150 6 q90 -32 170 10 q80 40 160 4 q90 -38 170 2 q80 38 160 0 q90 -40 170 -6 q60 26 130 0 V800z" fill="#06202e"/>
    <path d="M0 800 V716 q140 -52 280 -18 q150 36 300 -6 q160 -44 320 -4 q170 42 380 -10 V800z" fill="#04161f"/>
    ${kelp}
  </svg>`;
}
