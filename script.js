(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height, TILE = 40;
  const $ = (id) => document.getElementById(id);
  const levels = [
    { name: "Green Meadows", short: "MEADOWS", waves: 5, theme: "meadow", monsters: ["wolf", "treantling"], boss: "groveGuardian", path: [[-25,360],[140,360],[140,160],[350,160],[350,440],[560,440],[560,225],[790,225],[790,360],[930,360]] },
    { name: "Volcanic Passage", short: "VOLCANIC PASS", waves: 6, theme: "volcano", monsters: ["imp", "lavaBrute"], boss: "infernoLord", path: [[-25,220],[170,220],[170,430],[365,430],[365,155],[565,155],[565,345],[770,345],[770,220],[930,220]] },
    { name: "Frozen Fortress", short: "FROZEN FORTRESS", waves: 7, theme: "frozen", monsters: ["yeti", "iceWraith"], boss: "frostBehemoth", path: [[-25,430],[160,430],[160,230],[330,230],[330,485],[520,485],[520,155],[735,155],[735,365],[930,365]] },
    { name: "Haunted Woods", short: "HAUNTED WOODS", waves: 7, theme: "haunted", monsters: ["skeleton", "banshee"], boss: "lichKing", path: [[-25,300],[155,300],[155,135],[360,135],[360,465],[545,465],[545,250],[755,250],[755,390],[930,390]] },
    { name: "Sunken Dunes", short: "SUNKEN DUNES", waves: 8, theme: "desert", monsters: ["scarab", "sandRaider"], boss: "duneWyrm", path: [[-25,180],[190,180],[190,390],[390,390],[390,220],[590,220],[590,465],[775,465],[775,310],[930,310]] },
    { name: "Sky Citadel", short: "SKY CITADEL", waves: 8, theme: "sky", monsters: ["harpy", "stormGolem"], boss: "stormDragon", path: [[-25,430],[175,430],[175,240],[350,240],[350,130],[550,130],[550,390],[760,390],[760,220],[930,220]] }
  ];
  const towerDefs = {
    archer: { name: "Archer Tower", price: 50, damage: 13, range: 128, speed: .62, color: "#8bc777", icon: "♜", projectile: "arrow", air: false },
    cannon: { name: "Cannon Tower", price: 85, damage: 39, range: 112, speed: 1.55, color: "#d8a65d", icon: "◉", projectile: "cannon", air: false, splash: 48 },
    mage: { name: "Mage Tower", price: 110, damage: 23, range: 165, speed: .92, color: "#c197e9", icon: "✦", projectile: "magic", air: true },
    ice: { name: "Frost Tower", price: 130, damage: 9, range: 135, speed: .72, color: "#83d1e0", icon: "❄", projectile: "ice", air: true, slow: .52 },
    ballista: { name: "Ballista", price: 150, damage: 54, range: 188, speed: 1.65, color: "#e5a56e", icon: "➶", projectile: "bolt", projectileSpeed: 520, air: true },
    druid: { name: "Druid Grove", price: 125, damage: 12, range: 142, speed: .78, color: "#8fd17b", icon: "♧", projectile: "nature", air: false, slow: .58 }
  };
  const enemyDefs = {
    goblin: { hp: 48, speed: 39, reward: 9, score: 18, color: "#79c15c", size: 15 },
    runner: { hp: 31, speed: 69, reward: 8, score: 20, color: "#e5bd51", size: 12 },
    orc: { hp: 140, speed: 24, reward: 17, score: 34, color: "#bc7053", size: 20 },
    flyer: { hp: 65, speed: 49, reward: 14, score: 30, color: "#bc8cdb", size: 15, flying: true },
    wolf: { hp: 39, speed: 61, reward: 10, score: 22, color: "#a7bd82", size: 14, feature: "ears" },
    treantling: { hp: 105, speed: 27, reward: 15, score: 31, color: "#8b9b52", size: 19, feature: "branches" },
    imp: { hp: 46, speed: 57, reward: 11, score: 24, color: "#e27748", size: 14, feature: "horns" },
    lavaBrute: { hp: 185, speed: 21, reward: 20, score: 41, color: "#a54b37", size: 22, feature: "lava" },
    yeti: { hp: 190, speed: 20, reward: 20, score: 42, color: "#d9e8db", size: 23, feature: "horns" },
    iceWraith: { hp: 64, speed: 46, reward: 15, score: 32, color: "#85d1dd", size: 15, flying: true, feature: "wings" },
    skeleton: { hp: 67, speed: 35, reward: 13, score: 28, color: "#d4cda9", size: 16, feature: "bones" },
    banshee: { hp: 72, speed: 44, reward: 17, score: 35, color: "#b18dc9", size: 17, flying: true, feature: "veil" },
    scarab: { hp: 98, speed: 34, reward: 14, score: 29, color: "#dbad4e", size: 16, feature: "shell" },
    sandRaider: { hp: 126, speed: 31, reward: 18, score: 37, color: "#d3814c", size: 19, feature: "wrap" },
    harpy: { hp: 69, speed: 55, reward: 17, score: 35, color: "#e1bd87", size: 16, flying: true, feature: "wings" },
    stormGolem: { hp: 220, speed: 19, reward: 23, score: 46, color: "#6d9fac", size: 23, feature: "lightning" },
    groveGuardian: { hp: 700, speed: 15, reward: 120, score: 280, color: "#668849", accent: "#d4a554", size: 31, boss: true, bossStyle: "antlers" },
    infernoLord: { hp: 820, speed: 18, reward: 145, score: 330, color: "#b54b34", accent: "#ffbe4f", size: 30, boss: true, bossStyle: "flame" },
    frostBehemoth: { hp: 940, speed: 14, reward: 160, score: 370, color: "#9bc8d0", accent: "#f4ffff", size: 33, boss: true, bossStyle: "ice" },
    lichKing: { hp: 850, speed: 19, reward: 155, score: 360, color: "#554365", accent: "#d879dc", size: 29, boss: true, bossStyle: "crown", flying: true },
    duneWyrm: { hp: 1080, speed: 20, reward: 175, score: 400, color: "#c27b3e", accent: "#f2d477", size: 34, boss: true, bossStyle: "wyrm" },
    stormDragon: { hp: 1220, speed: 22, reward: 200, score: 450, color: "#527c9c", accent: "#b5f3ed", size: 32, boss: true, bossStyle: "wings", flying: true }
  };
  const state = {
    mode: "menu", level: 0, gold: 120, lives: 20, score: 0, earned: 0, kills: 0,
    wave: 0, waveTotal: 0, waveActive: false, spawnQueue: [], spawnTimer: 0, enemies: [], towers: [],
    countdown: 30, waveElapsed: 0, timerText: "",
    projectiles: [], particles: [], selectedBuild: null, selectedTower: null,
    time: 0, lastFrame: 0, unlocked: 0, best: 0, quality: "high", soundOn: true,
    sfxVolume: .65, musicVolume: .35, audio: null, musicTimer: null, musicStep: 0
  };
  let tutorialStep = 0;
  const tutorialPages = [...document.querySelectorAll(".tutorial-step")];
  const stored = readStorage();
  state.unlocked = stored.unlocked;
  state.best = stored.best;
  state.quality = stored.quality;
  state.soundOn = stored.soundOn;
  state.sfxVolume = stored.sfxVolume;
  state.musicVolume = stored.musicVolume;

  function readStorage() {
    try {
      const saved = JSON.parse(localStorage.getItem("pixelBastion"));
      return {
        unlocked: Math.max(0, Math.min(levels.length - 1, saved?.unlocked || 0)),
        best: Math.max(0, saved?.best || 0),
        quality: saved?.quality === "low" ? "low" : "high",
        soundOn: saved?.soundOn !== false,
        sfxVolume: Number.isFinite(saved?.sfxVolume) ? saved.sfxVolume : .65,
        musicVolume: Number.isFinite(saved?.musicVolume) ? saved.musicVolume : .35
      };
    } catch (error) {
      console.warn("Could not read saved game settings.", error);
      return { unlocked: 0, best: 0, quality: "high", soundOn: true, sfxVolume: .65, musicVolume: .35 };
    }
  }
  function save() {
    try {
      localStorage.setItem("pixelBastion", JSON.stringify({
        unlocked: state.unlocked, best: state.best, quality: state.quality,
        soundOn: state.soundOn, sfxVolume: state.sfxVolume, musicVolume: state.musicVolume
      }));
    } catch (error) {
      console.warn("Could not save game progress.", error);
    }
  }

  function audioContext() {
    if (!state.audio) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) {
        state.audio = new Audio();
        startMusicLoop();
      }
    }
    if (state.audio?.state === "suspended") state.audio.resume();
    return state.audio;
  }
  function tone(frequency, duration = .08, type = "square", volume = .08) {
    if (!state.soundOn || state.sfxVolume <= 0) return;
    const audio = audioContext();
    if (!audio) return;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume * state.sfxVolume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(); oscillator.stop(audio.currentTime + duration);
  }
  function startMusicLoop() {
    if (state.musicTimer) return;
    const melody = [392, 523, 659, 523, 440, 587, 698, 587, 392, 523, 659, 784, 698, 587, 523, 440];
    state.musicTimer = window.setInterval(() => {
      if (!state.soundOn || state.musicVolume <= 0 || !state.audio) return;
      const frequency = melody[state.musicStep++ % melody.length];
      const oscillator = state.audio.createOscillator(), gain = state.audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, state.audio.currentTime);
      gain.gain.linearRampToValueAtTime(.025 * state.musicVolume, state.audio.currentTime + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, state.audio.currentTime + .31);
      oscillator.connect(gain); gain.connect(state.audio.destination);
      oscillator.start(); oscillator.stop(state.audio.currentTime + .32);
    }, 360);
  }
  function setScreen(name) {
    document.querySelectorAll(".screen").forEach((el) => el.classList.add("hidden"));
    $(`screen-${name}`).classList.remove("hidden");
    if (name === "levels") renderLevelCards();
    if (name === "how-to") showTutorialStep(0);
  }
  function showTutorialStep(step) {
    tutorialStep = step;
    tutorialPages.forEach((page, index) => page.classList.toggle("hidden", index !== step));
    $("tutorial-counter").textContent = `STEP ${step + 1} OF ${tutorialPages.length}`;
    $("tutorial-progress-fill").style.width = `${((step + 1) / tutorialPages.length) * 100}%`;
    $("tutorial-back").disabled = step === 0;
    $("tutorial-next").textContent = step === tutorialPages.length - 1 ? "CHOOSE A LEVEL →" : "NEXT →";
  }
  function renderLevelCards() {
    $("level-cards").innerHTML = levels.map((level, index) => {
      const locked = index > state.unlocked;
      return `<button class="level-card" data-level="${index}" data-theme="${level.theme}" ${locked ? "disabled" : ""}>
        <span class="level-number">STAGE 0${index + 1} ${locked ? " · LOCKED" : ""}</span>
        <div class="level-swatch"></div><strong>${level.name.toUpperCase()}</strong>
        <small>${level.waves} WAVES · ${locked ? "Complete the previous stage" : "Ready for battle"}</small>
      </button>`;
    }).join("");
  }
  function startLevel(index) {
    state.level = index; state.mode = "playing"; state.gold = 120; state.lives = 20;
    state.score = 0; state.earned = 0; state.kills = 0; state.wave = 0; state.waveTotal = 0;
    state.waveActive = false; state.spawnQueue = []; state.enemies = [];
    state.countdown = 30; state.waveElapsed = 0;
    state.towers = []; state.projectiles = []; state.particles = [];
    state.selectedBuild = null; state.selectedTower = null;
    setScreen("main"); $("game-overlay").classList.add("hidden");
    $("map-caption").textContent = levels[index].name.toUpperCase();
    $("footer-stage").textContent = levels[index].short;
    $("wave-label").textContent = `WAVE 0 / ${levels[index].waves}`;
    $("wave-status").textContent = "READY TO DEFEND";
    $("wave-button").disabled = false;
    $("wave-button").innerHTML = "▶ &nbsp; START WAVE 1 NOW";
    $("pause-button").disabled = true;
    $("pause-button").textContent = "Ⅱ  PAUSE BATTLE";
    $("map-hint").textContent = "Choose a tower, then place it on open ground";
    updateUI();
    tone(520, .12, "triangle", .045);
  }
  function returnToMenu() {
    state.mode = "menu"; state.selectedBuild = null; state.selectedTower = null;
    $("game-overlay").classList.remove("hidden");
    setScreen("main"); updateUI();
  }
  function beginWave() {
    if (state.waveActive || state.mode !== "playing" || state.wave >= levels[state.level].waves) return;
    state.wave++;
    state.waveActive = true;
    state.countdown = null; state.waveElapsed = 0;
    state.spawnQueue = makeWave(state.level, state.wave);
    state.waveTotal = state.spawnQueue.length;
    state.spawnTimer = .15;
    $("wave-button").disabled = true;
    $("wave-button").innerHTML = "⚔ &nbsp; WAVE IN PROGRESS";
    $("pause-button").disabled = false;
    $("wave-status").textContent = "ENEMIES INCOMING";
    $("map-hint").textContent = "Defend the keep! Build while the wave is active.";
    $("wave-label").textContent = `WAVE ${state.wave} / ${levels[state.level].waves}`;
    tone(310, .2, "square", .07);
    if (state.spawnQueue.includes(levels[state.level].boss)) tone(95, .5, "sawtooth", .08);
    updateUI();
  }
  function makeWave(levelIndex, wave) {
    const count = 5 + wave * 2 + levelIndex * 2;
    const stage = levels[levelIndex];
    const lineup = [];
    for (let i = 0; i < count; i++) {
      let type = "goblin";
      if (i % 5 === 1) type = stage.monsters[(Math.floor(i / 5) + wave - 1) % stage.monsters.length];
      else if (wave >= 3 && i % 5 === 2) type = "orc";
      else if (wave >= 2 && i % 3 === 0) type = "runner";
      else if (levelIndex > 0 && wave >= 3 && i % 7 === 4) type = "flyer";
      lineup.push(type);
    }
    if (wave === stage.waves) lineup.push(stage.boss);
    return lineup;
  }

  function pathPoints() { return levels[state.level].path; }
  function pathLength() {
    const points = pathPoints(); let length = 0;
    for (let i = 1; i < points.length; i++) length += Math.hypot(points[i][0] - points[i-1][0], points[i][1] - points[i-1][1]);
    return length;
  }
  function pointAt(distance) {
    const pts = pathPoints(); let remaining = distance;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i-1], b = pts[i], segment = Math.hypot(b[0]-a[0], b[1]-a[1]);
      if (remaining <= segment) {
        const ratio = segment ? remaining / segment : 0;
        return { x: a[0] + (b[0]-a[0])*ratio, y: a[1] + (b[1]-a[1])*ratio };
      }
      remaining -= segment;
    }
    const last = pts[pts.length - 1]; return { x: last[0], y: last[1] };
  }
  function pointDistanceToPath(x, y) {
    const pts = pathPoints(); let min = Infinity;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i-1], b = pts[i], dx = b[0]-a[0], dy = b[1]-a[1];
      const t = Math.max(0, Math.min(1, ((x-a[0])*dx + (y-a[1])*dy) / (dx*dx + dy*dy)));
      min = Math.min(min, Math.hypot(x-(a[0]+t*dx), y-(a[1]+t*dy)));
    }
    return min;
  }
  function spawnEnemy(type) {
    const def = enemyDefs[type], scaling = 1 + state.level * .34 + (state.wave - 1) * .14;
    state.enemies.push({
      type, def, x: -24, y: pathPoints()[0][1], progress: 0,
      maxHp: Math.round(def.hp * scaling), hp: Math.round(def.hp * scaling),
      speed: def.speed * (1 + state.level * .055 + (state.wave - 1) * .025),
      slow: 0, slowFactor: 1, anim: Math.random() * 10
    });
    if (def.boss) tone(85, .45, "sawtooth", .08);
  }
  function finishWave() {
    state.waveActive = false;
    state.countdown = state.wave < levels[state.level].waves ? 5 : null;
    const bonus = 25 + state.level * 10 + state.wave * 5;
    state.gold += bonus; state.earned += bonus; state.score += 100 + state.level * 50;
    $("wave-button").disabled = false;
    $("pause-button").disabled = true;
    $("wave-status").textContent = "WAVE CLEARED";
    $("wave-button").innerHTML = state.wave >= levels[state.level].waves ? "✦ &nbsp; STAGE COMPLETE" : `▶ &nbsp; START WAVE ${state.wave + 1} NOW`;
    $("map-hint").textContent = state.wave >= levels[state.level].waves
      ? `Wave bonus +${bonus} gold · The realm is safe!`
      : `Wave bonus +${bonus} gold · Next wave begins automatically in 5 seconds`;
    tone(650, .12, "triangle", .07); setTimeout(() => tone(820, .16, "triangle", .06), 110);
    if (state.wave >= levels[state.level].waves) {
      $("wave-button").disabled = true;
      state.score += 500 + state.lives * 20;
      state.unlocked = Math.max(state.unlocked, Math.min(levels.length - 1, state.level + 1));
      state.best = Math.max(state.best, state.score);
      save();
      state.mode = "completed";
      $("pause-button").disabled = true;
      showResult(true);
    }
    updateUI();
  }
  function loseLife() {
    state.lives--;
    for (let i = 0; i < 10; i++) addParticle(930, 360, "#ee7867", 1.3);
    tone(155, .2, "sawtooth", .07);
    if (state.lives <= 0) {
      state.lives = 0; state.waveActive = false; state.mode = "gameover";
      state.best = Math.max(state.best, state.score); save(); showResult(false);
    }
  }
  function showResult(won) {
    $("game-overlay").classList.remove("hidden");
    $("result-eyebrow").textContent = won ? "THE REALM IS SAFE" : "THE KEEP HAS FALLEN";
    $("result-title").textContent = won ? "STAGE CLEARED!" : "GAME OVER";
    $("result-subtitle").textContent = won ? "A victory worthy of legend." : "The realm will remember your courage.";
    $("result-score").textContent = state.score.toLocaleString();
    $("result-kills").textContent = state.kills.toLocaleString();
    $("result-waves").textContent = `${state.wave} / ${levels[state.level].waves}`;
    $("result-gold").textContent = state.earned.toLocaleString();
    const actions = $("result-actions");
    actions.innerHTML = "";
    if (won && state.level < levels.length - 1) {
      actions.append(button("NEXT STAGE →", "primary-button", () => startLevel(state.level + 1)));
    } else if (won) {
      actions.append(button("VICTORY!", "primary-button", returnToMenu));
    }
    actions.append(button(won ? "MAIN MENU" : "↻ RETRY", "menu-button", won ? returnToMenu : () => startLevel(state.level)));
    if (!won) actions.append(button("MAIN MENU", "menu-button", returnToMenu));
    setScreen("result");
  }
  function button(text, className, action) {
    const el = document.createElement("button"); el.className = className; el.textContent = text; el.addEventListener("click", action); return el;
  }

  function placeTower(x, y) {
    const clickedTower = [...state.towers].reverse().find((tower) => Math.hypot(tower.x-x,tower.y-y) < 24);
    if (clickedTower) {
      state.selectedBuild = null;
      state.selectedTower = clickedTower;
      document.querySelectorAll(".tower-card").forEach((el) => el.classList.remove("active"));
      $("map-hint").textContent = `${towerDefs[clickedTower.type].name} selected — upgrade or sell`;
      updateUI(); return;
    }
    if (state.selectedBuild) {
      const def = towerDefs[state.selectedBuild], price = def.price;
      if (state.gold < price) { $("map-hint").textContent = `Not enough gold — ${price} needed`; tone(130, .12); return; }
      if (x < 24 || x > W - 28 || y < 25 || y > H - 25 || pointDistanceToPath(x, y) < 52 || Math.hypot(x-910,y-360) < 55 || state.towers.some((t) => Math.hypot(t.x-x,t.y-y) < 33)) {
        $("map-hint").textContent = "That spot is blocked — choose open grass"; tone(170, .1); return;
      }
      state.gold -= price;
      state.towers.push({ type: state.selectedBuild, x, y, level: 1, invested: price, cooldown: 0, angle: -Math.PI/2, recoil: 0 });
      state.selectedBuild = null;
      state.selectedTower = state.towers[state.towers.length - 1];
      document.querySelectorAll(".tower-card").forEach((el) => el.classList.remove("active"));
      $("map-hint").textContent = "Tower placed! Select it to upgrade or sell.";
      tone(440, .08, "triangle", .05);
      updateUI(); return;
    }
    state.selectedTower = null;
    $("map-hint").textContent = "Choose a tower, then place it on open ground";
    state.selectedBuild = null;
    updateUI();
  }
  function upgradeSelected() {
    const tower = state.selectedTower;
    if (!tower || tower.level >= 4) return;
    const cost = upgradeCost(tower);
    if (state.gold < cost) { $("map-hint").textContent = `Not enough gold — upgrade costs ${cost}`; tone(130,.12); return; }
    state.gold -= cost; tower.invested += cost; tower.level++;
    $("map-hint").textContent = `${towerDefs[tower.type].name} upgraded to level ${tower.level}!`;
    tone(640,.12,"triangle",.06); updateUI();
  }
  function upgradeCost(tower) { return Math.round(towerDefs[tower.type].price * (.85 + tower.level * .5)); }
  function sellSelected() {
    const tower = state.selectedTower;
    if (!tower) return;
    const refund = Math.floor(tower.invested * .65);
    state.gold += refund; state.towers = state.towers.filter((item) => item !== tower);
    state.selectedTower = null; $("map-hint").textContent = `Tower sold for ${refund} gold`;
    tone(300,.09,"triangle",.05); updateUI();
  }
  function updateUI() {
    $("gold-value").textContent = state.gold;
    $("lives-value").textContent = state.lives;
    $("score-value").textContent = state.score.toLocaleString();
    $("stage-value").textContent = state.mode === "menu" ? "—" : `0${state.level+1}`;
    $("best-score").textContent = state.best.toLocaleString();
    $("enemy-count").textContent = `${state.enemies.length + state.spawnQueue.length} FOES`;
    const total = state.enemies.length + state.spawnQueue.length;
    $("wave-progress").style.width = state.waveActive
      ? `${Math.max(0, Math.min(100, (state.waveTotal - total) / Math.max(1, state.waveTotal) * 100))}%`
      : (state.wave ? "100%" : "0%");
    let timerLabel = "WAVE STARTS IN", timerText = "--:--";
    if (state.waveActive || state.mode === "paused") {
      timerLabel = "WAVE TIME";
      timerText = formatTime(state.waveElapsed);
    } else if (state.mode === "playing" && state.countdown !== null) {
      timerText = formatTime(state.countdown, true);
    } else if (state.mode === "completed") {
      timerLabel = "STAGE COMPLETE"; timerText = "DONE";
    } else if (state.mode === "gameover") {
      timerLabel = "BATTLE ENDED";
    }
    if (timerText !== state.timerText || $("timer-label").textContent !== timerLabel) {
      $("timer-label").textContent = timerLabel;
      $("wave-timer").textContent = timerText;
      state.timerText = timerText;
    }
    const tower = state.selectedTower;
    $("selection-details").classList.toggle("hidden", !tower);
    document.querySelector(".selection-empty").classList.toggle("hidden", !!tower);
    if (tower) {
      const def = towerDefs[tower.type], multiplier = 1 + (tower.level-1)*.34;
      $("selected-icon").textContent = def.icon; $("selected-icon").style.color = def.color;
      $("selected-name").textContent = def.name; $("selected-level").textContent = `LEVEL ${tower.level} / 4`;
      $("selected-damage").textContent = Math.round(def.damage*multiplier);
      $("selected-range").textContent = `${Math.round(def.range*(1+(tower.level-1)*.08))}`;
      $("selected-rate").textContent = `${(1/(def.speed*(1-(tower.level-1)*.1))).toFixed(1)}/s`;
      const maxed = tower.level >= 4;
      $("upgrade-cost").textContent = maxed ? "MAX" : `◆ ${upgradeCost(tower)}`;
      $("upgrade-button").disabled = maxed || state.gold < upgradeCost(tower);
      $("upgrade-button").innerHTML = maxed ? "✦ MAX LEVEL" : `UPGRADE <span id="upgrade-cost">◆ ${upgradeCost(tower)}</span>`;
      $("sell-value").textContent = `◆ ${Math.floor(tower.invested*.65)}`;
    }
  }

  function formatTime(seconds, roundUp = false) {
    const total = Math.max(0, roundUp ? Math.ceil(seconds) : Math.floor(seconds));
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function update(dt) {
    state.time += dt;
    const pathEnd = pathLength();
    if (state.mode === "playing" && state.waveActive) {
      state.waveElapsed += dt;
      state.spawnTimer -= dt;
      if (state.spawnQueue.length && state.spawnTimer <= 0) {
        spawnEnemy(state.spawnQueue.shift()); state.spawnTimer = .86;
      }
      for (let i = state.enemies.length - 1; i >= 0; i--) {
        const enemy = state.enemies[i];
        if (enemy.slow > 0) { enemy.slow -= dt; if (enemy.slow <= 0) enemy.slowFactor = 1; }
        enemy.progress += enemy.speed * enemy.slowFactor * dt;
        enemy.anim += dt * (enemy.def.flying ? 8 : 10);
        const p = pointAt(enemy.progress); enemy.x = p.x; enemy.y = p.y;
        if (enemy.progress >= pathEnd) { state.enemies.splice(i,1); loseLife(); }
      }
      updateTowers(dt);
      if (!state.spawnQueue.length && !state.enemies.length && state.mode === "playing") finishWave();
      updateUI();
    } else if (state.mode === "playing" && state.countdown !== null && state.wave < levels[state.level].waves) {
      state.countdown = Math.max(0, state.countdown - dt);
      if (state.countdown < 1e-6) state.countdown = 0;
      if (state.countdown === 0) beginWave();
      updateUI();
    }
    if (state.mode !== "paused") {
      updateProjectiles(dt);
      updateParticles(dt);
    }
  }
  function updateTowers(dt) {
    for (const tower of state.towers) {
      const def = towerDefs[tower.type], levelScale = 1 + (tower.level-1)*.34;
      const range = def.range * (1+(tower.level-1)*.08);
      tower.cooldown -= dt; tower.recoil = Math.max(0, tower.recoil - dt*3);
      if (tower.cooldown > 0) continue;
      const target = state.enemies.filter((enemy) => (!enemy.def.flying || def.air) && Math.hypot(enemy.x-tower.x,enemy.y-tower.y) <= range)
        .sort((a,b) => b.progress-a.progress)[0];
      if (!target) continue;
      tower.angle = Math.atan2(target.y-tower.y,target.x-tower.x);
      tower.cooldown = def.speed * (1-(tower.level-1)*.1);
      tower.recoil = 1;
      state.projectiles.push({ x:tower.x, y:tower.y-15, target, type:tower.type, speed:def.projectileSpeed||(tower.type==="cannon"?245:370), damage:def.damage*levelScale, splash:def.splash||0, slow:def.slow||0, level:tower.level });
      if (tower.type === "cannon") tone(105,.1,"square",.035);
      else if (tower.type === "mage") tone(690,.07,"sine",.025);
      else if (tower.type === "ballista") tone(260,.06,"square",.035);
      else tone(410,.045,"square",.025);
    }
  }
  function updateProjectiles(dt) {
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      if (!p.target || !state.enemies.includes(p.target)) { state.projectiles.splice(i,1); continue; }
      const dx=p.target.x-p.x, dy=p.target.y-p.y, d=Math.hypot(dx,dy), step=p.speed*dt;
      if (d <= step + 5) {
        if (p.splash) {
          for (const enemy of [...state.enemies]) if (Math.hypot(enemy.x-p.target.x,enemy.y-p.target.y)<=p.splash) damageEnemy(enemy,p.damage);
          for (let n=0;n<12;n++) addParticle(p.target.x,p.target.y,n%2?"#f7bf62":"#e77747",1.3);
        } else {
          damageEnemy(p.target,p.damage);
          if (p.slow && state.enemies.includes(p.target)) { p.target.slow=1.5+p.level*.25; p.target.slowFactor=p.slow; }
          addParticle(p.target.x,p.target.y,towerDefs[p.type].color,.7);
        }
        state.projectiles.splice(i,1);
      } else { p.x+=dx/d*step; p.y+=dy/d*step; }
    }
  }
  function damageEnemy(enemy, damage) {
    if (!state.enemies.includes(enemy)) return;
    enemy.hp -= damage;
    if (enemy.hp <= 0) {
      state.enemies.splice(state.enemies.indexOf(enemy),1);
      state.gold += enemy.def.reward; state.earned += enemy.def.reward;
      state.score += enemy.def.score; state.kills++;
      for(let i=0;i<7;i++) addParticle(enemy.x,enemy.y,enemy.def.color,1.1);
      tone(245,.045,"square",.025);
    }
  }
  function addParticle(x,y,color,speed=1) {
    if (state.quality === "low" && Math.random()>.35) return;
    state.particles.push({x,y,vx:(Math.random()-.5)*85*speed,vy:(Math.random()-.65)*80*speed,life:.25+Math.random()*.38,max:.55,color,size:2+Math.random()*3});
    if(state.particles.length>220)state.particles.shift();
  }
  function updateParticles(dt) {
    for(let i=state.particles.length-1;i>=0;i--){const p=state.particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=65*dt;if(p.life<=0)state.particles.splice(i,1);}
  }

  function draw() {
    ctx.clearRect(0,0,W,H);
    drawGround(); drawPath(); drawDecorations(); drawCastle();
    const pointer = canvas._pointer;
    if (state.selectedTower) {
      const tower=state.selectedTower, def=towerDefs[tower.type], range=def.range*(1+(tower.level-1)*.08);
      ctx.beginPath();ctx.arc(tower.x,tower.y,range,0,Math.PI*2);ctx.fillStyle="#e9e2a41a";ctx.fill();ctx.strokeStyle="#f1d27b99";ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([]);
    }
    if (state.selectedBuild && pointer && state.mode==="playing") {
      const def=towerDefs[state.selectedBuild], valid=pointDistanceToPath(pointer.x,pointer.y)>=52&&!state.towers.some(t=>Math.hypot(t.x-pointer.x,t.y-pointer.y)<33);
      ctx.globalAlpha=.6;drawTower({type:state.selectedBuild,x:pointer.x,y:pointer.y,level:1,angle:-Math.PI/2,recoil:0},false);
      ctx.beginPath();ctx.arc(pointer.x,pointer.y,def.range,0,Math.PI*2);ctx.fillStyle=valid?"#a8e68b13":"#e97c6d22";ctx.fill();ctx.strokeStyle=valid?"#a8e68d99":"#ed796899";ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
    }
    state.towers.forEach((tower)=>drawTower(tower,true));
    state.enemies.forEach(drawEnemy);
    state.projectiles.forEach(drawProjectile);
    state.particles.forEach(drawParticle);
    drawAmbient();
  }
  function drawGround() {
    const theme=levels[state.level]?.theme||"meadow";
    const groundColors = {
      meadow:["#4c8545","#518c49","#478040","#548f4b"],
      volcano:["#463a35","#503b32","#48352f","#574039"],
      frozen:["#78aeb1","#80b9bb","#74a9b0","#87c0c2"],
      haunted:["#43394e","#4b4058","#3d3549","#52445d"],
      desert:["#a87945","#b6844b","#9e7042","#bd8b52"],
      sky:["#4c7690","#56819a","#466f8a","#628ca2"]
    };
    const colors=groundColors[theme]||groundColors.meadow;
    for(let y=0;y<H;y+=TILE)for(let x=0;x<W;x+=TILE){
      const noise=((x*7+y*13)%17===0);
      ctx.fillStyle=colors[(Math.floor(x/TILE)*3+Math.floor(y/TILE)*7)%colors.length];ctx.fillRect(x,y,TILE,TILE);
      ctx.fillStyle=theme==="meadow"?"#a5cb5533":theme==="volcano"?"#d66e3933":theme==="desert"?"#f6d18433":"#e8ffff39";
      if(noise)ctx.fillRect(x+((x+y)%29),y+((x*3+y)%29),2,2);
      if((x+y)%7===0){ctx.fillStyle="#182c2520";ctx.fillRect(x,y+TILE-2,TILE,2);}
    }
    ctx.fillStyle=theme==="volcano"?"#ed754022":theme==="frozen"||theme==="sky"?"#ffffff19":theme==="desert"?"#f1d17b26":theme==="haunted"?"#d79aff20":"#c4dd7525";
    for(let i=0;i<16;i++){const x=(i*167+63)%W,y=(i*97+48)%H;if(pointDistanceToPath(x,y)>62)ctx.fillRect(x,y,10+(i%3)*3,2);}
  }
  function drawPath() {
    const pts=pathPoints();
    ctx.lineJoin="round";ctx.lineCap="square";
    ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>ctx.lineTo(p[0],p[1]));
    ctx.strokeStyle="#302e27";ctx.lineWidth=84;ctx.stroke();
    const pathColors = {
      meadow:["#9b7952","#b29369"], volcano:["#775044","#92624d"],
      frozen:["#a8d1cf","#c3e3df"], haunted:["#53455f","#78638a"],
      desert:["#957044","#d4aa68"], sky:["#53697a","#9bb4b6"]
    }[levels[state.level].theme];
    ctx.strokeStyle=pathColors[0];ctx.lineWidth=70;ctx.stroke();
    ctx.strokeStyle=pathColors[1];ctx.lineWidth=58;ctx.stroke();
    ctx.setLineDash([3,14]);ctx.lineWidth=2;ctx.strokeStyle="#4a4937";ctx.stroke();ctx.setLineDash([]);
    for(let i=0;i<60;i++){const p=pointAt(i*pathLength()/60);ctx.fillStyle=i%2?"#5f5541":"#d0b183";ctx.fillRect(p.x+(i%3-1)*17,p.y+(i%2?25:-25),3,3);}
    ctx.lineJoin="miter";ctx.lineCap="butt";
  }
  function drawDecorations() {
    const theme=levels[state.level]?.theme||"meadow";
    for(let i=0;i<24;i++){
      const x=(i*149+38)%W, y=(i*83+31)%H;
      const castle=pathPoints()[pathPoints().length-1];
      if(pointDistanceToPath(x,y)<66||Math.hypot(x-castle[0],y-castle[1])<75)continue;
      if(theme==="meadow"){
        if(i%4===0)drawTree(x,y,"#315e3d","#73a753");
        else if(i%4===1){ctx.fillStyle="#73766a";ctx.fillRect(x,y,10,7);ctx.fillStyle="#a9aa91";ctx.fillRect(x+2,y,6,3);}
        else {ctx.fillStyle=i%2?"#eac56c":"#e99386";ctx.fillRect(x,y,4,4);ctx.fillStyle="#f4dc8c";ctx.fillRect(x+1,y+1,2,2);}
      } else if(theme==="volcano"){
        if(i%3===0){ctx.fillStyle="#2e2927";ctx.fillRect(x,y+5,18,11);ctx.fillStyle="#655049";ctx.fillRect(x+4,y,11,8);ctx.fillStyle="#e68142";ctx.fillRect(x+8,y+12,8,2);}
        else {ctx.fillStyle="#ed7043";ctx.fillRect(x,y,7,2);ctx.fillStyle="#ffb951";ctx.fillRect(x+3,y-2,3,2);}
      } else if(theme==="frozen") {
        if(i%3===0){ctx.fillStyle="#547c83";ctx.fillRect(x+6,y,5,20);ctx.fillStyle="#d0edef";ctx.fillRect(x,y+7,17,5);ctx.fillRect(x+3,y+3,11,4);}
        else {ctx.fillStyle="#e6ffff";ctx.fillRect(x,y,9,3);ctx.fillStyle="#8bd0d5";ctx.fillRect(x+3,y+3,3,3);}
      } else if(theme==="haunted"){
        if(i%3===0){ctx.fillStyle="#282b3c";ctx.fillRect(x+7,y+7,5,22);ctx.fillStyle="#514263";ctx.fillRect(x,y+2,20,13);ctx.fillRect(x+3,y-3,13,9);ctx.fillStyle="#b586d1";ctx.fillRect(x+5,y+5,3,3);}
        else {ctx.fillStyle="#c7a6df";ctx.fillRect(x,y,3,8);ctx.fillRect(x-2,y+2,7,3);ctx.fillStyle="#ebe0fc";ctx.fillRect(x+1,y+1,2,2);}
      } else if(theme==="desert"){
        if(i%3===0){ctx.fillStyle="#5d5938";ctx.fillRect(x+4,y,6,24);ctx.fillStyle="#7d7843";ctx.fillRect(x,y+5,6,7);ctx.fillRect(x+8,y+12,7,6);ctx.fillStyle="#b8a95c";ctx.fillRect(x+5,y+3,4,3);}
        else {ctx.fillStyle="#6d553c";ctx.fillRect(x,y+5,14,9);ctx.fillStyle="#c2985b";ctx.fillRect(x+3,y+2,9,5);}
      } else {
        if(i%3===0){ctx.fillStyle="#4a687d";ctx.fillRect(x+7,y+7,5,21);ctx.fillStyle="#9ac8c9";ctx.fillRect(x,y+3,19,8);ctx.fillRect(x+3,y-2,12,8);}
        else {ctx.fillStyle="#d6e5dc";ctx.fillRect(x,y,10,3);ctx.fillRect(x+3,y-3,4,3);ctx.fillStyle="#8ee4e1";ctx.fillRect(x+4,y+3,2,2);}
      }
    }
  }
  function drawTree(x,y,bark,leaf){
    ctx.fillStyle="#25372b";ctx.fillRect(x+7,y+12,7,16);
    ctx.fillStyle=bark;ctx.fillRect(x+6,y+14,6,13);
    ctx.fillStyle="#233b2a";ctx.fillRect(x+1,y+7,17,12);ctx.fillRect(x+4,y+1,12,10);
    ctx.fillStyle=leaf;ctx.fillRect(x+3,y+6,13,9);ctx.fillRect(x+6,y+2,8,9);
    ctx.fillStyle="#a2c560";ctx.fillRect(x+6,y+4,3,3);
  }
  function drawCastle(){
    const x=893,y=pathPoints()[pathPoints().length-1][1]-60;
    ctx.fillStyle="#17252a";ctx.fillRect(x-25,y+36,65,41);
    ctx.fillStyle="#c7b28a";ctx.fillRect(x-20,y+37,55,34);
    ctx.fillStyle="#e0c999";ctx.fillRect(x-26,y+31,14,42);ctx.fillRect(x+19,y+31,14,42);
    ctx.fillStyle="#877451";ctx.fillRect(x-29,y+27,20,7);ctx.fillRect(x+16,y+27,20,7);
    ctx.fillStyle="#c9b88e";ctx.fillRect(x-26,y+24,14,9);ctx.fillRect(x+19,y+24,14,9);
    ctx.fillStyle="#916c4b";ctx.fillRect(x+1,y+50,15,21);ctx.fillStyle="#302b28";ctx.fillRect(x+5,y+54,7,17);
    ctx.fillStyle="#bd4940";ctx.fillRect(x-3,y+14,3,19);ctx.fillRect(x+30,y+14,3,19);
    ctx.fillStyle="#e6b153";ctx.fillRect(x,y+14,11,7);ctx.fillRect(x+33,y+14,9,7);
    ctx.fillStyle="#f1d478";ctx.fillRect(x+1,y+44,4,4);
    if(state.lives<20&&state.mode!=="menu"){ctx.fillStyle="#dd7a64";ctx.fillRect(x+2,y+39,7,2);}
  }
  function drawTower(tower, selected) {
    const def=towerDefs[tower.type], x=Math.round(tower.x), y=Math.round(tower.y), level=tower.level||1;
    ctx.fillStyle="#18261d88";ctx.fillRect(x-15,y+9,30,7);
    ctx.fillStyle="#3b4937";ctx.fillRect(x-15,y+2,30,8);ctx.fillStyle="#60734b";ctx.fillRect(x-12,y-1,24,7);
    ctx.fillStyle=def.color;ctx.fillRect(x-11,y-13,22,17);
    ctx.fillStyle="#ffffff37";ctx.fillRect(x-8,y-11,4,10);
    ctx.save();ctx.translate(x,y-7);ctx.rotate(tower.angle||-Math.PI/2);ctx.translate(-x,-(y-7));
    const recoil=tower.recoil?Math.round(tower.recoil*3):0;
    if(tower.type==="archer"){ctx.fillStyle="#67452f";ctx.fillRect(x-3,y-12,9,17);ctx.fillStyle="#d8ae68";ctx.fillRect(x+4-recoil,y-3,13,3);ctx.fillStyle="#293b2b";ctx.fillRect(x+14-recoil,y-4,2,5);}
    if(tower.type==="cannon"){ctx.fillStyle="#393635";ctx.fillRect(x-3,y-11,17,9);ctx.fillStyle="#8e8d7b";ctx.fillRect(x+9-recoil,y-10,9,7);ctx.fillStyle="#242728";ctx.fillRect(x+16-recoil,y-9,3,5);}
    if(tower.type==="mage"){ctx.fillStyle="#563d69";ctx.fillRect(x-5,y-14,12,17);ctx.fillStyle=def.color;ctx.fillRect(x-8,y-17,16,6);ctx.fillRect(x-5,y-22,10,5);ctx.fillStyle="#f0ddff";ctx.fillRect(x-2,y-21,4,3);}
    if(tower.type==="ice"){ctx.fillStyle="#557d8b";ctx.fillRect(x-4,y-15,10,18);ctx.fillStyle="#cdfaff";ctx.fillRect(x-7,y-18,16,7);ctx.fillRect(x-3,y-23,8,5);ctx.fillStyle="#80d8ea";ctx.fillRect(x-1,y-21,4,4);}
    if(tower.type==="ballista"){ctx.fillStyle="#694b38";ctx.fillRect(x-7,y-13,14,15);ctx.fillStyle="#d6b77b";ctx.fillRect(x-5,y-16,3,18);ctx.fillRect(x+4,y-16,3,18);ctx.fillStyle="#5b4030";ctx.fillRect(x-2,y-8,20-recoil,4);ctx.fillStyle="#f0d49a";ctx.fillRect(x+15-recoil,y-9,7,2);}
    if(tower.type==="druid"){ctx.fillStyle="#526c3c";ctx.fillRect(x-5,y-13,11,16);ctx.fillStyle="#a5d474";ctx.fillRect(x-8,y-19,7,7);ctx.fillRect(x+3,y-21,8,8);ctx.fillRect(x-2,y-24,7,6);ctx.fillStyle="#e1e995";ctx.fillRect(x-1,y-18,3,3);}
    ctx.restore();
    if(level>1){ctx.fillStyle="#f4cf67";for(let i=0;i<level-1;i++)ctx.fillRect(x-7+i*6,y+4,3,3);}
    if(selected){ctx.strokeStyle="#fff1a6";ctx.lineWidth=2;ctx.strokeRect(x-17,y-24,34,41);}
  }
  function drawEnemy(enemy) {
    const {x,y,def}=enemy, bob=Math.round(Math.sin(enemy.anim)*2), size=def.size;
    if(def.flying){ctx.fillStyle="#29334166";ctx.fillRect(x-size*.7,y+size*.7,size*1.4,4);}
    if(def.boss&&def.bossStyle==="wyrm"){ctx.fillStyle=def.color;for(let i=1;i<=3;i++)ctx.fillRect(x-size*.7-i*8,y+size*.18+bob,10,10);ctx.fillStyle=def.accent;ctx.fillRect(x-size*.7-25,y+size*.12+bob,4,4);}
    if(def.boss&&def.bossStyle==="wings"){ctx.fillStyle=def.accent;ctx.fillRect(x-size*1.15,y-size*.25+bob,11,6);ctx.fillRect(x-size*1.35,y-size*.48+bob,9,6);ctx.fillRect(x+size*.75,y-size*.25+bob,11,6);ctx.fillRect(x+size*1.05,y-size*.48+bob,9,6);}
    ctx.fillStyle="#18231f";ctx.fillRect(x-size*.65,y-size*.5+bob,size*1.3,size*1.2);
    ctx.fillStyle=def.color;ctx.fillRect(x-size*.55,y-size*.55+bob,size*1.1,size);
    ctx.fillStyle="#ffffff2a";ctx.fillRect(x-size*.42,y-size*.48+bob,size*.35,size*.62);
    if(def.boss){
      const accent=def.accent;
      ctx.fillStyle=accent;
      if(def.bossStyle==="antlers"){ctx.fillRect(x-size*.45,y-size*.9+bob,4,14);ctx.fillRect(x-size*.6,y-size*.98+bob,4,9);ctx.fillRect(x+size*.3,y-size*.9+bob,4,14);ctx.fillRect(x+size*.48,y-size*.98+bob,4,9);}
      if(def.bossStyle==="flame"){ctx.fillRect(x-size*.5,y-size*.92+bob,7,14);ctx.fillRect(x-size*.62,y-size*1.08+bob,6,9);ctx.fillRect(x+size*.18,y-size*1.05+bob,8,17);ctx.fillRect(x+size*.45,y-size*.91+bob,6,12);}
      if(def.bossStyle==="ice"){ctx.fillRect(x-size*.72,y-size*.9+bob,8,14);ctx.fillRect(x-size*.86,y-size*1.05+bob,7,10);ctx.fillRect(x+size*.35,y-size*.98+bob,8,17);ctx.fillRect(x+size*.62,y-size*.8+bob,7,12);}
      if(def.bossStyle==="crown"){ctx.fillRect(x-size*.52,y-size*.95+bob,7,13);ctx.fillRect(x-size*.22,y-size*1.12+bob,7,15);ctx.fillRect(x+size*.15,y-size*.98+bob,7,13);ctx.fillRect(x-size*.66,y-size*.82+bob,size*1.3,5);}
      if(def.bossStyle==="wyrm"){ctx.fillRect(x-size*.75,y-size*.38+bob,size*.4,5);ctx.fillRect(x-size*.72,y-size*.18+bob,size*.3,4);ctx.fillRect(x-size*.9,y-size*.58+bob,7,7);}
      if(def.bossStyle==="wings"){ctx.fillRect(x-size*.68,y-size*.95+bob,7,15);ctx.fillRect(x-size*.82,y-size*1.12+bob,8,11);ctx.fillRect(x+size*.28,y-size*.95+bob,7,15);ctx.fillRect(x+size*.52,y-size*1.12+bob,8,11);}
      ctx.fillStyle=accent;ctx.fillRect(x-size*.36,y-size*.18+bob,6,6);ctx.fillRect(x+size*.15,y-size*.18+bob,6,6);
      ctx.fillStyle="#332735";ctx.fillRect(x-size*.7,y+size*.43+bob,size*1.4,6);
    } else {
      ctx.fillStyle="#f8e7a5";ctx.fillRect(x+size*.05,y-size*.18+bob,3,3);ctx.fillRect(x+size*.29,y-size*.18+bob,3,3);
      if(def.feature==="ears"||def.feature==="horns"){ctx.fillStyle=def.color;ctx.fillRect(x-size*.58,y-size*.82+bob,5,9);ctx.fillRect(x+size*.28,y-size*.82+bob,5,9);}
      if(def.feature==="branches"){ctx.fillStyle="#594f37";ctx.fillRect(x-size*.5,y-size*.85+bob,3,10);ctx.fillRect(x-size*.67,y-size*.95+bob,8,3);ctx.fillRect(x+size*.35,y-size*.85+bob,3,10);ctx.fillRect(x+size*.35,y-size*.95+bob,8,3);}
      if(def.feature==="wings"||def.feature==="veil"){ctx.fillStyle=def.feature==="veil"?"#d7c8e8":def.color;ctx.fillRect(x-size*.9,y-size*.2+bob,7,10);ctx.fillRect(x+size*.48,y-size*.2+bob,7,10);}
      if(def.feature==="lava"||def.feature==="lightning"){ctx.fillStyle=def.feature==="lava"?"#ffb84f":"#b9ffff";ctx.fillRect(x-size*.22,y-size*.4+bob,5,5);ctx.fillRect(x+size*.16,y+size*.1+bob,5,5);}
      if(def.feature==="bones"){ctx.fillStyle="#766f60";ctx.fillRect(x-size*.25,y+size*.1+bob,size*.5,2);ctx.fillRect(x-size*.25,y+size*.28+bob,size*.5,2);}
      if(def.feature==="shell"){ctx.fillStyle="#9f773d";ctx.fillRect(x-size*.45,y-size*.65+bob,size*.9,size*.35);}
      if(def.feature==="wrap"){ctx.fillStyle="#f1ca7d";ctx.fillRect(x-size*.45,y-size*.48+bob,size*.9,4);}
    }
    ctx.fillStyle="#253126";ctx.fillRect(x-size*.42,y+size*.5+bob,5,5);ctx.fillRect(x+size*.12,y+size*.5+bob,5,5);
    const barW=def.boss?42:25, ratio=Math.max(0,enemy.hp/enemy.maxHp);
    ctx.fillStyle="#242221";ctx.fillRect(x-barW/2,y-size*.88+bob-5,barW,5);
    ctx.fillStyle=ratio>.5?"#84cd6a":ratio>.25?"#ebc354":"#e66c5f";ctx.fillRect(x-barW/2+1,y-size*.88+bob-4,Math.max(0,(barW-2)*ratio),3);
  }
  function drawProjectile(p){
    if(p.type==="archer"||p.type==="ballista"){ctx.fillStyle=p.type==="ballista"?"#f2dfb0":"#f3d68c";ctx.fillRect(p.x-5,p.y-1,p.type==="ballista"?13:7,2);ctx.fillRect(p.x+5,p.y-3,3,6);}
    else if(p.type==="cannon"){ctx.fillStyle="#343536";ctx.fillRect(p.x-5,p.y-5,10,10);ctx.fillStyle="#e5a44c";ctx.fillRect(p.x-2,p.y-2,4,4);}
    else {const color=towerDefs[p.type].color;ctx.fillStyle=color;ctx.fillRect(p.x-4,p.y-4,8,8);ctx.fillStyle="#ffffff";ctx.fillRect(p.x-1,p.y-1,3,3);}
  }
  function drawParticle(p){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);ctx.globalAlpha=1;}
  function drawAmbient(){
    if(state.mode!=="menu")return;
    for(let i=0;i<16;i++){
      const x=(i*193+state.time*(8+i%4)*((i%2)?1:-1)+W*3)%W;
      const y=(i*97+state.time*(12+i%5))%H;
      ctx.globalAlpha=.25+.2*Math.sin(state.time*2+i);
      ctx.fillStyle=i%3?"#f6d982":"#d2f3ac";ctx.fillRect(x,y,2,2);
    }
    ctx.globalAlpha=1;
  }
  function frame(timestamp) {
    const dt=Math.min(.04,(timestamp-state.lastFrame)/1000||0);
    state.lastFrame=timestamp; update(dt); draw();
    requestAnimationFrame(frame);
  }

  document.querySelectorAll(".tower-card").forEach((card) => card.addEventListener("click", () => {
    if(state.mode!=="playing")return;
    const type=card.dataset.tower;
    if(state.gold<towerDefs[type].price){$("map-hint").textContent=`${towerDefs[type].price} gold needed for ${towerDefs[type].name}`;tone(130,.12);return;}
    state.selectedBuild=type;state.selectedTower=null;
    document.querySelectorAll(".tower-card").forEach((el)=>el.classList.toggle("active",el===card));
    $("map-hint").textContent=`${towerDefs[type].name} selected — tap open grass to place`;
    updateUI();
  }));
  document.querySelectorAll("[data-screen]").forEach((el)=>el.addEventListener("click",()=>setScreen(el.dataset.screen)));
  $("tutorial-back").addEventListener("click",()=>showTutorialStep(Math.max(0,tutorialStep-1)));
  $("tutorial-next").addEventListener("click",()=>{
    if(tutorialStep < tutorialPages.length-1) showTutorialStep(tutorialStep+1);
    else setScreen("levels");
  });
  $("level-cards").addEventListener("click",(event)=>{
    const card=event.target.closest("[data-level]");
    if(card&&!card.disabled)startLevel(Number(card.dataset.level));
  });
  canvas.addEventListener("pointermove",(event)=>{
    const rect=canvas.getBoundingClientRect();
    canvas._pointer={x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height};
  });
  canvas.addEventListener("pointerleave",()=>{canvas._pointer=null;});
  canvas.addEventListener("pointerdown",(event)=>{
    if(state.mode!=="playing")return;
    const rect=canvas.getBoundingClientRect();
    placeTower((event.clientX-rect.left)*W/rect.width,(event.clientY-rect.top)*H/rect.height);
  });
  $("upgrade-button").addEventListener("click",upgradeSelected);
  $("sell-button").addEventListener("click",sellSelected);
  $("wave-button").addEventListener("click",beginWave);
  $("pause-button").addEventListener("click",()=>{
    if(state.mode==="playing"){state.mode="paused";$("pause-button").textContent="▶  RESUME BATTLE";$("wave-status").textContent="BATTLE PAUSED";$("map-hint").textContent="Battle paused — take your time.";}
    else if(state.mode==="paused"){state.mode="playing";$("pause-button").textContent="Ⅱ  PAUSE BATTLE";$("wave-status").textContent="ENEMIES INCOMING";$("map-hint").textContent="Defend the keep!";}
  });
  $("restart-button").addEventListener("click",()=>{if(state.mode!=="menu")startLevel(state.level);});
  $("brand-home").addEventListener("click",(event)=>{event.preventDefault();returnToMenu();});
  $("mute-button").addEventListener("click",()=>{
    state.soundOn=!state.soundOn;$("mute-button").textContent=state.soundOn?"♫":"♪";$("sound-toggle").textContent=`♫  SOUND: ${state.soundOn?"ON":"OFF"}`;save();if(state.soundOn)tone(520);
  });
  $("sound-toggle").addEventListener("click",()=>{
    state.soundOn=!state.soundOn;$("sound-toggle").textContent=`♫  SOUND: ${state.soundOn?"ON":"OFF"}`;$("mute-button").textContent=state.soundOn?"♫":"♪";save();
  });
  $("music-volume").value=Math.round(state.musicVolume*100);$("music-output").value=`${Math.round(state.musicVolume*100)}%`;
  $("sfx-volume").value=Math.round(state.sfxVolume*100);$("sfx-output").value=`${Math.round(state.sfxVolume*100)}%`;
  $("quality-select").value=state.quality;$("sound-toggle").textContent=`♫  SOUND: ${state.soundOn?"ON":"OFF"}`;
  $("mute-button").textContent=state.soundOn?"♫":"♪";
  $("music-volume").addEventListener("input",(event)=>{$("music-output").value=`${event.target.value}%`;state.musicVolume=Number(event.target.value)/100;save();});
  $("sfx-volume").addEventListener("input",(event)=>{$("sfx-output").value=`${event.target.value}%`;state.sfxVolume=Number(event.target.value)/100;save();});
  $("quality-select").addEventListener("change",(event)=>{state.quality=event.target.value;save();});
  $("fullscreen-button").addEventListener("click",async()=>{
    try { if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen(); }
    catch(error){console.warn("Fullscreen is unavailable.",error);$("map-hint").textContent="Fullscreen is unavailable in this browser.";}
  });
  $("best-score").textContent=state.best.toLocaleString();
  renderLevelCards();updateUI();requestAnimationFrame(frame);
})();
