'use strict';

const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d');
const floor = 358;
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
  { name: 'Ember', color: '#ffc571', dark: '#9f412b', armor: '#492034', special: 'Cinder Shot', move: 'shot' },
  { name: 'Volt', color: '#6deafb', dark: '#26769e', armor: '#142b51', special: 'Arc Rush', move: 'rush' },
];
const attacks = {
  jab: { end: .30, active: .09, range: 83, damage: 8, push: 125, stun: .20, gain: 10 },
  kick: { end: .49, active: .19, range: 110, damage: 14, push: 195, stun: .29, gain: 15 },
  shot: { end: .51, active: .19, cost: 40, damage: 20, push: 220, stun: .31, gain: 0 },
  rush: { end: .52, active: .13, window: .18, range: 92, cost: 40, damage: 23, push: 270, stun: .35, gain: 0 },
};
const backgrounds = ['bg', 'far-buildings', 'buildings', 'foreground'].map(name => sprite(name + '.png'));
const spark = sprite('spark.png');
const dust = sprite('dust.png');
const slashes = [];
const stageArt = sprite('skyline-foundry.png');
const fighterArt = sprite('fighter-poses.png');
const motionArt = sprite('fighter-motion.png');

function sprite(filename) {
  const asset = new Image();
  asset.src = 'assets/' + filename;
  return asset;
}

const elements = Object.fromEntries(
  ['sound', 'pause', 'timer', 'round', 'opponent', 'message', 'overlay', 'panel-label', 'panel-title', 'panel-body', 'modes', 'start', 'controls']
    .map(id => [id, document.getElementById(id)])
);
const hud = roster.map((_, i) => ({
  health: document.getElementById('health' + i),
  meter: document.getElementById('meter' + i),
  wins: document.getElementById('wins' + i),
}));

