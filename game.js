'use strict';
/*
 * Star Catcher Cat, a tiny browser game built from ONE prompt:
 * "A cat on a rooftop at night catches falling stars while dodging rain
 *  clouds. Arrow keys to move, 60-second rounds, star = +10 points,
 *  cloud = lose a life, 3 lives."
 */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 960;
const H = 540;
const GROUND_Y = 470;
const ROUND_SECONDS = 60;

const state = {
  mode: 'start', // 'start' | 'playing' | 'over'
  score: 0,
  lives: 3,
  timeLeft: ROUND_SECONDS,
  elapsed: 0,
  catX: W / 2,
  catDir: 1,
  stars: [],
  clouds: [],
  particles: [],
  starTimer: 0,
  cloudTimer: 0,
  flash: 0,
  invuln: 0,
  best: 0,
  keys: {},
};

// Exposed for the automated playtest only.
window.__game = state;

const rand = (min, max) => min + Math.random() * (max - min);

function resetGame() {
  state.mode = 'playing';
  state.score = 0;
  state.lives = 3;
  state.timeLeft = ROUND_SECONDS;
  state.elapsed = 0;
  state.catX = W / 2;
  state.stars = [];
  state.clouds = [];
  state.particles = [];
  state.starTimer = 0.4;
  state.cloudTimer = 1.2;
  state.flash = 0;
  state.invuln = 0;
}

function spawnStar() {
  state.stars.push({
    x: rand(30, W - 30),
    y: -20,
    vy: rand(110, 170) + state.elapsed * 1.6,
    r: rand(14, 20),
    rot: rand(0, Math.PI * 2),
    vr: rand(-1.5, 1.5),
  });
}

function spawnCloud() {
  state.clouds.push({
    x: rand(50, W - 50),
    y: -30,
    vy: rand(90, 140) + state.elapsed * 1.2,
    w: rand(64, 96),
  });
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(40, 180);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 40,
      life: rand(0.35, 0.7),
      max: 0.7,
      color,
      r: rand(2, 5),
    });
  }
}

function update(dt) {
  if (state.mode !== 'playing') return;

  state.elapsed += dt;
  state.timeLeft = Math.max(0, ROUND_SECONDS - state.elapsed);
  if (state.flash > 0) state.flash -= dt;
  if (state.invuln > 0) state.invuln -= dt;

  // Cat movement.
  const speed = 430;
  let move = 0;
  if (state.keys.ArrowLeft || state.keys.KeyA) move -= 1;
  if (state.keys.ArrowRight || state.keys.KeyD) move += 1;
  if (move !== 0) state.catDir = move;
  state.catX = Math.max(46, Math.min(W - 46, state.catX + move * speed * dt));

  // Spawning, ramps up as the round goes on.
  state.starTimer -= dt;
  state.cloudTimer -= dt;
  if (state.starTimer <= 0) {
    spawnStar();
    state.starTimer = Math.max(0.35, rand(0.55, 0.95) - state.elapsed * 0.004);
  }
  if (state.cloudTimer <= 0) {
    spawnCloud();
    state.cloudTimer = Math.max(0.8, rand(1.1, 1.8) - state.elapsed * 0.006);
  }

  // Stars.
  const catTop = GROUND_Y - 52;
  for (let i = state.stars.length - 1; i >= 0; i--) {
    const s = state.stars[i];
    s.y += s.vy * dt;
    s.rot += s.vr * dt;
    const caught = Math.abs(s.x - state.catX) < 52 && s.y > catTop - 6 && s.y < GROUND_Y + 10;
    if (caught) {
      state.score += 10;
      burst(s.x, Math.min(s.y, GROUND_Y - 20), '#ffd75e', 14);
      state.stars.splice(i, 1);
    } else if (s.y > H + 24) {
      state.stars.splice(i, 1);
    }
  }

  // Clouds.
  for (let i = state.clouds.length - 1; i >= 0; i--) {
    const c = state.clouds[i];
    c.y += c.vy * dt;
    const hit = state.invuln <= 0 &&
      Math.abs(c.x - state.catX) < 46 + c.w * 0.32 &&
      c.y > catTop - 10 && c.y < GROUND_Y + 16;
    if (hit) {
      state.lives -= 1;
      state.invuln = 1.6;
      state.flash = 0.45;
      burst(state.catX, GROUND_Y - 40, '#ff5d5d', 18);
      state.clouds.splice(i, 1);
      if (state.lives <= 0) endGame();
    } else if (c.y > H + 40) {
      state.clouds.splice(i, 1);
    }
  }

  // Particles.
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  if (state.timeLeft <= 0) endGame();
}

function endGame() {
  state.mode = 'over';
  state.best = Math.max(state.best, state.score);
}

function drawSky() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d1026');
  g.addColorStop(0.6, '#1b1f4b');
  g.addColorStop(1, '#2c2350');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Moon.
  ctx.fillStyle = '#f7f3d8';
  ctx.beginPath();
  ctx.arc(830, 78, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2b8';
  ctx.beginPath();
  ctx.arc(818, 68, 9, 0, Math.PI * 2);
  ctx.arc(844, 88, 6, 0, Math.PI * 2);
  ctx.fill();

  // Rooftop.
  ctx.fillStyle = '#3a2f2f';
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = '#4a3d3d';
  ctx.fillRect(0, GROUND_Y, W, 8);
  ctx.fillStyle = '#5d4c4c';
  for (let x = 0; x < W; x += 60) ctx.fillRect(x, GROUND_Y + 8, 3, H - GROUND_Y - 8);
}

