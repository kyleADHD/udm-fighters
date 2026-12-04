'use strict';

const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d');
const floor = 366;
const fighterScale = 1.20;
const fighterSpacing = 64;
const width = 960;
const height = 450;
ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
const step = 1 / 120;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const keys = new Set();
const pressed = new Set();

const bindings = [
  { left: 'KeyA', right: 'KeyD', jump: 'KeyW', guard: 'KeyS', jab: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', guard: 'ArrowDown', jab: 'KeyJ', kick: 'KeyK', special: 'KeyL' },
];
const roster = [
  { name: 'Brigette', color: '#b7b9ff', special: 'Laptop Toss', move: 'laptop' },
  { name: 'Tyron', color: '#ff8b7d', special: 'Hotfix Dash', move: 'rush' },
  { name: 'Samantha', color: '#f3a9d5', special: 'Donut Volley', move: 'donuts' },
  { name: 'Kyle', color: '#ade28b', special: 'Monster Barrage', move: 'cans' },
];
const attacks = {
  jab: { end: .30, active: .09, range: 83, damage: 8, push: 125, stun: .20, gain: 10 },
  kick: { end: .49, active: .19, range: 110, damage: 14, push: 195, stun: .29, gain: 15 },
  laptop: { end: .60, active: .24, projectile: true, cost: 40, damage: 20, push: 220, stun: .31, gain: 0 },
  rush: { end: .52, active: .13, window: .18, range: 92, cost: 40, damage: 23, push: 270, stun: .35, gain: 0 },
  donuts: { end: .65, active: .27, projectile: true, cost: 40, damage: 4, chip: 1, push: 108, stun: .16, gain: 0 },
  cans: { end: .59, active: .22, projectile: true, cost: 40, damage: 7, chip: 1, push: 145, stun: .19, gain: 0 },
};
// Each trajectory defines the launch distance, height, horizontal speed, and vertical velocity.
const projectilePatterns = {
  laptop: { gravity: 320, paths: [[72, 109, 540, -64]] },
  donuts: { gravity: 110, paths: [-2, -1, 0, 1, 2].map(offset => [
    72 - Math.abs(offset) * 6, 104 - offset * 11, 540 - Math.abs(offset) * 42, offset * 35 - 10,
  ]) },
  cans: { gravity: 190, paths: [[69, 121, 660, -34], [52, 103, 626, -4], [40, 85, 595, 21]] },
};
const backgrounds = ['bg', 'far-buildings', 'buildings', 'foreground'].map(name => sprite(name + '.png'));
const spark = sprite('spark.png');
const dust = sprite('dust.png');
const slashes = [];
const stageArt = sprite('udm-reception.png');
const fighterSprites = roster.map(({ move }) => Object.fromEntries(
  ['movement', 'combat', 'reactions', move].map(sheet => [sheet, new Image()])
));

function sprite(filename) {
  const asset = new Image();
  asset.src = 'assets/' + filename;
  return asset;
}

const elements = Object.fromEntries(
  ['sound', 'pause', 'timer', 'round', 'player-role', 'opponent', 'message', 'overlay', 'panel-label', 'panel-title', 'panel-body', 'modes', 'matchup-picks', 'character-select', 'title-screen', 'select-screen', 'result-screen', 'play', 'back', 'panel-action', 'change-fighter', 'start', 'controls']
    .map(id => [id, document.getElementById(id)])
);
const hud = [...document.querySelectorAll('.hud .combatant')].map((card, i) => ({
  card, portrait: card.querySelector('img'), name: card.querySelector('.identity strong'),
  health: document.getElementById('health' + i),
  meter: document.getElementById('meter' + i),
  wins: document.getElementById('wins' + i),
}));

const clips = {
  ui: 'ui.ogg', jab: 'jab.ogg', kick: 'kick.ogg', guard: 'guard.ogg',
  laptop: 'laptop.ogg', donuts: 'donuts.ogg', cans: 'cans.ogg', rush: 'arc.ogg', fight: 'fight.ogg', ko: 'ko.ogg', round1: 'round1.ogg', round2: 'round2.ogg', round3: 'round3.ogg',
};
let sound = true;
const audio = Object.fromEntries(Object.entries(clips).map(([name, file]) => {
  const clip = new Audio('assets/' + file);
  clip.preload = 'auto';
  clip.volume = ['fight', 'ko', 'round1', 'round2', 'round3'].includes(name) ? .67 : .47;
  return [name, clip];
}));
function play(name) {
  if (!sound) return;
  const clip = audio[name];
  if (!clip) return;
  clip.currentTime = 0;
  clip.play().catch(() => {});
}

let mode = 'cpu';
const matchup = [0, 1];
let selectingSlot = 0;
let state = 'menu';
let paused = false;
let wins = [0, 0];
let round = 1;
let time = 60;
const roundEndDuration = 1.9;
let countdown = 0;
let roundWinner = null;
let bannerTime = 0;
let hitStop = 0;
let shake = 0;
let effectTime = 0;
let projectiles = [];
let particles = [];
let fighters = newFighters();

function newFighters() {
  return matchup.map((characterIndex, i) => ({
    ...roster[characterIndex], characterIndex, i, x: i ? 689 : 271, y: 0, vx: 0, vy: 0,
    face: i ? -1 : 1, hp: 100, charge: 50, stun: 0, guard: false,
    attack: null, queued: null, reaction: null, flash: 0, aiWait: 0, aiGuard: 0, walk: 0,
  }));
}

function setBanner(value, duration = 0) {
  elements.message.textContent = value;
  elements.message.hidden = !value;
  bannerTime = duration;
}

const fighterButtons = [...elements['character-select'].querySelectorAll('button')];
const slotButtons = [...elements['matchup-picks'].querySelectorAll('button')];

function showScreen(screen, focus) {
  for (const name of ['title', 'select', 'result']) elements[name + '-screen'].hidden = name !== screen;
  elements.overlay.dataset.screen = screen;
  elements.overlay.hidden = false;
  focus.focus({ preventScroll: true });
}

function showTitle() {
  state = 'menu';
  showScreen('title', elements.play);
}

function showFighterSelect() {
  state = 'select';
  play('ui');
  selectingSlot = 0;
  updatePlayers();
  showScreen('select', fighterButtons[matchup[0]]);
}

function showPanel(label, title, body, action, canChangeFighter) {
  elements['panel-label'].textContent = label;
  elements['panel-title'].textContent = title;
  elements['panel-body'].textContent = body;
  elements['panel-action'].textContent = action;
  elements['change-fighter'].hidden = !canChangeFighter;
  showScreen('result', elements['panel-action']);
}

function updateHud() {
  elements.timer.textContent = Math.ceil(time);
  elements.round.textContent = 'ROUND ' + round;
  fighters.forEach((fighter, i) => {
    for (const [element, value] of [[hud[i].health, fighter.hp], [hud[i].meter, fighter.charge]]) {
      element.style.setProperty('--value', value);
      element.setAttribute('aria-valuenow', Math.round(value));
    }
    hud[i].meter.classList.toggle('ready', fighter.charge >= 40);
    if (hud[i].wins.dataset.score !== String(wins[i])) {
      hud[i].wins.dataset.score = wins[i];
      hud[i].wins.setAttribute('aria-label', fighter.name + ' round wins: ' + wins[i]);
      hud[i].wins.innerHTML = [0, 1].map(n => n < wins[i] ? '<i class="earned"></i>' : '<i></i>').join('');
    }
  });
}

function beginRound() {
  fighters = newFighters();
  projectiles = [];
  particles = [];
  slashes.length = 0;
  pressed.clear();
  hitStop = 0;
  shake = 0;
  paused = false;
  time = 60;
  state = 'intro';
  roundWinner = null;
  countdown = 1.2;
  elements.overlay.hidden = true;
  elements.pause.disabled = false;
  elements.pause.textContent = 'Pause';
  setBanner('ROUND ' + round);
  if (round <= 3) play('round' + round);
  updateHud();
}
function beginMatch() {
  keys.clear();
  wins = [0, 0];
  round = 1;
  beginRound();
}

function togglePause() {
  if (!['intro', 'live', 'roundEnd'].includes(state)) return;
  paused = !paused;
  keys.clear();
  pressed.clear();
  elements.pause.textContent = paused ? 'Resume' : 'Pause';
  if (paused) showPanel('UDM RECEPTION', 'PAUSED', 'Press Esc or choose Resume to continue.', 'Resume', false);
  else {
    elements.overlay.hidden = true;
    elements.pause.focus({ preventScroll: true });
  }
}

function endRound() {
  state = 'roundEnd';
  countdown = roundEndDuration;
  projectiles = [];
  const [a, b] = fighters;
  const winner = a.hp === b.hp ? null : a.hp > b.hp ? a : b;
  roundWinner = winner;
  if (winner) wins[winner.i]++;
  for (const fighter of fighters) {
    fighter.attack = null;
    fighter.guard = false;
    fighter.queued = null;
    fighter.vx = 0;
  }
  if (!a.hp || !b.hp) play('ko');
  setBanner(winner === null ? 'DRAW' : time === 0 ? 'TIME UP' : 'K.O.');
}

function finishRound() {
  const winner = fighters.find(f => wins[f.i] === 2);
  if (!winner) {
    round++;
    beginRound();
    return;
  }
  state = 'matchEnd';
  setBanner('');
  elements.pause.disabled = true;
  showPanel('Match complete', winner.name + ' wins', wins[0] + ' – ' + wins[1], 'Rematch', true);
}

function inputFor(fighter, other, dt) {
  if (mode === 'local' || fighter.i === 0) {
    const map = bindings[fighter.i];
    return {
      move: Number(keys.has(map.right)) - Number(keys.has(map.left)),
      jump: pressed.has(map.jump), guard: keys.has(map.guard),
      attack: ['special', 'kick', 'jab'].find(move => pressed.has(map[move])),
    };
  }
  const distance = Math.abs(other.x - fighter.x);
  const threat = projectiles.find(p => p.owner === other && (fighter.x - p.x) * p.vx > 0 && Math.abs(p.x - fighter.x) < 163);
  fighter.aiWait -= dt;
  fighter.aiGuard = Math.max(0, fighter.aiGuard - dt);
  const rangedReady = attacks[fighter.move].projectile && fighter.charge >= 40;
  const stopDistance = rangedReady ? 235 : 75;
  const input = { move: distance > stopDistance ? fighter.face : 0, jump: false, guard: fighter.aiGuard > 0 };
  if (fighter.aiWait <= 0 && !fighter.attack && !fighter.stun) {
    fighter.aiWait = .19 + Math.random() * .24;
    const roll = Math.random();
    if (threat && roll < .72) {
      input.jump = roll < .3;
      if (!input.jump) fighter.aiGuard = .47;
    } else if (distance < 119 && other.attack && roll < .36) {
      fighter.aiGuard = .28;
    } else if (distance < (rangedReady ? 310 : 186) && distance > 72 && fighter.charge >= 40 && roll < .50) {
      input.attack = 'special';
    } else if (distance < 106) {
      input.attack = roll < .49 && distance < 81 ? 'jab' : 'kick';
    }
  }
  input.guard = fighter.aiGuard > 0;
  return input;
}

function beginAttack(fighter, action) {
  if (!action) return;
  const name = action === 'special' ? fighter.move : action;
  const move = attacks[name];
  if (move.cost && (fighter.charge < move.cost || fighter.y < -3)) return;
  fighter.charge -= move.cost || 0;
  fighter.attack = { name, move, age: 0, hit: false, connected: false };
  if (name === 'rush') play(name);
}

function impact(source, target, move, direction, count = 1) {
  if (!target.hp) return;
  const blocked = target.guard && target.face === -direction;
  const damage = count * (blocked ? (move.chip ?? (move.cost ? 4 : 0)) : move.damage);
  target.hp = Math.max(0, target.hp - damage);
  target.stun = blocked ? .13 : move.stun;
  target.flash = blocked ? .08 : .16;
  target.reaction = blocked ? 'block' : 'stagger';
  if (!blocked) {
    target.attack = null;
    target.queued = null;
  }
  if (source.attack?.move === move) source.attack.connected = !blocked;
  target.vx = direction * move.push * (blocked ? .34 : 1);
  target.charge = clamp(target.charge + (blocked ? 8 : 5), 0, 100);
  source.charge = clamp(source.charge + (blocked ? 4 : move.gain), 0, 100);
  hitStop = blocked ? .033 : .060;
  shake = blocked ? 3 : 7;
  const x = target.x - direction * 21;
  const y = floor + target.y - 77;
  slashes.push({ x, y, direction, blocked, life: .22, heavy: move.damage >= 14 });
  burst(x, y, blocked ? '#8ffaff' : '#ffe0a6', blocked ? 8 : 17, 'spark');
  play(blocked || move === attacks.laptop ? 'guard' : move.damage <= 8 ? 'jab' : 'kick');
}

function updateFighter(fighter, input, dt) {
  fighter.flash = Math.max(0, fighter.flash - dt);
  fighter.stun = Math.max(0, fighter.stun - dt);
  fighter.charge = Math.min(100, fighter.charge + dt * 3.6);
  if (input.attack) fighter.queued = { name: input.attack, time: .14 };
  if (fighter.queued && (fighter.queued.time -= dt) <= 0) fighter.queued = null;
  const free = !fighter.stun && !fighter.attack;
  const holdingBlock = fighter.stun > 0 && fighter.reaction === 'block';
  fighter.guard = (free || holdingBlock) && input.guard && fighter.y === 0;
  if (free && !fighter.guard && input.jump && fighter.y === 0) {
    fighter.vy = -515;
    burst(fighter.x, floor - 5, '#a589b6', 5, 'dust');
  }
  const cancel = fighter.attack?.connected && fighter.attack.age >= fighter.attack.move.active + .035 &&
    (fighter.queued?.name === 'special' || (fighter.attack.name === 'jab' && fighter.queued?.name === 'kick'));
  if ((free && !fighter.guard || cancel) && fighter.queued) {
    beginAttack(fighter, fighter.queued.name);
    fighter.queued = null;
  }
  const rushing = fighter.attack?.name === 'rush' && fighter.attack.age >= .09 && fighter.attack.age < .33;
  if (rushing) {
    fighter.vx = fighter.face * 645;
    if (Math.floor(fighter.attack.age * 60) !== Math.floor((fighter.attack.age + dt) * 60)) {
      burst(fighter.x - fighter.face * 25, floor - 25, fighter.color, 2, 'spark');
    }
  }
  else if (free && !fighter.attack && !fighter.guard) fighter.vx = input.move * (fighter.y ? 180 : 225);
  else fighter.vx *= Math.pow(.001, dt);
  fighter.x = clamp(fighter.x + fighter.vx * dt, 45, width - 45);
  advanceVertical(fighter, dt);
  fighter.walk += Math.abs(fighter.vx) * dt / 25;
  if (fighter.attack) fighter.attack.age += dt;
}

function advanceVertical(fighter, dt) {
  fighter.y += fighter.vy * dt;
  if (fighter.y < 0) fighter.vy += 1320 * dt;
  else {
    if (fighter.vy > 120) burst(fighter.x, floor - 4, '#a589b6', 5, 'dust');
    fighter.y = 0;
    fighter.vy = 0;
  }
}

function launchProjectiles(fighter, action) {
  const { name, move } = action;
  const { paths, gravity } = projectilePatterns[name];
  play(name);
  paths.forEach(([distance, height, speed, vy], variant) => {
    projectiles.push({
      owner: fighter, kind: name, move, volley: paths.length > 1 ? action : null, variant, age: 0, gravity,
      x: fighter.x + fighter.face * distance, y: floor + fighter.y - height,
      vx: fighter.face * speed, vy,
    });
  });
}

function resolveAttack(fighter, other) {
  const action = fighter.attack;
  if (!action) return null;
  const { name, move, age } = action;
  if (age >= move.end) {
    fighter.attack = null;
    return null;
  }
  if (action.hit || age < move.active) return null;
  if (move.projectile) {
    action.hit = true;
    launchProjectiles(fighter, action);
    return null;
  }
  const distance = (other.x - fighter.x) * fighter.face;
  if (age <= move.active + (move.window || .055) && distance >= 0 && distance <= move.range &&
      Math.abs(fighter.y - other.y) < 62) {
    action.hit = true;
    return [fighter, other, move, fighter.face];
  }
  return null;
}

function advanceCombat(dt) {
  if (hitStop > 0) {
    hitStop -= dt;
    return;
  }
  time = Math.max(0, time - dt);
  const [a, b] = fighters;
  if (!a.attack) a.face = a.x <= b.x ? 1 : -1;
  if (!b.attack) b.face = b.x >= a.x ? -1 : 1;
  const inputA = inputFor(a, b, dt);
  const inputB = inputFor(b, a, dt);
  pressed.clear();
  const order = a.x <= b.x ? [a, b] : [b, a];
  updateFighter(a, inputA, dt);
  updateFighter(b, inputB, dt);
  if (Math.abs(a.y - b.y) < 80 && order[1].x - order[0].x < fighterSpacing) {
    const halfSpacing = fighterSpacing / 2;
    const center = clamp((a.x + b.x) / 2, 45 + halfSpacing, width - 45 - halfSpacing);
    order[0].x = center - halfSpacing;
    order[1].x = center + halfSpacing;
  }
  const hits = [resolveAttack(a, b), resolveAttack(b, a)].filter(Boolean);
  const volleyHits = new Map();
  projectiles = projectiles.filter(p => {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    if (p.y >= floor - 10) {
      burst(p.x, floor - 5, '#a4a7bd', 6, 'dust');
      return false;
    }
    const target = p.owner === a ? b : a;
    const feet = floor + target.y;
    if (Math.abs(target.x - p.x) < 34 && p.y >= feet - 136 && p.y <= feet - 24) {
      const hit = [p.owner, target, p.move, Math.sign(p.vx)];
      if (p.volley) {
        const volley = volleyHits.get(p.volley);
        if (volley) volley[4]++;
        else volleyHits.set(p.volley, [...hit, 1]);
      } else hits.push(hit);
      return false;
    }
    return p.x > -60 && p.x < width + 60;
  });
  for (const hit of [...hits, ...volleyHits.values()]) impact(...hit);
  if (!a.hp || !b.hp || time === 0) endRound();
}

function update(dt) {
  effectTime += dt;
  for (let i = slashes.length - 1; i >= 0; i--) {
    if ((slashes[i].life -= dt) <= 0) slashes.splice(i, 1);
  }
  shake = Math.max(0, shake - dt * 38);
  for (const p of particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += dt * (p.type === 'spark' ? 280 : -13);
  }
  particles = particles.filter(p => p.life > 0);
  if (bannerTime > 0 && (bannerTime -= dt) <= 0) setBanner('');
  if (state === 'intro' && (countdown -= dt) <= 0) {
    state = 'live';
    setBanner('FIGHT!', .65);
    play('fight');
  } else if (state === 'live') {
    advanceCombat(dt);
  } else if (state === 'roundEnd') {
    for (const fighter of fighters) advanceVertical(fighter, dt);
    if ((countdown -= dt) <= 0) finishRound();
  }
}

function polygon(color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}
function line(color, size, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.lineJoin = 'bevel';
  ctx.lineCap = 'square';
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}
function rect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function available(asset) {
  return asset.complete && asset.naturalWidth > 0;
}
function tiled(asset, y, h, shift) {
  if (!available(asset)) return;
  const w = Math.round(asset.naturalWidth * h / asset.naturalHeight);
  for (let x = (Math.round(shift) % w + w) % w - w; x < width; x += w) {
    ctx.drawImage(asset, x, y, w, h);
  }
}

function scenery() {
  if (available(stageArt)) {
    const center = (fighters[0].x + fighters[1].x) / 2;
    const drift = clamp((width / 2 - center) / 18, -13, 13);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(stageArt, -15 + drift, -6, width + 30, height + 13);
    const shade = ctx.createLinearGradient(0, 0, 0, 105);
    shade.addColorStop(0, '#09111a75');
    shade.addColorStop(1, '#09111a00');
    rect(shade, 0, 0, width, 105);
    return;
  }
  const sky = ctx.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, '#15132d');
  sky.addColorStop(1, '#70406a');
  rect(sky, 0, 0, width, height);
  ctx.imageSmoothingEnabled = false;
  const pan = (width / 2 - (fighters[0].x + fighters[1].x) / 2);
  backgrounds.forEach((asset, i) => tiled(asset, 0, floor, pan * i * .14));
  const tint = ctx.createLinearGradient(0, 0, 0, floor);
  tint.addColorStop(0, '#0d102b55');
  tint.addColorStop(.67, '#763a681f');
  tint.addColorStop(1, '#280e3599');
  rect(tint, 0, 0, width, floor);
  for (let i = 0; i < 42; i++) {
    const x = ((i * 233 + effectTime * (5 + i % 7)) % width);
    const y = 40 + (i * 37) % 302 + Math.sin(effectTime + i) * 8;
    rect(i % 5 === 0 ? '#febd886e' : '#eb94c53d', x, y, i % 3 + 1, 2);
  }
  rect('#20192c', 0, floor, width, height - floor);
  rect('#c585a875', 0, floor, width, 2);
  rect('#503652', 0, floor + 2, width, 6);
  rect('#161323', 0, floor + 34, width, height - floor - 34);
  rect('#302438', 0, floor + 36, width, 4);
  for (let x = 0; x < width; x += 120) {
    polygon('#2b2137', [[x, floor + 9], [x + 111, floor + 9], [x + 124, floor + 31], [x + 9, floor + 31]]);
    rect('#bd73885a', x + 16, floor + 45, 30, 3);
    rect('#34253d', x + 12, floor + 54, 46, 9);
  }
  for (const x of [49, width - 50]) {
    rect('#130e20', x - 5, floor - 81, 10, 79);
    rect('#e184a98c', x - 14, floor - 83, 28, 4);
    rect('#f7b49139', x - 24, floor - 83, 48, 4);
  }
}

