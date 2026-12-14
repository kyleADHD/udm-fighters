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
  { name: 'Brigette', special: 'Laptop Toss', move: 'laptop', costume: 'HYROX' },
  { name: 'Tyron', special: 'Samoosa Stars', move: 'samoosas', specialSheet: 'rush', costume: 'Courtside' },
  { name: 'Samantha', special: 'Donut Volley', move: 'donuts', costume: 'Stripes' },
  { name: 'Kyle', special: 'Monster Barrage', move: 'cans', costume: 'Streetwear' },
  { id: 'humbs', name: 'Humbs', special: 'On Hold', move: 'headsets', heightScale: .95, format: 'webp' },
  { id: 'uncle', name: 'Uncle TK', special: 'Hard Reboot', move: 'reboot', heightScale: 1.015, format: 'webp' },
  { id: 'ipfi', name: 'Ipfi', special: 'Notification Storm', move: 'alerts', heightScale: 1.06, format: 'webp' },
  { name: 'Jacqui', special: 'G63 Call-Out', move: 'motorcade', format: 'webp' },
];
const cpuStyles = {
  laptop: { spacing: 225, retreat: 155, throwRange: 330, special: .73, jab: .62, jump: .12 },
  samoosas: { spacing: 180, retreat: 108, throwRange: 285, special: .78, jab: .72, jump: .70 },
  donuts: { spacing: 235, retreat: 135, throwRange: 335, special: .86, jab: .45, jump: .28 },
  cans: { spacing: 135, retreat: 88, throwRange: 195, special: .82, jab: .20, jump: .08 },
  headsets: { spacing: 210, retreat: 130, throwRange: 340, special: .75, jab: .52, jump: .33 },
  reboot: { spacing: 175, retreat: 112, throwRange: 263, special: .78, jab: .47, jump: .10 },
  motorcade: {
    spacing: 210, retreat: 135, throwRange: 355, special: .68, jab: .75, jump: .29,
    hard: { spacing: 255, retreat: 170, throwRange: 425 },
  },
  alerts: { spacing: 270, retreat: 135, throwRange: 365, special: .80, jab: .52, jump: .50 },
};
const cpuDifficulty = {
  easy: { think: .36, variance: .22, defend: .34, attack: .62, combo: 0 },
  normal: { think: .25, variance: .20, defend: .53, attack: .80, combo: .28 },
  hard: { think: .17, variance: .16, defend: .68, attack: .94, combo: .53 },
};
const attacks = {
  jab: { kind: 'jab', end: .30, active: .09, range: 83, damage: 8, push: 125, stun: .20, gain: 10 },
  kick: { kind: 'kick', end: .49, active: .195, range: 110, damage: 14, push: 195, stun: .29, gain: 15 },
  laptop: { end: .58, active: .22, projectile: true, cost: 40, damage: 21, chip: 3, push: 220, stun: .31, gain: 0 },
  samoosas: { end: .55, active: .20, projectile: true, cost: 40, damage: 7, chip: 1, push: 155, stun: .20, gain: 0 },
  donuts: { end: .63, active: .22, projectile: true, cost: 40, damage: 4, chip: 1, push: 108, stun: .16, gain: 0 },
  cans: { end: .58, active: .23, projectile: true, cost: 40, damage: 7, chip: 1, push: 145, stun: .19, gain: 0 },
  headsets: { end: .72, active: .21, projectile: true, cost: 40, damage: 16, chip: 2, push: 160, stun: .26, gain: 0 },
  reboot: { end: .65, active: .24, projectile: true, cost: 40, damage: 18, chip: 3, push: 280, stun: .30, gain: 0 },
  motorcade: { end: .57, active: .19, projectile: true, cost: 40, damage: 20, chip: 3, push: 420, stun: .82, gain: 0 },
  alerts: { end: .61, active: .22, projectile: true, cost: 40, damage: 6, chip: 1, push: 132, stun: .17, gain: 0 },
};
const fightStyles = {
  laptop: {
    jab: { ...attacks.jab, active: .10, range: 86, damage: 7 },
    kick: { ...attacks.kick, active: .19, end: .48, range: 111, damage: 13 },
    jump: 520, airSpeed: 185,
  },
  samoosas: {
    jab: { ...attacks.jab, active: .085, end: .30, range: 81 },
    kick: { ...attacks.kick, end: .47, range: 111 },
    jump: 550, airSpeed: 195,
  },
  donuts: {
    jab: { ...attacks.jab, active: .09, range: 84, push: 142 },
    kick: { ...attacks.kick, active: .18, end: .46, range: 109, push: 230 },
    jump: 505, airSpeed: 187,
  },
  cans: {
    jab: { ...attacks.jab, active: .10, end: .32, range: 88, damage: 10 },
    kick: { ...attacks.kick, active: .19, end: .49, range: 117, damage: 15, push: 210 },
    jump: 475, airSpeed: 165,
  },
  headsets: {
    jab: { ...attacks.jab, active: .10, range: 82 },
    kick: { ...attacks.kick, active: .195, range: 110 },
    jump: 525, airSpeed: 190,
  },
  reboot: {
    jab: { ...attacks.jab, active: .095, range: 89, damage: 9 },
    kick: { ...attacks.kick, active: .19, range: 116, damage: 15 },
    jump: 490, airSpeed: 170,
  },
  motorcade: {
    jab: { ...attacks.jab, active: .09, range: 88 },
    kick: { ...attacks.kick, active: .18, range: 115 },
    jump: 505, airSpeed: 182,
  },
  alerts: {
    jab: { ...attacks.jab, active: .09, range: 89 },
    kick: { ...attacks.kick, active: .18, range: 113 },
    jump: 535, airSpeed: 191,
  },
};
// Each trajectory defines the launch distance, height, horizontal speed, and vertical velocity.
const projectilePatterns = {
  laptop: { gravity: 320, paths: [[72, 109, 540, -64]] },
  samoosas: { gravity: 0, interval: .048, lifetime: .78, paths: Array(3).fill([59, 103, 700, 0]) },
  donuts: { gravity: 110, paths: [-2, -1, 0, 1, 2].map(offset => [
    72 - Math.abs(offset) * 6, 104 - offset * 11, 540 - Math.abs(offset) * 42, offset * 35 - 10,
  ]) },
  cans: { gravity: 0, interval: .052, lifetime: .57, paths: Array(3).fill([59, 103, 655, 0]) },
  headsets: { gravity: 0, lifetime: .44, paths: [[54, 102, 800, 0]] },
  reboot: { gravity: 0, lifetime: .47, paths: [[55, 76, 555, 0]] },
  motorcade: { gravity: 0, paths: [[0, 63, 1100, 0]] },
  alerts: { gravity: 0, interval: .065, lifetime: .82, paths: [[58, 120, 620, 6], [58, 103, 620, 20], [58, 86, 620, 32]] },
};
const backgrounds = ['bg', 'far-buildings', 'buildings', 'foreground'].map(name => sprite(name + '.png'));
const g63 = sprite('g63.webp');
const knockdownArt = sprite('g63-knockdown.webp');
const damagedKnockdownArt = sprite('g63-knockdown-damaged.webp');
const motorcadeArt = [g63, knockdownArt, damagedKnockdownArt];
const carWidth = 514;
const spark = sprite('spark.png');
const dust = sprite('dust.png');
const bloodImpactArt = sprite('blood-impact.webp');
const damagedHealth = 50;
const impactDuration = .30;
// The origin stays at the contact point as the painted spray grows across each cell.
const impactOrigins = [[.34, .64], [.20, .67], [.11, .72], [.11, .72], [.11, .72], [.11, .72]];
const slashes = [];
const stageArt = sprite('udm-reception.png');
const fighterSprites = roster.map(({ move, costume }) => Array.from({ length: costume ? 2 : 1 }, () => Object.fromEntries(
  ['movement', 'walk', 'combat', 'reactions', move].map(sheet => [sheet, { clean: new Image(), damaged: new Image() }])
)));
const signatureSprites = roster.map(() => [new Image(), new Image()]);
const costumeChoices = roster.map(() => 0);

