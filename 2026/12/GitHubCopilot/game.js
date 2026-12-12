"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 960;
const H = 540;

const ui = {
  start: document.getElementById("startScreen"),
  pause: document.getElementById("pauseScreen"),
  over: document.getElementById("gameOverScreen"),
  hud: document.getElementById("hud"),
  score: document.getElementById("score"),
  fill: document.getElementById("stabilityFill"),
  echoCount: document.getElementById("echoCount"),
  phase: document.getElementById("phaseReadout"),
  echoReadout: document.getElementById("echoReadout"),
  finalScore: document.getElementById("finalScore"),
  bestScore: document.getElementById("bestScore"),
  finalEchoes: document.getElementById("finalEchoes")
};

const copy = {
  zh: {
    title: "UNHELD", eyebrow: "HANDLESS CURRENT",
    lede: "借回声代替双手。<br />在不稳定的引力场里，维持最后一束光。",
    start: "进入回响", pausedEyebrow: "SIGNAL HELD", pauseTitle: "暂停", resume: "继续回响",
    overEyebrow: "LIGHT DISPERSED", overTitle: "回响消失", score: "共振", best: "最佳", echo: "回响",
    retry: "再次聆听", resonance: "共振", stability: "稳定", phase: "旋转相位",
    echo: "释放回响", footer: "收集光点 · 畏惧暗线", ready: "已蓄满", empty: "充能中",
    notice: "已切换为中文", phaseDir: ["北", "东北", "东", "东南", "南", "西南", "西", "西北"]
  },
  en: {
    title: "UNHELD", eyebrow: "HANDLESS CURRENT",
    lede: "Borrow echoes in place of hands.<br />Keep the final light alive inside a shifting field.",
    start: "ENTER THE ECHO", pausedEyebrow: "SIGNAL HELD", pauseTitle: "PAUSED", resume: "RESUME",
    overEyebrow: "LIGHT DISPERSED", overTitle: "SIGNAL LOST", score: "RESONANCE", best: "BEST", echo: "ECHOS",
    retry: "LISTEN AGAIN", resonance: "RESONANCE", stability: "STABILITY", phase: "ROTATE PHASE",
    echo: "RELEASE ECHO", footer: "GATHER LIGHT · FEAR THE DARK", ready: "CHARGED", empty: "CHARGING",
    notice: "Switched to English", phaseDir: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
  }
};

let lang = localStorage.getItem("unheld-lang") || "zh";
let state = "menu";
let lastTime = 0;
let elapsed = 0;
let score = 0;
let stability = 100;
let echoCharge = 0;
let phaseIndex = 0;
let soundEnabled = true;
let audioContext = null;
let screenShake = 0;
let best = Number(localStorage.getItem("unheld-best") || 0);

const player = { x: W * .5, y: H * .55, vx: 0, vy: 0, r: 8, trail: [] };
let motes = [];
let hazards = [];
let ripples = [];
let particles = [];
let stars = [];

function random(min, max) { return min + Math.random() * (max - min); }

function initStars() {
  stars = Array.from({length: 90}, () => ({
    x: random(0, W), y: random(0, H),
    r: random(.3, 1.3), a: random(.08, .38), p: random(0, 6.28)
  }));
}

function resetGame() {
  player.x = W * .5;
  player.y = H * .56;
  player.vx = 0;
  player.vy = 0;
  player.trail = [];
  motes = [];
  hazards = [];
  ripples = [];
  particles = [];
  elapsed = 0;
  score = 0;
  stability = 100;
  echoCharge = 0;
  phaseIndex = 0;
  screenShake = 0;

  for (let i = 0; i < 4; i++) spawnMote();
  for (let i = 0; i < 3; i++) spawnHazard();
  ui.score.textContent = "0";
  ui.fill.style.width = "100%";
  ui.echoCount.textContent = "0 / 3";
  ui.echoReadout.textContent = copy[lang].empty;
  ui.phase.textContent = copy[lang].phaseDir[0];
  ui.hud.classList.add("visible");
  setScreen(null);
  state = "playing";
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

function setScreen(screen) {
  [ui.start, ui.pause, ui.over].forEach((el) => el.classList.remove("active"));
  if (screen) screen.classList.add("active");
}

function spawnMote() {
  let x, y, attempts = 0;
  do {
    x = random(55, W - 55);
    y = random(75, H - 45);
    attempts++;
  } while (attempts < 30 && Math.hypot(x - player.x, y - player.y) < 150);
  motes.push({ x, y, r: 7, pulse: random(0, 6.28), life: 1 });
}

function spawnHazard() {
  const side = Math.floor(random(0, 4));
  let x, y;
  if (side === 0) { x = random(20, W - 20); y = -25; }
  if (side === 1) { x = W + 25; y = random(20, H - 20); }
  if (side === 2) { x = random(20, W - 20); y = H + 25; }
  if (side === 3) { x = -25; y = random(20, H - 20); }
  const angle = Math.atan2(player.y - y, player.x - x) + random(-.18, .18);
  const speed = random(34, 52) + elapsed * .35;
  hazards.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: random(8, 13), spin: random(0, 6.28) });
}