// Each pose stores its horizontal pivot, sole line, and the center and half-width of each floor contact.
// All coordinates are measured in a 512-pixel sprite cell.
const fighterAnchors = [
  {
    movement: [
      [262,494,[187,29],[323,41]],
      [262,494,[188,29],[323,41]],
      [256,491,[167,24],[352,17]],
      [266,495,[289,38]],
      [266,465],
      [257,485,[202,18],[312,8]],
    ],
    combat: [
      [263,489,[149,26],[357,43]],
      [241,489,[133,23],[349,42]],
      [216,487,[217,45]],
      [187,489,[179,27]],
    ],
    reactions: [
      [281,496,[185,29],[362,44]],
      [264,496,[168,29],[347,44]],
      [233,496,[235,56]],
      [266,493,[155,15],[230,43],[356,43]],
      [252,494,[178,26],[307,43]],
      [229,493,[168,26],[283,42]],
    ],
    laptop: [
      [257,494,[182,28],[318,42]],
      [235,494,[140,29],[290,16],[334,26]],
      [224,494,[111,28],[308,44]],
      [220,498,[113,29],[312,44]],
      [233,498,[111,30],[304,44]],
      [233,498,[140,28],[306,43]],
    ],
  },
  {
    movement: [
      [276,480,[179,27],[334,42]],
      [267,480,[165,28],[329,42]],
      [258,477,[137,40],[336,17]],
      [272,488,[357,44]],
      [255,452],
      [257,490,[191,13],[284,17]],
    ],
    combat: [
      [265,473,[162,23],[356,43]],
      [243,472,[143,23],[336,41]],
      [222,473,[202,23]],
      [204,475,[202,24]],
      [233,475,[210,24]],
      [248,474,[148,23],[344,42]],
    ],
    reactions: [
      [272,489,[144,25],[373,48]],
      [263,489,[147,26],[323,48]],
      [249,489,[131,26],[318,13],[372,29]],
      [267,493,[142,22],[225,53],[373,47]],
      [249,496,[170,24],[289,45]],
      [237,496,[149,24],[277,45]],
    ],
    rush: [
      [258,487,[164,24],[307,44]],
      [245,487,[138,26],[322,45]],
      [286,486,[83,15],[296,47]],
      [282,490,[90,27],[392,50]],
      [253,489,[134,29],[345,48]],
      [249,490,[136,26],[320,46]],
    ],
  },
  {
    movement: [
      [278,499,[204,30],[350,47]],
      [237,499,[165,32],[307,47]],
      [235,499,[90,27],[305,20]],
      [270,499,[177,29],[399,49]],
      [251,468],
      [243,503,[146,29],[255,18]],
    ],
    combat: [
      [262,500,[162,34],[351,48]],
      [243,500,[133,35],[321,48]],
      [199,500,[177,41]],
      [179,500,[183,41]],
      [211,500,[198,42]],
      [229,500,[118,33],[308,48]],
    ],
    reactions: [
      [281,496,[195,33],[372,46]],
      [258,496,[158,34],[339,47]],
      [244,496,[134,28],[340,28]],
      [257,497,[140,20],[235,73],[379,45]],
      [249,498,[173,34],[324,46]],
      [222,498,[130,33],[285,46]],
    ],
    donuts: [
      [267,502,[193,32],[345,47]],
      [239,502,[162,31],[314,47]],
      [214,502,[133,31],[289,47]],
      [254,504,[169,31],[341,47]],
      [238,504,[144,32],[314,47]],
      [227,503,[147,32],[300,47]],
    ],
  },
  {
    movement: [
      [254,492,[188,27],[329,45]],
      [236,492,[162,30],[309,46]],
      [245,493,[130,25],[332,20]],
      [269,489,[157,13],[359,47]],
      [233,460],
      [246,485,[207,17]],
    ],
    combat: [
      [246,481,[164,25],[323,44]],
      [242,481,[136,25],[312,46]],
      [224,480,[216,40]],
      [187,487,[170,35]],
      [233,486,[234,42]],
      [233,487,[145,26],[307,44]],
    ],
    reactions: [
      [241,495,[143,30],[368,18]],
      [247,495,[154,32],[350,13]],
      [254,490,[167,25],[376,23]],
      [265,496,[247,5],[287,18]],
      [250,497,[193,25],[323,40]],
      [239,499,[183,25],[295,40]],
    ],
    cans: [
      [272,491,[193,28],[346,46]],
      [247,491,[164,30],[320,46]],
      [230,490,[137,31],[294,46]],
      [244,490,[154,30],[325,47]],
      [233,490,[135,34],[316,51]],
      [226,490,[134,30],[288,47]],
    ],
  },
];