function fighterArt(characterIndex, costume, asset, damaged = false) {
  const { name, id = name.toLowerCase(), format = 'png' } = roster[characterIndex];
  const outfit = costume ? '-alt' : '';
  const variant = damaged ? '-damaged' : '';
  const extension = costume || damaged || asset === 'signature' || asset === 'walk' ? 'webp' : format;
  return `assets/${id}${outfit}-${asset}${variant}.${extension}`;
}

function sprite(filename) {
  const asset = new Image();
  asset.src = 'assets/' + filename;
  return asset;
}

const elements = Object.fromEntries(
  ['sound', 'pause', 'timer', 'round', 'player-role', 'opponent', 'message', 'overlay', 'panel-label', 'panel-title', 'panel-body', 'modes', 'matchup-picks', 'character-select', 'title-screen', 'select-screen', 'story-screen', 'result-screen', 'story-label', 'story-title', 'story-video', 'story-captions', 'story-action', 'story-back', 'play', 'back', 'panel-action', 'change-fighter', 'start', 'costume', 'difficulty', 'controls']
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
  laptop: 'laptop.ogg', donuts: 'donuts.ogg', cans: 'cans.ogg', samoosas: 'arc.ogg',
  motorcade: 'g63.ogg',
  headsets: 'arc.ogg', reboot: 'guard.ogg', alerts: 'ui.ogg',
  fight: 'fight.ogg', ko: 'ko.ogg', round1: 'round1.ogg', round2: 'round2.ogg', round3: 'round3.ogg',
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

const requestedMode = new URLSearchParams(window.location.search).get('mode');
let autoStart = requestedMode === 'autoplay';
let mode = autoStart ? 'watch' : requestedMode === 'story' ? 'story' : 'cpu';
let difficulty = 'normal';
const matchup = [0, 1];
const chapterRivals = [1, 3, 0, 2, 5, 6, 4, 0];
let freeOpponent = matchup[1];
let storyScene = null;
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
let headsetTether = null;
let particles = [];
let blood = [];
let fighters = newFighters();

function newFighters() {
  return matchup.map((characterIndex, i) => ({
    ...roster[characterIndex], characterIndex, costumeIndex: costumeChoices[characterIndex],
    i, x: i ? 689 : 271, y: 0, vx: 0, vy: 0,
    face: i ? -1 : 1, hp: 100, charge: 50, stun: 0, guard: false,
    attack: null, queued: null, reaction: null, flash: 0, aiWait: 0, aiGuard: 0, walk: .5, walking: false,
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
  for (const name of ['title', 'select', 'story', 'result']) elements[name + '-screen'].hidden = name !== screen;
  elements.overlay.dataset.screen = screen;
  elements.overlay.hidden = false;
  focus.focus({ preventScroll: true });
}

function showTitle() {
  autoStart = false;
  state = 'menu';
  showScreen('title', elements.play);
}

function showFighterSelect() {
  if (storyScene) closeStoryScene();
  state = 'select';
  paused = false;
  play('ui');
  selectingSlot = 0;
  showScreen('select', fighterButtons[matchup[0]]);
  updatePlayers();
}

function showPanel(label, title, body, action, canChangeFighter) {
  elements['panel-label'].textContent = label;
  elements['panel-title'].textContent = title;
  elements['panel-body'].textContent = body;
  elements['panel-action'].textContent = action;
  elements['change-fighter'].hidden = !canChangeFighter;
  showScreen('result', elements['panel-action']);
}

function showStoryScene(scene) {
  const ending = scene === 'ending';
  storyScene = scene;
  state = 'story';
  elements.pause.disabled = true;
  elements['story-label'].textContent = ending ? 'Chapter 1 · After the match' : 'Chapter 1';
  elements['story-title'].textContent = ending ? 'Release Deployed' : 'The Last Working Laptop';
  elements['story-action'].textContent = ending ? 'Continue' : 'Skip to fight';
  elements['story-captions'].src = `assets/story-${scene}.vtt`;
  const video = elements['story-video'];
  video.muted = !sound;
  video.src = `assets/story-${scene}.mp4`;
  showScreen('story', elements['story-action']);
  video.play().catch(() => {});
}

function closeStoryScene() {
  const video = elements['story-video'];
  video.pause();
  video.removeAttribute('src');
  video.load();
  storyScene = null;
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
  headsetTether = null;
  particles = [];
  blood = [];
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
  if (paused) showPanel('UDM RECEPTION', 'PAUSED', 'Press Esc or choose Resume to continue.', 'Resume', mode === 'watch');
  else {
    elements.overlay.hidden = true;
    elements.pause.focus({ preventScroll: true });
  }
}

function endRound() {
  state = 'roundEnd';
  countdown = roundEndDuration;
  projectiles = projectiles.filter(p => p.kind === 'motorcade' && p.connected);
  headsetTether = null;
  const [a, b] = fighters;
  const winner = a.hp === b.hp ? null : a.hp > b.hp ? a : b;
  roundWinner = winner;
  if (winner) wins[winner.i]++;
  for (const fighter of fighters) {
    fighter.attack = null;
    fighter.walking = false;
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
  if (mode === 'story') {
    if (winner.i === 0) showStoryScene('ending');
    else showPanel('Chapter 1', 'The laptop goes to ' + winner.name, 'Win two rounds to take the laptop and get the release out.', 'Try again', true);
    return;
  }
  showPanel('Match complete', winner.name + ' wins', wins[0] + ' – ' + wins[1], 'Rematch', true);
}

function inputFor(fighter, other, dt) {
  if (mode === 'local' || (mode !== 'watch' && fighter.i === 0)) {
    const map = bindings[fighter.i];
    return {
      move: Number(keys.has(map.right)) - Number(keys.has(map.left)),
      jump: pressed.has(map.jump), guard: keys.has(map.guard),
      attack: ['special', 'kick', 'jab'].find(move => pressed.has(map[move])),
    };
  }
  const distance = Math.abs(other.x - fighter.x);
  const style = cpuStyles[fighter.move];
  const positioning = style[difficulty] ?? style;
  const { jab, kick } = fightStyles[fighter.move];
  const level = cpuDifficulty[difficulty];
  const specialReady = fighter.charge >= attacks[fighter.move].cost && fighter.y === 0
    && (fighter.move !== 'motorcade' || !projectiles.some(p => p.kind === 'motorcade'));
  const spacing = specialReady ? positioning.spacing : 75;
  const roomBehind = fighter.face > 0 ? fighter.x > 63 : fighter.x < width - 63;
  fighter.aiWait -= dt;
  fighter.aiGuard = Math.max(0, fighter.aiGuard - dt);
  const retreat = specialReady && roomBehind && distance < positioning.retreat;
  const input = { move: retreat ? -fighter.face : distance > spacing ? fighter.face : 0,
    jump: false, guard: fighter.aiGuard > 0 };
  if (fighter.aiWait > 0 || fighter.stun || input.guard) return input;
  if (other.reaction === 'runOver' || other.reaction === 'springUp') return input;

  if (fighter.attack) {
    const action = specialReady ? 'special' : 'kick';
    if (!fighter.attack.move.cost && distance <= kick.range && canCancelAttack(fighter.attack, action)) {
      fighter.aiWait = level.think + Math.random() * level.variance;
      if (Math.random() < level.combo) input.attack = action;
    }
    return input;
  }

  fighter.aiWait = level.think + Math.random() * level.variance;
  const incoming = projectiles.find(p => {
    if (p.connected || p.age < 0 || p.owner !== other || Math.sign(p.vx) === fighter.face) return false;
    const arrival = (fighter.x - p.x) / p.vx;
    const height = floor - (p.y + p.vy * arrival + .5 * p.gravity * arrival ** 2);
    return arrival > 0 && arrival < (p.kind === 'motorcade' ? .12 : .28) && p.age + arrival < p.lifetime && height >= 24 && height <= 136;
  });
  const attack = other.attack;
  const meleeThreat = attack && !attack.hit && !attack.move.projectile
    && other.face === -fighter.face && other.y > -62 && distance <= attack.move.range + 6;
  if (fighter.y === 0 && (incoming || meleeThreat) && Math.random() < level.defend) {
    input.jump = !!incoming && Math.abs(fighter.x - incoming.x) > Math.abs(incoming.vx) * .17
      && Math.random() < style.jump;
    if (!input.jump) {
      fighter.aiGuard = incoming ? .44 : .26;
      input.guard = true;
    }
    return input;
  }
  if (specialReady && other.y > -65 && distance <= positioning.throwRange
      && Math.random() < style.special * level.attack) {
    input.attack = 'special';
  } else if (distance <= kick.range && Math.random() < level.attack) {
    input.attack = distance <= jab.range && Math.random() < style.jab ? 'jab' : 'kick';
  }
  return input;
}

function canCancelAttack(attack, action) {
  return attack?.connected && !attack.move.cost && attack.age >= attack.move.active + .035
    && (action === 'special' || (attack.name === 'jab' && action === 'kick'));
}

function beginAttack(fighter, action) {
  if (!action) return;
  const name = action === 'special' ? fighter.move : action;
  const move = action === 'special' ? attacks[name] : fightStyles[fighter.move][action];
  if (move.cost && (fighter.charge < move.cost || fighter.y < -3)) return;
  if (name === 'motorcade') {
    if (projectiles.some(p => p.kind === 'motorcade')) return;
    play('ui');
  }
  fighter.charge -= move.cost || 0;
  fighter.attack = { name, move, age: 0, hit: false, connected: false };
}

function impact(source, target, move, direction, count = 1, volley = null) {
  if (!target.hp || target.reaction === 'runOver' || target.reaction === 'springUp') return;
  const blocked = target.guard && target.face === -direction;
  const damage = count * (blocked ? (move.chip ?? (move.cost ? 4 : 0)) : move.damage);
  target.hp = Math.max(0, target.hp - damage);
  target.stun = blocked ? .13 : move.stun;
  target.flash = blocked ? .08 : .16;
  target.reaction = blocked ? 'block' : 'stagger';
  if (!blocked) {
    if (target.attack?.name === 'motorcade' && !target.attack.hit) {
      target.charge = Math.min(100, target.charge + attacks.motorcade.cost / 2);
    }
    target.attack = null;
    target.queued = null;
  }
  if (source.attack?.move === move) source.attack.connected = !blocked;
  target.vx = direction * move.push * (blocked ? .34 : 1);
  const runOver = move === attacks.motorcade && !blocked;
  if (runOver) {
    target.reaction = 'runOver';
    target.vy = -225;
    target.guard = false;
    target.face = -direction;
  }
  if (move === attacks.headsets && !blocked && target.hp && source.attack?.move === move) {
    target.vx = 0;
    if (target.y < 0) target.vy = Math.max(target.vy, 180);
    target.face = -direction;
    headsetTether = { source, target, direction, age: 0 };
  }
  // Staggered hits from the same throw award charge on first contact.
  if (!volley?.credited) {
    target.charge = clamp(target.charge + (blocked ? 8 : 5), 0, 100);
    source.charge = clamp(source.charge + (blocked ? 4 : move.gain), 0, 100);
    if (volley) volley.credited = true;
  }
  hitStop = blocked ? .033 : .060;
  shake = runOver ? 11 : blocked ? 3 : 7;
  const x = target.x - direction * 21;
  const y = floor + (runOver ? -63 : target.y - 77);
  const impactY = !blocked && move.kind === 'jab' ? y - 38 : y;
  if (!blocked && damage > 0) sprayBlood(x, impactY, direction, damage);
  const duration = blocked ? .22 : impactDuration;
  slashes.push({ x, y: impactY, direction, blocked, duration, life: duration, heavy: damage >= 14 });
  burst(x, y, blocked ? '#8ffaff' : '#ffe0a6', blocked ? 8 : 17, 'spark');
  play(blocked || move === attacks.laptop ? 'guard' : move.damage <= 8 ? 'jab' : 'kick');
}

function updateFighter(fighter, input, dt) {
  const style = fightStyles[fighter.move];
  fighter.flash = Math.max(0, fighter.flash - dt);
  fighter.stun = Math.max(0, fighter.stun - dt);
  fighter.charge = Math.min(100, fighter.charge + dt * 3.6);
  if (fighter.reaction === 'runOver' || fighter.reaction === 'springUp') {
    updateKnockdown(fighter, dt);
    return;
  }
  if (input.attack) fighter.queued = { name: input.attack, time: .14 };
  if (fighter.queued && (fighter.queued.time -= dt) <= 0) fighter.queued = null;
  const free = !fighter.stun && !fighter.attack;
  const holdingBlock = fighter.stun > 0 && fighter.reaction === 'block';
  fighter.guard = (free || holdingBlock) && input.guard && fighter.y === 0;
  if (free && !fighter.guard && input.jump && fighter.y === 0) {
    fighter.vy = -style.jump;
    burst(fighter.x, floor - 5, '#a589b6', 5, 'dust');
  }
  const cancel = canCancelAttack(fighter.attack, fighter.queued?.name);
  if ((free && !fighter.guard || cancel) && fighter.queued) {
    beginAttack(fighter, fighter.queued.name);
    fighter.queued = null;
  }
  if (free && !fighter.attack && !fighter.guard) fighter.vx = input.move * (fighter.y ? style.airSpeed : 225);
  else fighter.vx *= Math.pow(.001, dt);
  fighter.x = clamp(fighter.x + fighter.vx * dt, 45, width - 45);
  advanceVertical(fighter, dt);
  if (fighter.attack) fighter.attack.age += dt;
}

function updateKnockdown(fighter, dt) {
  if (fighter.reaction === 'runOver') {
    fighter.stun = Math.max(fighter.stun, .1);
    fighter.vx *= Math.pow(.001, dt);
    fighter.x = clamp(fighter.x + fighter.vx * dt, 45, width - 45);
    if (fighter.y === 0 && fighter.vy === 0) {
      if (projectiles.some(p => p.kind === 'motorcade')) return;
      fighter.reaction = 'springUp';
      fighter.vy = -330;
      fighter.vx = 0;
      burst(fighter.x, floor - 4, '#cec5ba', 6, 'dust');
    }
  }
  advanceVertical(fighter, dt);
  if (fighter.reaction === 'springUp' && fighter.y === 0) {
    fighter.reaction = null;
    fighter.stun = 0;
  }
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
  const { paths, gravity, interval = 0, lifetime = Infinity } = projectilePatterns[name];
  const volley = paths.length > 1 ? { credited: false } : null;
  play(name);
  paths.forEach(([distance, height, speed, vy], variant) => {
    projectiles.push({
      owner: fighter, kind: name, move, volley, variant, age: -variant * interval, gravity, lifetime,
      x: name === 'motorcade' ? (fighter.face > 0 ? 0 : width) : fighter.x + fighter.face * distance,
      y: floor + fighter.y - height,
      vx: fighter.face * speed, vy,
    });
  });
}

function resolveAttack(fighter, other) {
  const action = fighter.attack;
  if (!action) return null;
  const { name, move, age } = action;
  if (age >= move.end && headsetTether?.source !== fighter) {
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
  if (age <= move.active + .055 && distance >= 0 && distance <= move.range &&
      Math.abs(fighter.y - other.y) < 62) {
    action.hit = true;
    return [fighter, other, move, fighter.face];
  }
  return null;
}

function reelHeadset(dt) {
  const { source, target, direction } = headsetTether;
  if (!source.attack || !source.hp || !target.hp) {
    headsetTether = null;
    return;
  }
  headsetTether.age += dt;
  const gap = (target.x - source.x) * direction - (fighterSpacing + 8);
  const travel = Math.min(Math.max(0, gap), 950 * dt);
  if (target.y === 0 && Math.floor(target.x / 44) !== Math.floor((target.x - direction * travel) / 44)) {
    burst(target.x, floor - 4, '#e6bf96', 3, 'dust');
  }
  target.x -= direction * travel;
  target.vx = 0;
  target.stun = Math.max(target.stun, .18);
  if (gap <= travel) {
    headsetTether = null;
    source.attack = null;
  }
}

// The leading bumper is the hit point. Keep driving until the rear clears the arena.
function driveCar(car, dt) {
  car.x += car.vx * dt;
  const rear = car.x - Math.sign(car.vx) * carWidth;
  if (rear > 0 && rear < width && Math.floor(car.age * 25) !== Math.floor((car.age - dt) * 25)) {
    burst(rear, floor, '#cec5ba', 3, 'dust');
  }
  return car.vx > 0 ? rear < width : rear > 0;
}

function advanceStride(fighter, startX) {
  const distance = fighter.x - startX;
  fighter.walking = fighter.y === 0 && !fighter.attack && !fighter.stun && !fighter.guard
    && distance * fighter.vx > 0;
  if (!fighter.walking) return;

  // One cycle covers two 92-pixel steps in the 256-pixel walk cells.
  const stride = 184 * 156 * fighterScale * (fighter.heightScale ?? 1) / 256;
  fighter.walk = (fighter.walk + distance * fighter.face / stride + 1) % 1;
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
  const startA = a.x;
  const startB = b.x;
  updateFighter(a, inputA, dt);
  updateFighter(b, inputB, dt);
  if (Math.abs(a.y - b.y) < 80 && order[1].x - order[0].x < fighterSpacing) {
    const halfSpacing = fighterSpacing / 2;
    const center = clamp((a.x + b.x) / 2, 45 + halfSpacing, width - 45 - halfSpacing);
    order[0].x = center - halfSpacing;
    order[1].x = center + halfSpacing;
  }
  advanceStride(a, startA);
  advanceStride(b, startB);
  const hits = [resolveAttack(a, b), resolveAttack(b, a)].filter(Boolean);
  const volleyHits = new Map();
  projectiles = projectiles.filter(p => {
    if (p.kind === 'headsets' && p.owner.attack?.move !== p.move) return false;
    p.age += dt;
    if (p.age < 0) return true;
    if (p.age >= p.lifetime) return false;
    const flightTime = Math.min(dt, p.age);
    if (p.kind === 'motorcade') {
      if (!driveCar(p, flightTime)) return false;
      if (p.connected) return true;
    } else {
      p.x += p.vx * flightTime;
    }
    p.y += p.vy * flightTime;
    p.vy += p.gravity * flightTime;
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
        else volleyHits.set(p.volley, [...hit, 1, p.volley]);
      } else hits.push(hit);
      if (p.kind === 'motorcade') {
        p.connected = true;
        return true;
      }
      return false;
    }
    return p.x > -60 && p.x < width + 60;
  });
  for (const hit of [...hits, ...volleyHits.values()]) impact(...hit);
  if (headsetTether) reelHeadset(dt);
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
  for (const drop of blood) {
    drop.life -= dt;
    if (drop.onFloor) continue;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vy += dt * 650;
    if (drop.y >= floor && drop.vy > 0 && drop.life > 0) {
      drop.onFloor = true;
      drop.y = floor + drop.floorOffset;
      drop.life = 3.8;
    }
  }
  blood = blood.filter(drop => drop.life > 0);
  if (bannerTime > 0 && (bannerTime -= dt) <= 0) setBanner('');
  if (state === 'intro' && (countdown -= dt) <= 0) {
    state = 'live';
    setBanner('FIGHT!', .65);
    play('fight');
  } else if (state === 'live') {
    advanceCombat(dt);
  } else if (state === 'roundEnd') {
    projectiles = projectiles.filter(car => {
      car.age += dt;
      return driveCar(car, dt);
    });
    for (const fighter of fighters) {
      fighter.flash = Math.max(0, fighter.flash - dt);
      advanceVertical(fighter, dt);
    }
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
      [250,494,[187,29],[312,41]],
      [250,494,[188,29],[312,41]],
      [249,494,[166,25],[355,22]],
      [247,494,[184,10],[288,39]],
      [248,470],
      [249,487,[198,23],[304,25]],
    ],
    combat: [
      [245,496,[150,28],[347,40]],
      [243,496,[150,28],[346,41]],
      [237,496,[217,40]],
      [202,496,[182,30]],
      [195,496,[150,28]],
      [225,496,[134,28],[332,42]],
    ],
    reactions: [
      [273,497,[185,29],[360,44]],
      [255,497,[166,30],[345,44]],
      [253,497,[238,64]],
      [271,494,[151,18],[229,46],[357,45]],
      [244,496,[179,27],[308,45]],
      [224,495,[164,28],[283,44]],
    ],
    laptop: [
      [234,492,[182,28],[316,42]],
      [236,492,[143,29],[318,43]],
      [219,492,[121,28],[301,43]],
      [229,494,[116,29],[311,44]],
      [223,494,[113,31],[305,45]],
      [224,494,[141,30],[306,44]],
    ],
  },
  {
    movement: [
      [245,482,[159,30],[331,46]],
      [238,481,[150,30],[330,47]],
      [211,479,[132,46],[352,19]],
      [238,485,[357,48]],
      [234,470],
      [237,493,[195,20],[292,22]],
    ],
    combat: [
      [253,484,[147,26],[350,44]],
      [236,483,[92,26],[357,48]],
      [242,484,[213,26]],
      [192,485,[182,26]],
      [234,485,[206,26]],
      [247,485,[146,28],[359,46]],
    ],
    reactions: [
      [249,492,[131,28],[368,53]],
      [262,492,[135,27],[343,52]],
      [245,492,[130,27],[356,52]],
      [277,499,[127,23],[213,58],[370,51]],
      [243,502,[165,26],[291,49]],
      [228,503,[157,28],[292,49]],
    ],
    samoosas: [
      [247,491,[163,27],[316,49]],
      [236,491,[137,29],[323,52]],
      [238,491,[136,29],[324,52]],
      [239,491,[80,32],[377,54]],
      [233,492,[118,31],[353,53]],
      [231,491,[134,30],[326,51]],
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
  {
    movement: [
      [244,497,[178,34],[306,45]],
      [237,497,[172,34],[307,45]],
      [195,496,[108,29],[349,24]],
      [229,499,[121,39],[367,27]],
      [231,470],
      [243,491,[210,23],[274,19]],
    ],
    combat: [
      [241,497,[152,35],[330,44]],
      [222,497,[136,31],[329,45]],
      [242,497,[206,40]],
      [203,497,[183,40]],
      [238,497,[205,42]],
      [219,498,[136,34],[321,45]],
    ],
    reactions: [
      [249,499,[174,36],[337,45]],
      [254,499,[178,37],[326,47]],
      [263,499,[182,36],[316,49]],
      [272,503,[145,16],[228,52],[341,47]],
      [246,503,[178,35],[313,49]],
      [253,503,[184,35],[319,49]],
    ],
    headsets: [
      [263,503,[207,36],[302,42]],
      [258,503,[209,37],[304,42]],
      [255,503,[201,36],[297,43]],
      [255,503,[189,36],[298,42]],
      [253,503,[197,37],[302,43]],
      [264,503,[207,36],[304,42]],
    ],
  },
  {
    movement: [[249,495,[197,33],[312,45]],[249,495,[193,33],[311,46]],[235,493,[93,40],[388,53]],[255,495,[148,23],[356,51]],[233,465],[228,483,[187,29],[302,28]]],
    combat: [[254,494,[152,38],[368,51]],[224,494,[112,39],[347,53]],[219,490,[199,51]],[182,497,[162,42]],[232,493,[212,53]],[229,499,[144,38],[330,51]]],
    reactions: [[248,503,[161,35],[335,50]],[253,499,[168,39],[326,48]],[257,501,[176,42],[347,17]],[283,500,[163,23],[258,42],[378,52]],[248,504,[191,34],[305,45]],[242,504,[183,33],[301,45]]],
    reboot: [[258,506,[206,30],[310,46]],[247,506,[152,30],[341,49]],[241,506,[139,32],[342,49]],[256,504,[147,33],[365,52]],[244,504,[137,35],[350,51]],[247,504,[160,33],[334,51]]],
  },
  {
    movement: [[239,497,[173,31],[307,44]],[239,497,[173,31],[307,44]],[225,495,[119,29],[362,21]],[238,496,[125,26],[374,33]],[221,466],[221,491,[188,25],[279,11]]],
    combat: [[221,503,[132,39],[315,48]],[197,503,[103,39],[296,50]],[236,503,[216,42]],[185,503,[165,43]],[211,503,[191,44]],[204,502,[118,40],[304,48]]],
    reactions: [[253,499,[170,34],[326,48]],[250,498,[172,36],[322,48]],[249,499,[167,35],[316,45]],[270,505,[132,21],[213,40],[353,49]],[254,502,[198,30],[311,44]],[256,502,[199,29],[313,45]]],
    alerts: [[251,501,[201,18],[300,22]],[265,501,[214,27],[316,21]],[265,501,[213,28],[316,21]],[266,502,[214,27],[317,19]],[266,502,[214,27],[317,19]],[250,501,[200,18],[300,22]]],
  },
  {
    motorcade: Array(6).fill([259,503,[235,30],[291,30]]),
    movement: [[241,505,[115,21],[351,38]], [249,505,[142,24],[346,36]], [250,505,[106,39]], [246,505,[130,36]], [248,440], [254,500,[126,25],[349,40]]],
    combat: [[244,503,[93,20],[377,40]], [227,503,[85,22],[378,39]], [226,503,[233,32]], [185,503,[200,32]], [203,503,[212,32]], [244,503,[137,25],[354,39]]],
    reactions: [[235,506,[92,22],[364,37]], [237,505,[96,22],[375,34]], [260,505,[178,34],[359,42]], [254,505,[209,51],[374,37]], [254,508,[183,23],[316,32]], [253,509,[151,22],[374,31]]],
  },
];

// Each alternate atlas has its own pivots and floor contacts in the same 512-pixel cells.
const alternateFighterAnchors = [
  {
    movement: [
      [251,499,[190,27],[317,38]],
      [248,499,[184,26],[311,38]],
      [243,503,[152,22],[354,26]],
      [249,501,[170,13],[294,39]],
      [253,470],
      [244,499,[201,32],[297,34]],
    ],
    combat: [
      [244,501,[156,25],[333,36]],
      [212,501,[124,25],[301,36]],
      [208,500,[186,35]],
      [194,501,[172,32]],
      [205,500,[183,35]],
      [227,501,[139,25],[315,37]],
    ],
    reactions: [
      [253,503,[156,26],[350,41]],
      [233,503,[135,26],[330,41]],
      [250,503,[177,29],[309,45]],
      [254,499,[141,18],[222,49],[346,46]],
      [232,496,[163,25],[301,43]],
      [211,498,[138,25],[284,44]],
    ],
    laptop: [
      [239,506,[178,31],[321,40]],
      [230,506,[134,31],[312,41]],
      [217,507,[92,32],[299,42]],
      [223,497,[106,35],[305,45]],
      [208,497,[99,36],[290,45]],
      [223,497,[126,35],[305,43]],
    ],
  },
  {
    movement: [
      [246,489,[152,32],[334,46]],
      [240,489,[144,32],[333,47]],
      [211,484,[128,46],[354,21]],
      [237,493,[358,52]],
      [236,470],
      [232,491,[185,24],[292,26]],
    ],
    combat: [
      [248,486,[132,28],[351,45]],
      [233,486,[90,26],[347,48]],
      [239,486,[207,31]],
      [184,486,[168,31]],
      [232,486,[204,31]],
      [246,486,[137,29],[358,46]],
    ],
    reactions: [
      [257,492,[128,37],[364,51]],
      [233,491,[119,35],[325,53]],
      [218,491,[83,36],[316,55]],
      [284,497,[135,23],[226,53],[373,49]],
      [227,504,[145,34],[276,48]],
      [188,503,[102,33],[244,47]],
    ],
    samoosas: [
      [239,494,[142,33],[321,49]],
      [233,494,[118,34],[322,50]],
      [234,494,[118,34],[322,50]],
      [238,494,[85,35],[383,52]],
      [223,494,[119,33],[334,50]],
      [227,494,[120,33],[329,50]],
    ],
  },
  {
    movement: [
      [256,502,[186,30],[332,46]],
      [225,503,[153,30],[300,45]],
      [245,501,[101,26],[314,18]],
      [250,501,[159,26],[381,44]],
      [235,468],
      [266,503,[162,27],[272,20]],
    ],
    combat: [
      [242,502,[143,31],[334,45]],
      [243,502,[132,31],[324,44]],
      [212,502,[184,38]],
      [147,500,[160,41]],
      [207,501,[188,41]],
      [234,500,[124,34],[324,46]],
    ],
    reactions: [
      [273,496,[188,36],[371,48]],
      [248,497,[146,40],[336,46]],
      [244,497,[132,28],[318,48]],
      [256,501,[134,16],[260,40],[378,44]],
      [247,502,[162,38],[328,47]],
      [218,502,[130,38],[296,47]],
    ],
    donuts: [
      [235,501,[166,34],[321,45]],
      [209,501,[137,33],[292,44]],
      [210,502,[131,33],[292,46]],
      [221,502,[144,34],[317,46]],
      [198,502,[112,35],[286,47]],
      [213,502,[137,34],[292,46]],
    ],
  },
  {
    movement: [
      [254,494,[188,30],[328,46]],
      [236,493,[161,32],[308,44]],
      [247,493,[130,24],[334,20]],
      [271,491,[160,13],[360,48]],
      [233,462],
      [244,486,[208,18]],
    ],
    combat: [
      [246,483,[164,27],[322,42]],
      [244,483,[136,26],[310,42]],
      [220,483,[214,40]],
      [185,488,[168,36]],
      [228,487,[230,38]],
      [237,488,[144,26],[306,42]],
    ],
    reactions: [
      [240,497,[146,30],[368,15]],
      [216,496,[122,32],[320,8]],
      [258,493,[168,24],[379,16]],
      [237,497,[242,30]],
      [220,501,[158,26],[307,23]],
      [229,502,[172,26],[301,33]],
    ],
    cans: [
      [246,493,[162,32],[315,45]],
      [249,493,[161,33],[316,44]],
      [232,492,[135,33],[293,46]],
      [226,493,[132,34],[298,46]],
      [231,493,[136,36],[311,47]],
      [230,493,[134,34],[291,46]],
    ],
  },
];

const specialTimings = {
  laptop: [.052, .15, attacks.laptop.active, .34, .46],
  samoosas: [.055, .13, attacks.samoosas.active, .35, .46],
  donuts: [.055, .16, attacks.donuts.active, .43, .54],
  cans: [.05, .14, attacks.cans.active, .37, .48],
  headsets: [.05, .14, attacks.headsets.active, .37, .49],
  reboot: [.06, .16, attacks.reboot.active, .40, .53],
  motorcade: [.06, .14, .25, .39, .54],
  alerts: [.05, .13, attacks.alerts.active, .37, .49],
};

function fighterPose(fighter) {
  if (fighter.reaction === 'runOver') {
    if (fighter.flash > .1) return ['reactions', 2];
    return ['knockdown', fighter.y < 0 || fighter.vy < 0 ? 0 : 1];
  }
  if (fighter.reaction === 'springUp') {
    if (fighter.vy < -250) return ['knockdown', 0];
    if (fighter.vy < 100) return ['knockdown', 2];
    return ['movement', fighter.vy < 240 ? 4 : 5];
  }
  if (!fighter.hp) return ['reactions', fighter.y < 0 || countdown > roundEndDuration - .18 ? 2 : 3];
  if (roundWinner === fighter && fighter.y === 0 && countdown < roundEndDuration - .38) {
    return ['reactions', countdown < roundEndDuration - .85 ? 5 : 4];
  }
  if (headsetTether?.target === fighter) {
    // Recoil on contact, then brace against the cable with both arms.
    return ['reactions', headsetTether.age < .055 ? 2 : 1];
  }
  if (headsetTether?.source === fighter) return ['headsets', 4];
  if (fighter.attack?.name === 'headsets' && fighter.attack.hit &&
      projectiles.some(p => p.owner === fighter)) return ['headsets', 3];
  if (fighter.stun && fighter.reaction) return ['reactions', fighter.reaction === 'block' ? 1 : 2];
  if (fighter.guard) return ['reactions', 0];
  if (fighter.attack) {
    const { name, age, move } = fighter.attack;
    if (specialTimings[name]) {
      const frame = specialTimings[name].findIndex(end => age < end);
      return [name, frame === -1 ? 5 : frame];
    }
    const start = name === 'kick' ? 2 : 0;
    const hasRecoveryFrames = (fighterAnchors[fighter.characterIndex]?.combat.length ?? 6) >= 6;
    if (age < move.active - .015) return ['combat', start];
    if (age < move.active + .10) return ['combat', start + 1];
    if (age < move.end - .06) {
      if (name === 'jab' && hasRecoveryFrames) return ['combat', 5];
      return ['combat', hasRecoveryFrames ? 4 : start];
    }
    if (hasRecoveryFrames && fighter.y === 0) return ['combat', 5];
  }
  if (fighter.y < 0) return ['movement', fighter.vy < 20 ? 4 : 5];
  if (fighter.walking) return ['walk', Math.floor(fighter.walk * 16)];
  return ['movement', 0];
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

function drawEffectFrame(paint, art, index, x, y, width, height = width) {
  const cellWidth = Math.floor(art.naturalWidth / 3);
  const cellHeight = Math.floor(art.naturalHeight / 2);
  const sx = index % 3 * cellWidth;
  const sy = Math.floor(index / 3) * cellHeight;
  paint.drawImage(art, sx, sy, cellWidth, cellHeight, x - width / 2, y - height / 2, width, height);
}

const signatureFighterAnchors = [
  null, // Brigette's key poses are part of her regular atlases.
  null, // Tyron's key poses are part of his regular atlases.
  [ // Samantha
    [
      [244,502,1.002,[83,31],[307,14],[361,23]],
      [164,500,1.014,[166,47]],
      [245,413,1.162],
      [223,498,1.059,[67,26],[327,8],[376,23]],
      [244,502,1.002,[83,31],[305,15],[361,24]],
      [164,501,1.012,[166,47]],
      [245,413,1.158],
      [223,498,1.059,[67,26],[326,10],[376,25]],
    ],
    [
      [202,504,0.994,[88,32],[350,43]],
      [157,502,0.996,[161,47]],
      [247,437,1.079],
      [204,503,0.996,[55,23],[378,22]],
      [200,505,0.992,[88,32],[352,40]],
      [157,503,0.994,[162,47]],
      [248,438,1.079],
      [204,503,0.996,[55,23],[377,22]],
    ],
  ],
  [ // Kyle
    [
      [237,502,0.969,[94,32],[341,26]],
      [208,501,0.987,[166,38]],
      [242,396,1.192],
      [227,501,0.99,[97,31],[337,32]],
      [238,503,0.971,[94,32],[342,23]],
      [208,501,0.987,[166,38]],
      [242,396,1.188],
      [227,501,0.99,[96,30],[334,35]],
    ],
    [
      [242,499,0.967,[106,32],[351,29]],
      [222,499,0.973,[165,41]],
      [277,410,1.144],
      [220,502,0.967,[123,36],[340,31]],
      [242,502,0.963,[106,32],[349,32]],
      [222,502,0.971,[165,40]],
      [277,411,1.144],
      [220,505,0.963,[123,37],[336,34]],
    ],
  ],
];
function signatureFrame(sheet, index) {
  if (sheet === 'combat' && index === 1) return 0;
  if (sheet === 'combat' && index === 3) return 1;
  if (sheet === 'movement' && index === 4) return 2;
  if (sheet === 'reactions' && index === 0) return 3;
  return -1;
}

function drawFighter(fighter) {
  const { x, y, face, hp, flash, heightScale = 1 } = fighter;
  const [name, index] = fighterPose(fighter);
  if (name === 'knockdown') {
    // Two banks of six outfits, ordered by roster with alternates after defaults.
    const slot = fighter.characterIndex + Math.min(4, fighter.characterIndex) + fighter.costumeIndex;
    const column = (slot >= 6 ? 3 : 0) + index;
    const size = 196 * heightScale;
    const halfWidth = size * [.42, .5, .31][index];
    const center = clamp(x, halfWidth, width - halfWidth);
    drawShadow(center, floor + 3, halfWidth + 8, 10, y < 0 ? .32 : .68);
    ctx.save();
    ctx.translate(center, stageY(floor + y));
    ctx.scale(face, 1);
    ctx.drawImage(hp <= damagedHealth ? damagedKnockdownArt : knockdownArt, column * 400, slot % 6 * 256 + 1, 400, 255,
      -size / 2, -size * .6375, size, size * .6375);
    ctx.restore();
    return;
  }
  const sheets = fighterSprites[fighter.characterIndex][fighter.costumeIndex][name];
  if (!available(sheets.clean)) return;
  const lowHealth = hp <= damagedHealth;
  const signature = signatureSprites[fighter.characterIndex][fighter.costumeIndex];
  const keyPose = signatureFrame(name, index);
  const signatureIndex = keyPose + (lowHealth ? 4 : 0);
  const signatureAnchor = keyPose >= 0 && available(signature)
    ? signatureFighterAnchors[fighter.characterIndex]?.[fighter.costumeIndex][signatureIndex] : null;
  let cellWidth, cellHeight, sx, sy, anchorX, anchorY, contacts;
  let poseScale = 1;
  let atlas = lowHealth && available(sheets.damaged) ? sheets.damaged : sheets.clean;
  if (name === 'walk') {
    cellWidth = cellHeight = 256;
    sx = index % 4 * cellWidth;
    sy = Math.floor(index / 4) * cellHeight;
    anchorX = 256;
    anchorY = 502;
    contacts = [];
  } else if (signatureAnchor) {
    atlas = signature;
    cellWidth = Math.floor(signature.naturalWidth / 4);
    cellHeight = Math.floor(signature.naturalHeight / 2);
    sx = signatureIndex % 4 * cellWidth;
    sy = Math.floor(signatureIndex / 4) * cellHeight;
    [anchorX, anchorY, poseScale, ...contacts] = signatureAnchor;
  } else {
    cellWidth = Math.floor(sheets.clean.naturalWidth / 3);
    cellHeight = Math.floor(sheets.clean.naturalHeight / 2);
    const anchors = fighter.costumeIndex ? alternateFighterAnchors : fighterAnchors;
    [anchorX, anchorY, ...contacts] = anchors[fighter.characterIndex]?.[name]?.[index] ?? [256, 494];
    sx = index % 3 * cellWidth;
    sy = Math.floor(index / 3) * cellHeight;
  }
  const sole = Math.round(anchorY * cellHeight / 512);
  const sourceHeight = Math.min(cellHeight, sole + 3);
  const scale = 156 * fighterScale * heightScale * poseScale / cellHeight;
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
  if (name === 'movement' && index === 0) {
    // Breathe around the foot anchor, with the two fighters out of sync.
    const breath = Math.sin(effectTime * Math.PI + fighter.i * 2);
    ctx.scale(1, 1 + .009 * breath);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  const source = [sx, sy, cellWidth, sourceHeight];
  if (flash > .08 && hp) ctx.filter = 'brightness(1.25)';
  ctx.drawImage(atlas, ...source, drawX, drawY, frameWidth, frameHeight);
  ctx.restore();
}

function sprayBlood(x, y, direction, damage) {
  const count = Math.min(11, 4 + Math.ceil(damage / 3));
  for (let i = 0; i < count; i++) {
    const spread = (effectTime * 3 + x * .071 + i * .618) % 1;
    const lift = (i * .419 + spread) % 1;
    blood.push({
      x, y, vx: direction * (55 + spread * 170), vy: -35 - lift * 145,
      radius: 1.3 + lift * 2.3, life: .88 + spread * .18, floorOffset: 1 + spread * 8, onFloor: false,
    });
  }
}

function drawBlood(onFloor) {
  if (!blood.length) return;
  ctx.save();
  for (const drop of blood) {
    if (drop.onFloor !== onFloor) continue;
    ctx.globalAlpha = Math.min(onFloor ? .68 : .95, drop.life * 2);
    ctx.fillStyle = onFloor ? '#680b22' : '#a81434';
    ctx.beginPath();
    ctx.ellipse(drop.x, stageY(drop.y), drop.radius * (onFloor ? 1.9 : 1.25),
      drop.radius * (onFloor ? .55 : .8), onFloor ? 0 : Math.atan2(drop.vy, drop.vx), 0, Math.PI * 2);
    ctx.fill();
  }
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

function drawShotTrail(p, maxLength, color) {
  const tail = -Math.sign(p.vx) * Math.min(maxLength, Math.abs(p.vx) * p.age);
  if (tail === 0) return;
  const fade = ctx.createLinearGradient(tail, 0, 0, 0);
  fade.addColorStop(0, 'transparent');
  fade.addColorStop(1, color);
  polygon(fade, [[tail, 0], [0, -2.8], [0, 2.8]]);
}

function drawSamoosa(p) {
  const direction = Math.sign(p.vx);
  ctx.save();
  ctx.translate(p.x, stageY(p.y));

  drawShotTrail(p, 32, '#ffce75b3');
  ctx.rotate(direction * (p.age * (17 - p.variant * 2) + p.variant * .7));
  ctx.scale(.73, .73);
  ctx.shadowColor = '#281409b3';
  ctx.shadowBlur = 4;

  const crust = ctx.createLinearGradient(-11, -13, 9, 15);
  crust.addColorStop(0, '#ffe3a0');
  crust.addColorStop(.45, '#eba24a');
  crust.addColorStop(1, '#a34c18');
  ctx.fillStyle = crust;
  ctx.beginPath();
  ctx.moveTo(-3, -16);
  ctx.quadraticCurveTo(0, -19, 3, -15);
  ctx.lineTo(16, 9);
  ctx.quadraticCurveTo(19, 14, 13, 15);
  ctx.lineTo(-15, 14);
  ctx.quadraticCurveTo(-20, 14, -17, 9);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  line('#a85324', 1.6, [[0, -11], [-13, 10], [12, 10]]);
  line('#ffe0a0', 1, [[-10, 7], [0, -8]]);
  for (const [x, y] of [[1, -1], [5, 4], [-5, 5], [1, 7]]) {
    rect('#bd672d', x, y, 1.7, 1.3);
  }
  ctx.restore();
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
  drawShotTrail(p, 50, '#c8ff62ce');
  ctx.rotate(direction * (1.22 + .13 * Math.sin(16 * p.age + p.variant)));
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

function drawHeadset(source, direction, x, y, angle, latched = false) {
  const handX = source.x + direction * (latched ? 39 : 38);
  const handY = stageY(floor + source.y - (latched ? 115 : 119));
  ctx.save();
  // Rotate the cable jack with the near earcup, then mirror for player two.
  const jackX = x + direction * (-13 * Math.cos(angle) - 17 * Math.sin(angle));
  const jackY = stageY(y) - 13 * Math.sin(angle) + 17 * Math.cos(angle);
  const slack = latched ? 3 : Math.min(22, Math.abs(handX - x) * .11);
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo((handX + jackX) / 2, (handY + jackY) / 2 + slack, jackX, jackY);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#201623';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#ffb557';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.translate(x, stageY(y));
  ctx.scale(direction, 1);
  ctx.rotate(angle);
  rect('#231824', -15, 10, 4, 8);
  ctx.shadowColor = '#ffc778ac';
  ctx.shadowBlur = 7;
  ctx.strokeStyle = '#ffbd71';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 1, 14, Math.PI, 2 * Math.PI);
  ctx.stroke();
  ctx.shadowBlur = 0;
  rect('#231824', -17, -1, 8, 15);
  rect('#231824', 9, -1, 8, 15);
  rect('#ffe2b0', -16, 0, 2, 11);
  rect('#ffe2b0', 14, 0, 2, 11);
  line('#ffbe73', 2, [[13, 10], [10, 17], [2, 19]]);
  ctx.restore();
}

function drawReboot(p) {
  const direction = Math.sign(p.vx);
  ctx.save();
  ctx.translate(p.x, stageY(p.y));
  drawShotTrail(p, 55, '#75f5dfb5');
  ctx.scale(direction, 1);
  const size = 19 + 25 * Math.sin(Math.PI * p.age / p.lifetime);
  for (const [offset, weight, tint] of [[-9, 5, '#46a4ae86'], [0, 5, '#95ffe3'], [8, 2, '#dbfff1']]) {
    ctx.strokeStyle = tint;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.ellipse(offset, 0, size * .48, size, .12, -1.35, 1.35);
    ctx.stroke();
  }
  line('#bafff1', 2.5, [[8, -9], [16, 0], [8, 9]]);
  ctx.restore();
}

function drawMotorcade(car) {
  const direction = Math.sign(car.vx);
  drawShadow(car.x - direction * carWidth / 2, floor + 4, carWidth * .57, 16, .92);
  ctx.save();
  ctx.translate(car.x, floor + 6);
  const scale = carWidth / 350;
  ctx.scale(direction * scale, scale);
  ctx.drawImage(g63, -350, -175, 350, 175);
  // Spin the two near-side rims around their painted hubs.
  for (const [x, y] of [[297, 683], [1212, 692]]) {
    ctx.save();
    ctx.translate((x / 1774 - 1) * 350, (y - 887) / 1774 * 350);
    ctx.scale(.9, 1);
    ctx.rotate(car.age * Math.abs(car.vx) / (32 * scale));
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, 2 * Math.PI);
    ctx.clip();
    ctx.drawImage(g63, x * .6 - 66, y * .6 - 73, 132, 146, -24, -24, 48, 48);
    ctx.restore();
  }
  ctx.restore();
}

function drawAlert(p) {
  const direction = Math.sign(p.vx);
  ctx.save();
  ctx.translate(p.x, stageY(p.y));
  drawShotTrail(p, 32, '#a7c3ffb2');
  ctx.rotate(direction * .10 * Math.sin(p.age * 14 + p.variant));
  ctx.strokeStyle = '#dbe8ff';
  ctx.fillStyle = '#304d9b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-17, -10, 34, 20, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3f6ff';
  ctx.beginPath();
  ctx.arc(-8, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  line('#f3f6ff', 1.5, [[-1, -3], [10, -3]]);
  line('#bbcbf9', 1.5, [[-1, 3], [7, 3]]);
  ctx.restore();
}

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.sin(effectTime * 180) * shake, Math.cos(effectTime * 153) * shake * .3);
  scenery();
  if (state === 'menu' || state === 'select' || state === 'story') {
    ctx.restore();
    return;
  }
  drawBlood(true);
  const car = projectiles.find(p => p.kind === 'motorcade');
  for (const fighter of fighters) {
    if (fighter.reaction === 'runOver' && fighter.stun && car) drawFighter(fighter);
  }
  if (car) drawMotorcade(car);
  for (const fighter of fighters) {
    if (fighter.reaction !== 'runOver' || !fighter.stun || !car) drawFighter(fighter);
  }
  for (const p of projectiles) {
    if (p.age < 0) continue;
    if (p.kind === 'donuts') drawDonut(p);
    else if (p.kind === 'cans') drawCan(p);
    else if (p.kind === 'samoosas') drawSamoosa(p);
    else if (p.kind === 'headsets') drawHeadset(p.owner, Math.sign(p.vx), p.x, p.y, -.55 + p.age * 9);
    else if (p.kind === 'reboot') drawReboot(p);
    else if (p.kind === 'motorcade') continue;
    else if (p.kind === 'alerts') drawAlert(p);
    else drawLaptop(p);
  }
  if (headsetTether) {
    const { source, target, direction } = headsetTether;
    const y = floor + target.y - 102 * (target.heightScale ?? 1);
    drawHeadset(source, direction, target.x - direction * 8, y, .18, true);
  }
  for (const hit of slashes) {
    const progress = hit.life / hit.duration;
    ctx.save();
    ctx.translate(hit.x, stageY(hit.y));
    ctx.scale(hit.direction, 1);
    if (hit.blocked) {
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = progress;
      ctx.strokeStyle = '#74eaff';
      ctx.lineWidth = 3 * progress;
      ctx.beginPath();
      ctx.arc(16, 0, 21 + (1 - progress) * 20, Math.PI * .62, Math.PI * 1.38);
      ctx.stroke();
    } else if (available(bloodImpactArt)) {
      const index = Math.min(impactOrigins.length - 1, Math.floor((1 - progress) * impactOrigins.length));
      const [originX, originY] = impactOrigins[index];
      const size = hit.heavy ? 117 : 85;
      ctx.globalAlpha = Math.min(1, progress * 5);
      drawEffectFrame(ctx, bloodImpactArt, index, (.5 - originX) * size, (.5 - originY) * size, size);
    } else {
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = progress;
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
  drawBlood(false);
  ctx.restore();
}

const controlLabels = [
  [['A', 'D', 'Move'], ['W', 'Jump'], ['S', 'Block'], ['F', 'Jab'], ['G', 'Kick'], ['H', 'Special']],
  [['←', '→', 'Move'], ['↑', 'Jump'], ['↓', 'Block'], ['J', 'Jab'], ['K', 'Kick'], ['L', 'Special']],
];
const keyIcons = { '←': 'arrow_left', '→': 'arrow_right', '↑': 'arrow_up', '↓': 'arrow_down' };

function updateMatchReadiness() {
  const art = matchup.flatMap(i => Object.values(fighterSprites[i][costumeChoices[i]]).flatMap(Object.values));
  const signaturesReady = matchup.every(i => signatureSprites[i][costumeChoices[i]].complete);
  if (matchup.some(i => roster[i].move === 'motorcade')) art.push(...motorcadeArt);
  const ready = signaturesReady && art.every(available);
  const failed = art.some(asset => asset.src && asset.complete && !available(asset));
  elements.start.disabled = !ready;
  const startLabel = { watch: 'Watch match', story: 'Start chapter' }[mode] ?? 'Start match';
  elements.start.textContent = ready ? startLabel : failed ? 'Fighter art unavailable' : 'Loading fighters…';
  if (autoStart && state === 'select' && ready) {
    autoStart = false;
    beginMatch();
  }
}

for (const asset of motorcadeArt) {
  asset.addEventListener('load', updateMatchReadiness);
  asset.addEventListener('error', updateMatchReadiness);
}

function requestFighterArt() {
  for (const i of matchup) {
    const { move, specialSheet = move } = roster[i];
    const costume = costumeChoices[i];
    const signature = signatureSprites[i][costume];
    if (signatureFighterAnchors[i] && !signature.hasAttribute('src')) {
      signature.addEventListener('load', updateMatchReadiness, { once: true });
      signature.addEventListener('error', updateMatchReadiness, { once: true });
      signature.src = fighterArt(i, costume, 'signature');
    }
    for (const [sheet, images] of Object.entries(fighterSprites[i][costume])) {
      const filename = sheet === move ? specialSheet : sheet;
      for (const [variant, image] of Object.entries(images)) {
        if (image.hasAttribute('src')) continue;
        image.addEventListener('load', updateMatchReadiness, { once: true });
        image.addEventListener('error', updateMatchReadiness, { once: true });
        image.src = fighterArt(i, costume, filename, variant === 'damaged');
      }
    }
  }
  updateMatchReadiness();
}

function updatePlayers() {
  const local = mode === 'local';
  const watching = mode === 'watch';
  const story = mode === 'story';
  if (story) matchup[1] = chapterRivals[matchup[0]];
  for (const option of elements.modes.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', option.dataset.mode === mode);
  }
  elements.difficulty.closest('label').hidden = local;
  const roles = watching ? ['CPU 1', 'CPU 2'] : ['P1', local ? 'P2' : 'CPU'];
  elements['player-role'].textContent = roles[0];
  elements.opponent.textContent = roles[1];
  for (const [i, characterIndex] of matchup.entries()) {
    const { name, id = name.toLowerCase() } = roster[characterIndex];
    const card = hud[i];
    card.card.className = 'combatant ' + (i ? 'combatant-right ' : '') + id;
    card.name.textContent = name;
    card.portrait.src = fighterArt(characterIndex, costumeChoices[characterIndex], 'portrait');
    card.health.setAttribute('aria-label', name + ' health');
    card.meter.setAttribute('aria-label', name + ' special charge');
    card.wins.setAttribute('aria-label', name + ' round wins: ' + wins[i]);
    slotButtons[i].setAttribute('aria-pressed', i === selectingSlot);
    slotButtons[i].disabled = story && i === 1;
    slotButtons[i].querySelector('span').textContent = roles[i];
    slotButtons[i].querySelector('strong').textContent = name;
  }
  const selected = matchup[selectingSlot];
  elements['character-select'].setAttribute('aria-label', roles[selectingSlot] + ' fighter');
  elements.costume.closest('label').hidden = !roster[selected].costume;
  elements.costume.options[1].textContent = roster[selected].costume ?? 'Alternate';
  elements.costume.options[1].hidden = !roster[selected].costume;
  elements.costume.options[1].disabled = !roster[selected].costume;
  elements.costume.value = costumeChoices[selected];
  for (const [i, button] of fighterButtons.entries()) {
    button.setAttribute('aria-pressed', i === selected);
    button.querySelector('img').src = fighterArt(i, costumeChoices[i], 'portrait');
    button.dataset.costume = costumeChoices[i] ? 'alt' : 'original';
    const assignment = button.querySelector('.assignment');
    assignment.textContent = roles[matchup.indexOf(i)] || '';
    assignment.hidden = !assignment.textContent;
  }
  document.querySelector('#touch').hidden = local || watching;
  document.querySelector('#control-guide').hidden = watching;
  if (state === 'select') requestFighterArt();
  if (watching) return;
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
    return '<div class="control-row ' + (character.id ?? character.name.toLowerCase()) + '"><strong>' + character.name + '</strong>' + labels + '</div>';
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
elements.difficulty.addEventListener('change', () => {
  difficulty = elements.difficulty.value;
  play('ui');
});
elements.costume.addEventListener('change', () => {
  costumeChoices[matchup[selectingSlot]] = Number(elements.costume.value);
  play('ui');
  updatePlayers();
});
elements.start.addEventListener('click', () => {
  autoStart = false;
  if (mode === 'story') showStoryScene('opening');
  else {
    play('ui');
    beginMatch();
  }
});
elements['story-video'].addEventListener('ended', () => {
  if (storyScene === 'opening') elements['story-action'].textContent = 'Start fight';
});
elements['story-back'].addEventListener('click', showFighterSelect);
elements['story-action'].addEventListener('click', () => {
  const ending = storyScene === 'ending';
  closeStoryScene();
  if (ending) {
    state = 'matchEnd';
    showPanel('Chapter complete', 'The release is live', 'A new message just came in from upstairs.', 'Replay chapter', true);
  } else {
    beginMatch();
  }
});
elements['panel-action'].addEventListener('click', () => {
  play('ui');
  if (paused) togglePause();
  else if (mode === 'story' && wins[0] === 2) showStoryScene('opening');
  else beginMatch();
});
elements.pause.addEventListener('click', togglePause);
elements.sound.addEventListener('click', () => {
  sound = !sound;
  elements['story-video'].muted = !sound;
  if (!sound) Object.values(audio).forEach(clip => clip.pause());
  else play('ui');
  elements.sound.textContent = sound ? 'Sound on' : 'Sound off';
  elements.sound.setAttribute('aria-pressed', sound);
});
for (const button of elements.modes.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    autoStart = false;
    const next = button.dataset.mode;
    if (next === 'story' && mode !== 'story') {
      freeOpponent = matchup[1];
      selectingSlot = 0;
    } else if (mode === 'story' && next !== 'story' && freeOpponent !== matchup[0]) {
      matchup[1] = freeOpponent;
    }
    mode = next;
    updatePlayers();
    play('ui');
    updateHud();
  });
}

function chooseFighter(index) {
  const otherSlot = 1 - selectingSlot;
  if (mode !== 'story' && matchup[otherSlot] === index) matchup[otherSlot] = matchup[selectingSlot];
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
    else if (state === 'story') showFighterSelect();
    else togglePause();
    return;
  }
  if (state === 'select' && !(event.target instanceof HTMLSelectElement) &&
      (event.code === 'ArrowLeft' || event.code === 'ArrowRight')) {
    event.preventDefault();
    const step = event.code === 'ArrowLeft' ? -1 : 1;
    const index = (matchup[selectingSlot] + step + roster.length) % roster.length;
    chooseFighter(index);
    fighterButtons[index].focus({ preventScroll: true });
    return;
  }
  if (mode === 'watch' || !gameKeys.has(event.code) || paused || !['intro', 'live'].includes(state)) return;
  event.preventDefault();
  if (!keys.has(event.code)) pressed.add(event.code);
  keys.add(event.code);
});

window.addEventListener('keyup', event => keys.delete(event.code));
for (const button of document.querySelectorAll('#touch button')) {
  const code = button.dataset.key;
  button.addEventListener('pointerdown', event => {
    if ((mode !== 'cpu' && mode !== 'story') || paused || !['intro', 'live'].includes(state)) return;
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
  if (!paused && mode !== 'watch') togglePause();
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
if (autoStart) {
  for (const character of matchup) costumeChoices[character] = 1;
  showFighterSelect();
} else if (mode === 'story') {
  showFighterSelect();
} else {
  updatePlayers();
}
updateHud();
requestAnimationFrame(frame);