function releaseEcho() {
  if (state !== "playing" || echoCharge < 3) return;
  echoCharge = 0;
  ripples.push({ x: player.x, y: player.y, r: 12, life: 1 });
  for (const mote of motes) {
    const d = Math.hypot(mote.x - player.x, mote.y - player.y);
    if (d < 210) {
      const angle = Math.atan2(mote.y - player.y, mote.x - player.x);
      player.vx += Math.cos(angle) * 60;
      player.vy += Math.sin(angle) * 60;
    }
  }
  for (const hazard of hazards) {
    const d = Math.hypot(hazard.x - player.x, hazard.y - player.y);
    if (d < 175) {
      const angle = Math.atan2(hazard.y - player.y, hazard.x - player.x);
      hazard.vx += Math.cos(angle) * 130;
      hazard.vy += Math.sin(angle) * 130;
    }
  }
  beep(260, .12, "sine", .08);
}

function rotatePhase(dir) {
  if (state !== "playing") return;
  phaseIndex = (phaseIndex + dir + 8) % 8;
  beep(420 + phaseIndex * 24, .04, "triangle", .025);
}

function damage(amount) {
  stability = Math.max(0, stability - amount);
  screenShake = 8;
  beep(72, .16, "sawtooth", .06);
  if (stability <= 0) endGame();
}

function endGame() {
  state = "over";
  best = Math.max(best, score);
  localStorage.setItem("unheld-best", String(best));
  ui.finalScore.textContent = String(score);
  ui.bestScore.textContent = String(best);
  ui.finalEchoes.textContent = String(echoCharge);
  setScreen(ui.over);
  ui.hud.classList.remove("visible");
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    setScreen(ui.pause);
  } else if (state === "paused") {
    state = "playing";
    setScreen(null);
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }
}

function beep(frequency, duration, type, volume) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + duration);
  } catch (_) {}
}