const specialTimings = {
  laptop: [.052, .15, attacks.laptop.active, .34, .46],
  rush: [.045, .09, attacks.rush.active, .33, .44],
  donuts: [.055, .16, attacks.donuts.active, .43, .54],
  cans: [.05, .14, attacks.cans.active, .37, .48],
};

function fighterPose(fighter) {
  if (!fighter.hp) return ['reactions', fighter.y < 0 || countdown > roundEndDuration - .18 ? 2 : 3];
  if (roundWinner === fighter && fighter.y === 0 && countdown < roundEndDuration - .38) {
    return ['reactions', countdown < roundEndDuration - .85 ? 5 : 4];
  }
  if (fighter.stun && fighter.reaction) return ['reactions', fighter.reaction === 'block' ? 1 : 2];
  if (fighter.guard) return ['reactions', 0];
  if (fighter.attack) {
    const { name, age, move } = fighter.attack;
    if (specialTimings[name]) {
      const frame = specialTimings[name].findIndex(end => age < end);
      return [name, frame === -1 ? 5 : frame];
    }
    const start = name === 'kick' ? 2 : 0;
    const hasRecoveryFrames = fighterAnchors[fighter.characterIndex].combat.length >= 6;
    if (age < move.active - .015) return ['combat', start];
    if (age < move.active + .10) return ['combat', start + 1];
    if (age < move.end - .06) return ['combat', hasRecoveryFrames && name === 'kick' ? 4 : start];
    if (hasRecoveryFrames && fighter.y === 0) return ['combat', 5];
  }
  if (fighter.y < 0) return ['movement', fighter.vy < 20 ? 4 : 5];
  if (Math.abs(fighter.vx) > 20) {
    const step = Math.floor(fighter.walk * 1.5 + (fighter.vx * fighter.face < 0 ? 1 : 0)) % 2;
    return ['movement', 2 + step];
  }
  return ['movement', Math.floor(effectTime * 3) % 2];
}