const clips = {
  ui: 'ui.ogg', jab: 'jab.ogg', kick: 'kick.ogg', guard: 'guard.ogg',
  shot: 'cinder.ogg', rush: 'arc.ogg', fight: 'fight.ogg', ko: 'ko.ogg', round1: 'round1.ogg', round2: 'round2.ogg', round3: 'round3.ogg',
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
let state = 'menu';
let paused = false;
let wins = [0, 0];
let round = 1;
let time = 60;
let countdown = 0;
let bannerTime = 0;
let hitStop = 0;
let shake = 0;
let effectTime = 0;
let projectiles = [];
let particles = [];
let fighters = newFighters();

function newFighters() {
  return roster.map((character, i) => ({
    ...character, i, x: i ? 689 : 271, y: 0, vx: 0, vy: 0,
    face: i ? -1 : 1, hp: 100, charge: 50, stun: 0, guard: false,
    attack: null, queued: null, flash: 0, aiWait: 0, aiGuard: 0, walk: 0,
  }));
}

function setBanner(value, duration = 0) {
  elements.message.textContent = value;
  elements.message.hidden = !value;
  bannerTime = duration;
}

function showPanel(label, title, body, button, chooseMode) {
  elements['panel-label'].textContent = label;
  elements['panel-title'].textContent = title;
  elements['panel-body'].textContent = body;
  elements.start.textContent = button;
  elements.modes.hidden = !chooseMode;
  elements.overlay.hidden = false;
}

function updateHud() {
  elements.timer.textContent = Math.ceil(time);
  elements.round.textContent = 'ROUND ' + round;
  elements.opponent.textContent = mode === 'cpu' ? 'CPU' : 'P2';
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
  countdown = 1.2;
  elements.overlay.hidden = true;
  elements.pause.disabled = false;
  elements.pause.textContent = 'Pause';
  setBanner('ROUND ' + round);
  if (round <= 3) play('round' + round);
  updateHud();
}
function beginMatch() {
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
  if (paused) showPanel('SKYLINE FOUNDRY', 'PAUSED', 'Press Esc or choose Resume to continue.', 'Resume', false);
  else elements.overlay.hidden = true;
}

function endRound() {
  state = 'roundEnd';
  countdown = 1.9;
  projectiles = [];
  const [a, b] = fighters;
  const winner = a.hp === b.hp ? null : a.hp > b.hp ? a : b;
  if (winner) wins[winner.i]++;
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
  showPanel('MATCH COMPLETE', winner.name.toUpperCase() + ' WINS', wins[0] + ' – ' + wins[1], 'Rematch', true);
  elements.start.focus();
}

function inputFor(fighter, other, dt) {
  if (fighter.i === 0 || mode === 'local') {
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
  const input = { move: distance > 75 ? fighter.face : 0, jump: false, guard: fighter.aiGuard > 0 };
  if (fighter.aiWait <= 0 && !fighter.attack && !fighter.stun) {
    fighter.aiWait = .19 + Math.random() * .24;
    const roll = Math.random();
    if (threat && roll < .72) {
      input.jump = roll < .3;
      if (!input.jump) fighter.aiGuard = .47;
    } else if (distance < 119 && other.attack && roll < .36) {
      fighter.aiGuard = .28;
    } else if (distance < 186 && distance > 72 && fighter.charge >= 40 && roll < .50) {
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
  if (move.cost) play(name);
}

function impact(source, target, move, direction) {
  if (!target.hp) return;
  const blocked = target.guard && target.face === -direction;
  const damage = blocked ? (move.cost ? 4 : 0) : move.damage;
  target.hp = Math.max(0, target.hp - damage);
  target.stun = blocked ? .13 : move.stun;
  target.flash = blocked ? .08 : .16;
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
  play(blocked ? 'guard' : move.damage <= 8 ? 'jab' : 'kick');
}

function updateFighter(fighter, input, dt) {
  fighter.flash = Math.max(0, fighter.flash - dt);
  fighter.stun = Math.max(0, fighter.stun - dt);
  fighter.charge = Math.min(100, fighter.charge + dt * 3.6);
  if (input.attack) fighter.queued = { name: input.attack, time: .14 };
  if (fighter.queued && (fighter.queued.time -= dt) <= 0) fighter.queued = null;
  const free = !fighter.stun && !fighter.attack;
  fighter.guard = free && input.guard && fighter.y === 0;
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
  fighter.y += fighter.vy * dt;
  if (fighter.y < 0) fighter.vy += 1320 * dt;
  else {
    if (fighter.vy > 120) burst(fighter.x, floor - 4, '#a589b6', 5, 'dust');
    fighter.y = 0;
    fighter.vy = 0;
  }
  fighter.walk += Math.abs(fighter.vx) * dt / 25;
  if (fighter.attack) fighter.attack.age += dt;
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
  if (name === 'shot') {
    action.hit = true;
    projectiles.push({ owner: fighter, x: fighter.x + fighter.face * 58, y: floor + fighter.y - 79, vx: fighter.face * 540 });
    burst(fighter.x + fighter.face * 58, floor + fighter.y - 79, fighter.color, 8, 'spark');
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
  if (Math.abs(a.y - b.y) < 80 && order[1].x - order[0].x < 55) {
    const center = clamp((a.x + b.x) / 2, 72.5, width - 72.5);
    order[0].x = center - 27.5;
    order[1].x = center + 27.5;
  }
  const hits = [resolveAttack(a, b), resolveAttack(b, a)].filter(Boolean);
  projectiles = projectiles.filter(p => {
    p.x += p.vx * dt;
    const target = p.owner === a ? b : a;
    const torso = floor + target.y - 66;
    if (Math.abs(target.x - p.x) < 34 && Math.abs(torso - p.y) < 42) {
      hits.push([p.owner, target, attacks.shot, Math.sign(p.vx)]);
      return false;
    }
    return p.x > -60 && p.x < width + 60;
  });
  hits.forEach(hit => impact(...hit));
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
  } else if (state === 'roundEnd' && (countdown -= dt) <= 0) {
    finishRound();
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
    const furnace = ctx.createRadialGradient(480 + drift, 256, 1, 480 + drift, 256, 145);
    furnace.addColorStop(0, 'rgba(255,139,47,' + (.08 + Math.sin(effectTime * 9) * .025) + ')');
    furnace.addColorStop(1, '#ff903000');
    ctx.globalCompositeOperation = 'screen';
    rect(furnace, 300, 100, 370, 300);
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 72; i++) {
      const x = (i * 223 + effectTime * -54 % width + width) % width;
      const y = (i * 43 + effectTime * (330 + i % 8 * 24)) % height;
      line(i % 4 ? '#a8d7e329' : '#b8d9eb54', 1, [[x, y], [x - 3, y + 12 + i % 7]]);
    }
    for (let i = 0; i < 18; i++) {
      const x = 428 + (i * 17) % 109 + Math.sin(effectTime + i) * 25;
      const y = 285 - (i * 29 + effectTime * 58) % 148;
      rect(i % 3 ? '#e199487f' : '#ffd499ac', x + drift, y, 2, 2);
    }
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

function drawFighter(fighter) {
  const { x, y, face, attack, guard, hp, flash, walk, vx } = fighter;
  const movement = !attack && !guard && Math.abs(vx) > 25;
  const breath = Math.sin(effectTime * 6 + fighter.i) * 1.45;
  const bob = y === 0 && movement ? -Math.abs(Math.sin(walk * 1.8)) * 4 : 0;
  const fade = 1 - Math.min(.75, -y / 150);
  ctx.save();
  ctx.fillStyle = 'rgba(6,9,12,' + (fade * .75) + ')';
  ctx.beginPath();
  ctx.ellipse(x, floor + 5, 38 + y / 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!available(fighterArt)) {
    ctx.restore();
    return;
  }
  ctx.translate(Math.round(x), Math.round(floor + y + bob));
  ctx.scale(face, 1);

  let atlas = fighterArt;
  let pose = guard ? 3 : 0;
  let lean = movement ? Math.sign(vx) * face * .045 : 0;
  if (available(motionArt) && (!hp || (!attack && !guard && (flash > .06 || y < 0 || movement)))) {
    atlas = motionArt;
    if (!hp || flash > .06) pose = 3;
    else if (y < 0) pose = 2;
    else pose = Math.floor(walk * 1.28) % 2;
  }
  if (attack) {
    const { name, move, age } = attack;
    const active = age >= move.active - .022 && age < move.active + (name === 'rush' ? .21 : .10);
    if (active) {
      pose = name === 'kick' ? 2 : 1;
      lean = name === 'rush' ? .15 : .035;
    } else if (age < move.active) {
      lean = -.05;
    }
  }
  if (!hp) {
    ctx.translate(9, -12);
    lean = -1.33;
  }
  ctx.rotate(lean);
  const anchor = (atlas === motionArt ? [195, 226, 212, 211] : [202, 218, 162, 218])[pose];
  const sheetWidth = atlas.naturalWidth / 4;
  const sheetHeight = atlas.naturalHeight / 2;
  const scale = .355;
  const dy = hp && !attack && !guard && y === 0 ? breath : 0;
  ctx.imageSmoothingEnabled = true;
  if (flash > .08) ctx.filter = 'brightness(1.5) saturate(.8)';
  ctx.drawImage(atlas, Math.floor(pose * sheetWidth), Math.floor(fighter.i * sheetHeight),
    Math.floor(sheetWidth), Math.floor(sheetHeight), -anchor * scale,
    -sheetHeight * scale + 5 + dy, sheetWidth * scale, sheetHeight * scale);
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

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.sin(effectTime * 180) * shake, Math.cos(effectTime * 153) * shake * .3);
  scenery();
  for (const fighter of fighters) drawFighter(fighter);
  for (const p of projectiles) {
    const d = Math.sign(p.vx);
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 45);
    glow.addColorStop(0, '#ffe28abf');
    glow.addColorStop(.35, '#ff872f86');
    glow.addColorStop(1, '#ee542800');
    ctx.globalCompositeOperation = 'screen';
    rect(glow, p.x - 45, p.y - 45, 90, 90);
    ctx.globalCompositeOperation = 'source-over';
    polygon('#ef6935', [[p.x - d * 62, p.y + 7], [p.x - d * 29, p.y - 12], [p.x + d * 9, p.y - 13], [p.x + d * 19, p.y], [p.x + d * 7, p.y + 12], [p.x - d * 28, p.y + 10]]);
    polygon('#ffd584', [[p.x - d * 38, p.y + 4], [p.x - d * 8, p.y - 7], [p.x + d * 12, p.y - 3], [p.x + d * 14, p.y + 4], [p.x - d * 5, p.y + 7]]);
    rect('#fff5d6', p.x - 4, p.y - 2, 11, 4);
  }
  for (const hit of slashes) {
    const progress = hit.life / .22;
    ctx.save();
    ctx.translate(hit.x, hit.y);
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
      ctx.drawImage(asset, p.x - size / 2, p.y - size / 2, size, size);
    } else if (p.type === 'spark') {
      line(p.color, 2 + progress * 2, [[p.x, p.y], [p.x - p.vx * .048, p.y - p.vy * .048]]);
    } else {
      rect(p.color, p.x, p.y, 3 + (1 - progress) * 6, 3);
    }
  }
  ctx.restore();
}

const controlLabels = [
  [['A', 'D', 'Move'], ['W', 'Jump'], ['S', 'Block'], ['F', 'Jab'], ['G', 'Kick'], ['H', 'Cinder Shot']],
  [['←', '→', 'Move'], ['↑', 'Jump'], ['↓', 'Block'], ['J', 'Jab'], ['K', 'Kick'], ['L', 'Arc Rush']],
];
const keyIcons = { '←': 'arrow_left', '→': 'arrow_right', '↑': 'arrow_up', '↓': 'arrow_down' };
elements.controls.innerHTML = controlLabels.map((groups, i) => {
  const labels = groups.map(group => {
    const name = group.at(-1);
    const icons = group.slice(0, -1).map(key => {
      const file = keyIcons[key] || key.toLowerCase();
      return '<kbd><img src="assets/key_' + file + '.png" alt="' + key + '" data-key="' + key + '"></kbd>';
    }).join('');
    return '<span>' + icons + ' ' + name + '</span>';
  }).join('');
  return '<div class="control-row ' + (i ? 'volt' : 'ember') + '"><strong>P' + (i + 1) + '</strong>' + labels + '</div>';
}).join('');
for (const icon of elements.controls.querySelectorAll('img')) {
  function fallback() { icon.replaceWith(icon.dataset.key); }
  if (icon.complete && !icon.naturalWidth) fallback();
  else icon.addEventListener('error', fallback, { once: true });
}

elements.start.addEventListener('click', () => {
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
    document.querySelector('#touch').hidden = mode === 'local';
    for (const option of elements.modes.querySelectorAll('button')) option.setAttribute('aria-pressed', option === button);
    play('ui');
    updateHud();
  });
}

const gameKeys = new Set(bindings.flatMap(Object.values));
window.addEventListener('keydown', event => {
  if (event.code === 'Escape' && !event.repeat) togglePause();
  if (!gameKeys.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if (paused || !['intro', 'live'].includes(state)) return;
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
updateHud();
requestAnimationFrame(frame);