function update(dt) {
  elapsed += dt;
  const angle = phaseIndex * Math.PI / 4;
  const field = 74 + Math.sin(elapsed * .7) * 18;
  player.vx += Math.cos(angle) * field * dt;
  player.vy += Math.sin(angle) * field * dt;
  player.vx *= Math.pow(.985, dt * 60);
  player.vy *= Math.pow(.985, dt * 60);
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  const margin = 18;
  if (player.x < margin) { player.x = margin; player.vx = Math.abs(player.vx) * .72; }
  if (player.x > W - margin) { player.x = W - margin; player.vx = -Math.abs(player.vx) * .72; }
  if (player.y < 48) { player.y = 48; player.vy = Math.abs(player.vy) * .72; }
  if (player.y > H - margin) { player.y = H - margin; player.vy = -Math.abs(player.vy) * .72; }

  player.trail.unshift({ x: player.x, y: player.y, life: 1 });
  if (player.trail.length > 48) player.trail.pop();
  player.trail.forEach((p) => p.life -= dt * 1.8);

  for (let i = motes.length - 1; i >= 0; i--) {
    const mote = motes[i];
    mote.pulse += dt * 3;
    if (Math.hypot(mote.x - player.x, mote.y - player.y) < mote.r + player.r + 4) {
      score += 10 + Math.min(40, echoCharge * 4);
      echoCharge = Math.min(3, echoCharge + 1);
      stability = Math.min(100, stability + 9);
      ui.score.textContent = String(score);
      ui.echoCount.textContent = `${echoCharge} / 3`;
      for (let n = 0; n < 12; n++) {
        const a = random(0, 6.28);
        particles.push({ x: mote.x, y: mote.y, vx: Math.cos(a) * random(20, 70), vy: Math.sin(a) * random(20, 70), life: 1, color: "#61dfd0" });
      }
      beep(640 + echoCharge * 80, .07, "sine", .035);
      motes.splice(i, 1);
      spawnMote();
    }
  }

  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.spin += dt * 1.8;
    if (h.x < -80 || h.x > W + 80 || h.y < -80 || h.y > H + 80) {
      hazards.splice(i, 1);
      continue;
    }
    if (Math.hypot(h.x - player.x, h.y - player.y) < h.r + player.r - 2) {
      hazards.splice(i, 1);
      damage(24);
    }
  }

  if (hazards.length < Math.min(8, 3 + Math.floor(elapsed / 18))) {
    if (Math.random() < dt * (0.42 + elapsed * .006)) spawnHazard();
  }

  ripples.forEach((r) => { r.r += dt * 230; r.life -= dt * 1.5; });
  ripples = ripples.filter((r) => r.life > 0);
  particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.4; p.vx *= .98; p.vy *= .98; });
  particles = particles.filter((p) => p.life > 0);

  stability = Math.max(0, stability - dt * (1.25 + elapsed * .008));
  ui.fill.style.width = `${stability}%`;
  ui.fill.style.background = stability < 30 ? "#ff7169" : "#61dfd0";
  ui.phase.textContent = copy[lang].phaseDir[phaseIndex];
  ui.echoReadout.textContent = echoCharge >= 3 ? copy[lang].ready : copy[lang].empty;
  ui.echoReadout.style.color = echoCharge >= 3 ? "#61dfd0" : "";
  if (stability <= 0) endGame();

  screenShake *= .86;
}

function draw() {
  ctx.save();
  if (screenShake > .2) ctx.translate(random(-screenShake, screenShake), random(-screenShake, screenShake));

  ctx.fillStyle = "#0d1019";
  ctx.fillRect(-12, -12, W + 24, H + 24);

  for (const s of stars) {
    const alpha = s.a * (.7 + Math.sin(elapsed * .8 + s.p) * .3);
    ctx.fillStyle = `rgba(196,205,222,${alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.28);
    ctx.fill();
  }

  ctx.strokeStyle = "rgba(158,140,255,.035)";
  ctx.lineWidth = 1;
  for (let r = 100; r < 600; r += 100) {
    ctx.beginPath();
    ctx.arc(W * .5, H * .56, r + Math.sin(elapsed * .25) * 7, 0, 6.28);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(W * .5, H * .56);
  ctx.rotate(elapsed * .035);
  ctx.setLineDash([2, 12]);
  ctx.strokeStyle = "rgba(97,223,208,.10)";
  ctx.beginPath();
  ctx.arc(0, 0, 180, 0, 6.28);
  ctx.stroke();
  ctx.restore();

  for (const p of player.trail) {
    ctx.fillStyle = `rgba(97,223,208,${Math.max(0, p.life) * .13})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5 + p.life * 3, 0, 6.28);
    ctx.fill();
  }

  for (const mote of motes) {
    const pulse = 1 + Math.sin(mote.pulse) * .12;
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#61dfd0";
    ctx.fillStyle = "rgba(97,223,208,.86)";
    ctx.beginPath();
    ctx.arc(mote.x, mote.y, mote.r * pulse, 0, 6.28);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(97,223,208,.16)";
    ctx.beginPath();
    ctx.arc(mote.x, mote.y, 15 + Math.sin(mote.pulse) * 3, 0, 6.28);
    ctx.stroke();
  }

  for (const h of hazards) {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.spin);
    ctx.strokeStyle = "rgba(255,113,105,.72)";
    ctx.fillStyle = "rgba(255,113,105,.10)";
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#ff7169";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const r = i % 2 ? h.r * .55 : h.r;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  for (const r of ripples) {
    ctx.strokeStyle = `rgba(158,140,255,${r.life * .7})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, 6.28);
    ctx.stroke();
  }

  for (const p of particles) {
    ctx.fillStyle = `rgba(97,223,208,${p.life})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, 6.28);
    ctx.fill();
  }

  const angle = phaseIndex * Math.PI / 4;
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(angle);
  ctx.strokeStyle = "rgba(233,237,243,.36)";
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(25, 0);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 22;
  ctx.shadowColor = "#61dfd0";
  ctx.fillStyle = "#e9edf3";
  ctx.beginPath();
  ctx.arc(0, 0, player.r, 0, 6.28);
  ctx.fill();
  ctx.fillStyle = "#61dfd0";
  ctx.beginPath();
  ctx.arc(-2, 0, 3.2, 0, 6.28);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function loop(time) {
  if (state !== "playing") {
    draw();
    return;
  }
  const dt = Math.min(.033, (time - lastTime) / 1000 || 0);
  lastTime = time;
  update(dt);
  draw();
  if (state === "playing") requestAnimationFrame(loop);
  else draw();
}