function stageY(worldY) {
  return floor + (worldY - floor) * fighterScale;
}

function drawShadow(x, y, width, depth, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width, depth);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, 'rgba(17,11,7,' + opacity + ')');
  shade.addColorStop(1, '#110b0700');
  rect(shade, -1, -1, 2, 2);
  ctx.restore();
}

function drawFighter(fighter) {
  const { x, y, face, hp, flash } = fighter;
  const [name, index] = fighterPose(fighter);
  const atlas = fighterSprites[fighter.characterIndex][name];
  if (!available(atlas)) return;
  const cellWidth = Math.floor(atlas.naturalWidth / 3);
  const cellHeight = Math.floor(atlas.naturalHeight / 2);
  const [anchorX, anchorY, ...contacts] = fighterAnchors[fighter.characterIndex][name][index];
  const sx = index % 3 * cellWidth;
  const sy = Math.floor(index / 3) * cellHeight;
  const sole = Math.round(anchorY * cellHeight / 512);
  const sourceHeight = Math.min(cellHeight, sole + 3);
  const scale = 156 * fighterScale / cellHeight;
  const pixelScale = cellWidth / 512 * scale;
  const frameWidth = cellWidth * scale;
  const frameHeight = sourceHeight * scale;
  const drawX = -anchorX * pixelScale;
  const drawY = -sole * scale;
  const footY = stageY(floor + y);
  const air = clamp((floor - footY) / 125, 0, 1);

  if (y === 0) {
    const reflectionDepth = Math.floor(cellHeight * .17);
    ctx.save();
    ctx.translate(x, floor + .5);
    ctx.scale(face, -.33);
    ctx.globalAlpha = .17;
    ctx.drawImage(atlas, sx, sy + sole - reflectionDepth, cellWidth, reflectionDepth,
      drawX, -reflectionDepth * scale, frameWidth, reflectionDepth * scale);
    ctx.restore();
  }
  drawShadow(x, floor + 5, 58 + air * 12, 12 + air * 5, .47 - air * .36);
  if (y === 0) {
    for (const [bootX, radius] of contacts) {
      drawShadow(x + face * (bootX - anchorX) * pixelScale, floor + 1.7, radius * pixelScale + 4, 4.8, .70);
    }
  }

  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(face, 1);
  ctx.imageSmoothingEnabled = true;
  const source = [sx, sy, cellWidth, sourceHeight];
  if (name === 'rush' && (index === 2 || index === 3) && Math.abs(fighter.vx) > 500) {
    ctx.save();
    ctx.filter = 'brightness(1.6) saturate(1.8)';
    ctx.globalAlpha = .10;
    ctx.drawImage(atlas, ...source, drawX - 46, drawY, frameWidth, frameHeight);
    ctx.globalAlpha = .23;
    ctx.drawImage(atlas, ...source, drawX - 24, drawY, frameWidth, frameHeight);
    ctx.restore();
  }
  if (flash > .08 && hp) ctx.filter = 'brightness(1.25)';
  ctx.drawImage(atlas, ...source, drawX, drawY, frameWidth, frameHeight);
  ctx.restore();
}