function drawStarShape(x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawCloud(c) {
  ctx.fillStyle = '#8d93b8';
  ctx.beginPath();
  ctx.arc(c.x - c.w * 0.28, c.y, c.w * 0.22, 0, Math.PI * 2);
  ctx.arc(c.x, c.y - c.w * 0.14, c.w * 0.3, 0, Math.PI * 2);
  ctx.arc(c.x + c.w * 0.28, c.y, c.w * 0.22, 0, Math.PI * 2);
  ctx.arc(c.x, c.y + c.w * 0.08, c.w * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f76a0';
  ctx.beginPath();
  ctx.arc(c.x - c.w * 0.18, c.y + c.w * 0.2, 4, 0, Math.PI * 2);
  ctx.arc(c.x + c.w * 0.12, c.y + c.w * 0.24, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawCat() {
  const x = state.catX;
  const y = GROUND_Y;
  const blink = state.invuln > 0 && Math.floor(state.invuln * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(x, y);
  ctx.scale(state.catDir, 1);

  // Tail.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -16);
  ctx.quadraticCurveTo(-58, -34, -48, -58);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.ellipse(0, -24, 36, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.beginPath();
  ctx.arc(24, -52, 22, 0, Math.PI * 2);
  ctx.fill();

  // Ears.
  ctx.beginPath();
  ctx.moveTo(8, -66);
  ctx.lineTo(12, -84);
  ctx.lineTo(24, -68);
  ctx.closePath();
  ctx.moveTo(28, -70);
  ctx.lineTo(38, -86);
  ctx.lineTo(44, -66);
  ctx.closePath();
  ctx.fill();

  // Inner ears.
  ctx.fillStyle = '#f7b267';
  ctx.beginPath();
  ctx.moveTo(12, -68);
  ctx.lineTo(14, -78);
  ctx.lineTo(21, -69);
  ctx.closePath();
  ctx.moveTo(31, -70);
  ctx.lineTo(37, -79);
  ctx.lineTo(41, -68);
  ctx.closePath();
  ctx.fill();

  // Eye.
  ctx.fillStyle = '#14121f';
  ctx.beginPath();
  ctx.arc(32, -54, 3.4, 0, Math.PI * 2);
  ctx.fill();

  // Whiskers.
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(40, -48);
  ctx.lineTo(58, -52);
  ctx.moveTo(40, -44);
  ctx.lineTo(57, -42);
  ctx.stroke();

  ctx.restore();
}

function drawHud() {
  ctx.fillStyle = 'rgba(10, 12, 32, 0.55)';
  ctx.fillRect(0, 0, W, 46);

  ctx.fillStyle = '#f2f0ff';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SCORE  ' + state.score, 18, 24);

  ctx.textAlign = 'center';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < state.lives ? '♥ ' : '♡ ';
  ctx.fillStyle = '#ff6b81';
  ctx.fillText(hearts.trim(), W / 2, 24);

  ctx.textAlign = 'right';
  ctx.fillStyle = state.timeLeft <= 10 ? '#ff8a5c' : '#f2f0ff';
  ctx.fillText('TIME  ' + Math.ceil(state.timeLeft) + 's', W - 18, 24);

  // Time bar.
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, 46, W, 5);
  ctx.fillStyle = '#ffd75e';
  ctx.fillRect(0, 46, W * (state.timeLeft / ROUND_SECONDS), 5);
}

function drawCenterPanel(title, lines, accent) {
  ctx.fillStyle = 'rgba(10, 12, 32, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, 168);
  ctx.fillStyle = '#f2f0ff';
  ctx.font = '20px "Segoe UI", system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 232 + i * 34);
  });
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  drawSky();

  if (state.mode === 'start') {
    drawCat();
    drawCenterPanel('STAR CATCHER CAT', [
      'A cat on a rooftop at night catches falling stars',
      'and dodges the rain clouds.',
      '',
      'Star = +10 points    Cloud = lose a life    3 lives    60 seconds',
      '',
      'Press SPACE to start',
    ], '#ffd75e');
  } else {
    for (const s of state.stars) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.fillStyle = '#ffd75e';
      ctx.shadowColor = '#ffd75e';
      ctx.shadowBlur = 14;
      drawStarShape(0, 0, s.r, s.rot);
      ctx.fill();
      ctx.restore();
    }
    for (const c of state.clouds) drawCloud(c);
    drawCat();
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawHud();

    if (state.flash > 0) {
      ctx.fillStyle = 'rgba(255, 60, 60,' + Math.min(0.3, state.flash) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    if (state.mode === 'over') {
      drawCenterPanel('GAME OVER', [
        'Final score: ' + state.score,
        state.score >= state.best && state.score > 0
          ? 'New best score!'
          : 'Best score: ' + state.best,
        '',
        'Press R to play again',
      ], '#ff6b81');
    }
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  state.keys[e.code] = true;
  if (e.code === 'Space' && state.mode === 'start') resetGame();
  if (e.code === 'KeyR' && state.mode === 'over') resetGame();
});
window.addEventListener('keyup', (e) => {
  state.keys[e.code] = false;
});

requestAnimationFrame(loop);