function applyLanguage(nextLang) {
  lang = nextLang;
  localStorage.setItem("unheld-lang", lang);
  const c = copy[lang];
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.getElementById("title").textContent = c.title;
  document.getElementById("eyebrow").textContent = c.eyebrow;
  document.getElementById("gameTitle").textContent = c.title;
  document.getElementById("lede").innerHTML = c.lede;
  document.getElementById("startLabel").textContent = c.start;
  document.getElementById("pausedEyebrow").textContent = c.pausedEyebrow;
  document.getElementById("pauseTitle").textContent = c.pauseTitle;
  document.getElementById("resumeLabel").textContent = c.resume;
  document.getElementById("overEyebrow").textContent = c.overEyebrow;
  document.getElementById("overTitle").textContent = c.overTitle;
  document.getElementById("scoreLabel").textContent = c.score;
  document.getElementById("bestLabel").textContent = c.best;
  document.getElementById("echoLabel").textContent = c.echo;
  document.getElementById("retryLabel").textContent = c.retry;
  document.getElementById("resonanceLabel").textContent = c.resonance;
  document.getElementById("stabilityLabel").textContent = c.stability;
  document.getElementById("guidePhase").textContent = c.phase;
  document.getElementById("guideEcho").textContent = c.echo;
  document.getElementById("footerCenter").textContent = c.footer;
  document.getElementById("langButton").textContent = lang === "zh" ? "EN" : "中";
  ui.phase.textContent = c.phaseDir[phaseIndex];
  ui.echoReadout.textContent = echoCharge >= 3 ? c.ready : c.empty;
}

document.getElementById("startButton").addEventListener("click", resetGame);
document.getElementById("retryButton").addEventListener("click", resetGame);
document.getElementById("resumeButton").addEventListener("click", togglePause);
document.getElementById("pauseButton").addEventListener("click", togglePause);
document.getElementById("langButton").addEventListener("click", () => {
  applyLanguage(lang === "zh" ? "en" : "zh");
  const notice = document.getElementById("languageNotice");
  notice.textContent = copy[lang].notice;
  notice.classList.add("show");
  setTimeout(() => notice.classList.remove("show"), 1200);
});
document.getElementById("soundButton").addEventListener("click", (event) => {
  soundEnabled = !soundEnabled;
  event.currentTarget.textContent = soundEnabled ? "♪" : "×";
  event.currentTarget.setAttribute("aria-label", soundEnabled ? "Mute sound" : "Enable sound");
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "a", "d", "q", "e"].includes(key)) event.preventDefault();
  if ((key === "enter") && (state === "menu" || state === "over")) resetGame();
  if (key === "p" || key === "escape") togglePause();
  if (key === "a" || key === "q" || key === "arrowleft") rotatePhase(-1);
  if (key === "d" || key === "e" || key === "arrowright") rotatePhase(1);
  if (key === " " || key === "enter") releaseEcho();
});

let touchStart = null;
canvas.addEventListener("pointerdown", (event) => {
  if (state !== "playing") return;
  touchStart = { x: event.clientX, y: event.clientY };
});
canvas.addEventListener("pointerup", (event) => {
  if (state !== "playing" || !touchStart) return;
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  if (Math.hypot(dx, dy) < 24) releaseEcho();
  else rotatePhase(dx > 0 ? 1 : -1);
  touchStart = null;
});

initStars();
applyLanguage(lang);
ui.bestScore.textContent = String(best);
draw();