function burst(x, y, color, count, type) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (type === 'dust' ? 40 : 220) * (.35 + Math.random() * .65);
    const life = .17 + Math.random() * .24;
    particles.push({ x, y, color, type, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 25, life, maxLife: life });
  }
}

function drawLaptop(p) {
  const direction = Math.sign(p.vx);
  ctx.save();
  ctx.translate(p.x, stageY(p.y));
  ctx.rotate(p.age * 8.5 * direction - .38 * direction);
  ctx.scale(direction, 1);
  ctx.shadowColor = '#0009';
  ctx.shadowBlur = 5;
  ctx.save();
  ctx.scale(1, clamp(p.age * 16, .12, 1));
  polygon('#aab4c7', [[-22, -20], [12, -20], [18, 2], [-17, 2]]);
  polygon('#182435', [[-19, -17], [10, -17], [14, -1], [-15, -1]]);
  rect('#5881a0', -15, -14, 23, 1);
  rect('#6f8aa3', -14, -10, 15, 1);
  rect('#385978', -14, -6, 21, 1);
  ctx.restore();
  polygon('#c0c7d4', [[-17, 2], [18, 2], [25, 12], [-23, 12]]);
  polygon('#414a58', [[-15, 4], [15, 4], [19, 8], [-18, 8]]);
  line('#58616f', 2, [[-23, 12], [25, 12]]);
  ctx.restore();
}

const donutGlazes = ['#f38bbd', '#9c534a', '#ffdb9d', '#cf9df3', '#6edbdb'];
const sprinkleColors = ['#fff4c5', '#ef4369', '#fff9ef', '#8ce8cd'];

function drawDonut(p) {
  const direction = Math.sign(p.vx);
  ctx.save();
  ctx.translate(p.x, stageY(p.y));
  ctx.rotate(direction * (p.age * 10 + p.variant * .65));
  ctx.scale(1, .70 + Math.abs(Math.cos(p.age * 7 + p.variant)) * .25);
  for (const [radius, y, color] of [[15, 2, '#854725'], [15, 0, '#ce8747'], [12.6, -.8, donutGlazes[p.variant]]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, y, radius, 0, Math.PI * 2);
    ctx.moveTo(6, y);
    ctx.arc(0, y, 6, 0, Math.PI * 2);
    ctx.fill('evenodd');
  }
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4 + p.variant * .45;
    const x = Math.cos(angle) * 9.7;
    const y = Math.sin(angle) * 9.7 - .8;
    line(sprinkleColors[i % sprinkleColors.length], 1.6, [[x - 1.5, y - .5], [x + 1.3, y + .6]]);
  }
  ctx.restore();
}

function drawCan(p) {
  const direction = Math.sign(p.vx);
  ctx.save();
  ctx.translate(p.x, stageY(p.y));
  ctx.rotate(direction * (p.age * (11 - p.variant * 2) + .65 * (p.variant - 1)));
  const metal = ctx.createLinearGradient(-10, 0, 10, 0);
  metal.addColorStop(0, '#070a07');
  metal.addColorStop(.28, '#374332');
  metal.addColorStop(.55, '#101710');
  metal.addColorStop(1, '#050805');
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.roundRect(-10, -18, 20, 36, 3);
  ctx.fill();
  ctx.fillStyle = '#9caaa5';
  ctx.beginPath();
  ctx.ellipse(0, -17, 8.9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  line('#c6d0ca', 1.3, [[-8, 16], [8, 16]]);
  line('#49534d', 1.2, [[-2, -17], [1, -17]]);
  for (const x of [-4, 0, 4]) {
    polygon('#a1f43d', [[x - 3, -7], [x + 1, -9], [x - .6, -3], [x + 1, -4], [x - 1, 6], [x - 2, 1], [x - 2, -2]]);
  }
  ctx.fillStyle = '#e9eeea';
  ctx.font = 'bold 3.4px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('MONSTER', 0, 11, 16);
  ctx.restore();
}

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.sin(effectTime * 180) * shake, Math.cos(effectTime * 153) * shake * .3);
  scenery();
  if (state === 'menu' || state === 'select') {
    ctx.restore();
    return;
  }
  for (const fighter of fighters) drawFighter(fighter);
  for (const p of projectiles) {
    if (p.kind === 'donuts') drawDonut(p);
    else if (p.kind === 'cans') drawCan(p);
    else drawLaptop(p);
  }
  for (const hit of slashes) {
    const progress = hit.life / .22;
    ctx.save();
    ctx.translate(hit.x, stageY(hit.y));
    ctx.scale(hit.direction, 1);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = progress;
    if (hit.blocked) {
      ctx.strokeStyle = '#74eaff';
      ctx.lineWidth = 3 * progress;
      ctx.beginPath();
      ctx.arc(16, 0, 21 + (1 - progress) * 20, Math.PI * .62, Math.PI * 1.38);
      ctx.stroke();
    } else {
      const scale = hit.heavy ? 1.4 : .8;
      ctx.scale(scale, scale);
      polygon('#f98d39', [[-41, 19], [-6, -3], [-22, -21], [10, -9], [35, -27], [27, -5], [41, 10], [13, 5], [5, 26], [-2, 5]]);
      polygon('#fff0ae', [[-27, 11], [-1, -4], [25, -15], [11, 1], [19, 8], [3, 4], [-2, 12], [-4, 3]]);
    }
    ctx.restore();
  }
  for (const p of particles) {
    const progress = p.life / p.maxLife;
    ctx.globalAlpha = progress;
    const asset = p.type === 'dust' ? dust : spark;
    if (available(asset)) {
      const size = p.type === 'dust' ? 16 + (1 - progress) * 14 : 7 + progress * 13;
      ctx.drawImage(asset, p.x - size / 2, stageY(p.y) - size / 2, size, size);
    } else if (p.type === 'spark') {
      line(p.color, 2 + progress * 2, [[p.x, stageY(p.y)], [p.x - p.vx * .048, stageY(p.y - p.vy * .048)]]);
    } else {
      rect(p.color, p.x, stageY(p.y), 3 + (1 - progress) * 6, 3);
    }
  }
  ctx.restore();
}

const controlLabels = [
  [['A', 'D', 'Move'], ['W', 'Jump'], ['S', 'Block'], ['F', 'Jab'], ['G', 'Kick'], ['H', 'Special']],
  [['←', '→', 'Move'], ['↑', 'Jump'], ['↓', 'Block'], ['J', 'Jab'], ['K', 'Kick'], ['L', 'Special']],
];
const keyIcons = { '←': 'arrow_left', '→': 'arrow_right', '↑': 'arrow_up', '↓': 'arrow_down' };

function updateMatchReadiness() {
  const assets = matchup.flatMap(i => Object.values(fighterSprites[i]));
  const ready = assets.every(available);
  const failed = assets.some(asset => asset.src && asset.complete && !asset.naturalWidth);
  elements.start.disabled = !ready;
  elements.start.textContent = ready ? 'Start match' : failed ? 'Fighter art unavailable' : 'Loading fighters…';
}

function requestFighterArt() {
  for (const i of matchup) {
    for (const [sheet, asset] of Object.entries(fighterSprites[i])) {
      if (asset.hasAttribute('src')) continue;
      asset.addEventListener('load', updateMatchReadiness, { once: true });
      asset.addEventListener('error', updateMatchReadiness, { once: true });
      asset.src = 'assets/' + roster[i].name.toLowerCase() + '-' + sheet + '.png';
    }
  }
  updateMatchReadiness();
}

function updatePlayers() {
  const local = mode === 'local';
  const roles = ['P1', local ? 'P2' : 'CPU'];
  elements['player-role'].textContent = roles[0];
  elements.opponent.textContent = roles[1];
  for (const [i, characterIndex] of matchup.entries()) {
    const { name } = roster[characterIndex];
    const card = hud[i];
    card.card.className = 'combatant ' + (i ? 'combatant-right ' : '') + name.toLowerCase();
    card.name.textContent = name;
    card.portrait.src = 'assets/' + name.toLowerCase() + '-portrait.png';
    card.health.setAttribute('aria-label', name + ' health');
    card.meter.setAttribute('aria-label', name + ' special charge');
    card.wins.setAttribute('aria-label', name + ' round wins: ' + wins[i]);
    slotButtons[i].setAttribute('aria-pressed', i === selectingSlot);
    slotButtons[i].querySelector('span').textContent = roles[i];
    slotButtons[i].querySelector('strong').textContent = name;
  }
  elements['character-select'].setAttribute('aria-label', roles[selectingSlot] + ' fighter');
  for (const [i, button] of fighterButtons.entries()) {
    button.setAttribute('aria-pressed', i === matchup[selectingSlot]);
    const assignment = button.querySelector('.assignment');
    assignment.textContent = roles[matchup.indexOf(i)] || '';
    assignment.hidden = !assignment.textContent;
  }
  document.querySelector('#touch').hidden = local;
  if (state === 'select') requestFighterArt();
  const playerControls = local ? matchup.entries() : [[0, matchup[0]]];
  elements.controls.innerHTML = [...playerControls].map(([layout, fighter]) => {
    const character = roster[fighter];
    const labels = controlLabels[layout].map(group => {
      const action = group.at(-1);
      const name = action === 'Special' ? character.special : action;
      const icons = group.slice(0, -1).map(key => {
        const file = keyIcons[key] || key.toLowerCase();
        return '<kbd><img src="assets/key_' + file + '.png" alt="' + key + '" data-key="' + key + '"></kbd>';
      }).join('');
      return '<span>' + icons + ' ' + name + '</span>';
    }).join('');
    return '<div class="control-row ' + character.name.toLowerCase() + '"><strong>' + character.name + '</strong>' + labels + '</div>';
  }).join('');
  for (const icon of elements.controls.querySelectorAll('img')) {
    function fallback() { icon.replaceWith(icon.dataset.key); }
    if (icon.complete && !icon.naturalWidth) fallback();
    else icon.addEventListener('error', fallback, { once: true });
  }
}

elements.play.addEventListener('click', showFighterSelect);
elements.back.addEventListener('click', showTitle);
elements['change-fighter'].addEventListener('click', showFighterSelect);
elements.start.addEventListener('click', () => {
  play('ui');
  beginMatch();
});
elements['panel-action'].addEventListener('click', () => {
  play('ui');
  if (paused) togglePause();
  else beginMatch();
});
elements.pause.addEventListener('click', togglePause);
elements.sound.addEventListener('click', () => {
  sound = !sound;
  if (!sound) Object.values(audio).forEach(clip => clip.pause());
  else play('ui');
  elements.sound.textContent = sound ? 'Sound on' : 'Sound off';
  elements.sound.setAttribute('aria-pressed', sound);
});
for (const button of elements.modes.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    updatePlayers();
    for (const option of elements.modes.querySelectorAll('button')) option.setAttribute('aria-pressed', option === button);
    play('ui');
    updateHud();
  });
}

function chooseFighter(index) {
  const otherSlot = 1 - selectingSlot;
  if (matchup[otherSlot] === index) matchup[otherSlot] = matchup[selectingSlot];
  matchup[selectingSlot] = index;
  play('ui');
  updatePlayers();
}
for (const [i, button] of slotButtons.entries()) {
  button.addEventListener('click', () => {
    selectingSlot = i;
    play('ui');
    updatePlayers();
  });
}
for (const [i, button] of fighterButtons.entries()) {
  button.addEventListener('click', () => chooseFighter(i));
}

const gameKeys = new Set(bindings.flatMap(Object.values));
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'Escape' && !event.repeat) {
    if (state === 'select') showTitle();
    else togglePause();
    return;
  }
  if (state === 'select' && (event.code === 'ArrowLeft' || event.code === 'ArrowRight')) {
    event.preventDefault();
    const step = event.code === 'ArrowLeft' ? -1 : 1;
    const index = (matchup[selectingSlot] + step + roster.length) % roster.length;
    chooseFighter(index);
    fighterButtons[index].focus({ preventScroll: true });
    return;
  }
  if (!gameKeys.has(event.code) || paused || !['intro', 'live'].includes(state)) return;
  event.preventDefault();
  if (!keys.has(event.code)) pressed.add(event.code);
  keys.add(event.code);
});

window.addEventListener('keyup', event => keys.delete(event.code));
for (const button of document.querySelectorAll('#touch button')) {
  const code = button.dataset.key;
  button.addEventListener('pointerdown', event => {
    if (mode !== 'cpu' || paused || !['intro', 'live'].includes(state)) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    if (!keys.has(code)) pressed.add(code);
    keys.add(code);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, () => keys.delete(code));
  }
}
window.addEventListener('blur', () => {
  if (!paused) togglePause();
});

let last = performance.now();
let accumulator = 0;
function frame(now) {
  accumulator += Math.min(.05, (now - last) / 1000);
  last = now;
  while (accumulator >= step) {
    if (!paused && !document.hidden) {
      update(step);
      if (state !== 'live') pressed.clear();
    }
    accumulator -= step;
  }
  render();
  updateHud();
  requestAnimationFrame(frame);
}
updatePlayers();
updateHud();
requestAnimationFrame(frame);
