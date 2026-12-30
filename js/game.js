(() => {
  const I18N = window.ZmajI18N;
  const CFG = window.ZMAJ_CONFIG;
  const Audio = window.ZmajAudio;
  const R = window.ZmajRenderer;
  const E = window.ZmajEntities;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // DOM Elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const hud = document.getElementById('hud');
  const hudPlaneName = document.getElementById('hud-plane-name');
  const hudPlaneSub = document.getElementById('hud-plane-sub');
  const hudHpText = document.getElementById('hud-hp-text');
  const hudHpBar = document.getElementById('hud-hp-bar');
  const hudRollBadge = document.getElementById('hud-roll-badge');
  const hudRollCd = document.getElementById('hud-roll-cd');
  const hudLoopBadge = document.getElementById('hud-loop-badge');
  const hudLoopCd = document.getElementById('hud-loop-cd');
  const hudWaveLabel = document.getElementById('hud-wave-label');
  const hudWaveTitle = document.getElementById('hud-wave-title');
  const hudRadioBox = document.getElementById('hud-radio-box');
  const hudRadioText = document.getElementById('hud-radio-text');
  const hudScore = document.getElementById('hud-score');
  const hudComboWrap = document.getElementById('hud-combo-wrap');
  const hudCombo = document.getElementById('hud-combo');
  const hudCityText = document.getElementById('hud-city-text');
  const hudCityBar = document.getElementById('hud-city-bar');
  const hudBossWrap = document.getElementById('hud-boss-wrap');
  const hudBossName = document.getElementById('hud-boss-name');
  const hudBossBar = document.getElementById('hud-boss-bar');
  const hudAnnouncement = document.getElementById('hud-announcement');
  const announceKicker = document.getElementById('announce-kicker');
  const announceTitle = document.getElementById('announce-title');
  const announceSub = document.getElementById('announce-sub');
  const hudControlsHint = document.getElementById('hud-controls-hint');
  const gaugeSpeed = document.getElementById('gauge-speed');
  const gaugeAlt = document.getElementById('gauge-alt');
  const gaugeKills = document.getElementById('gauge-kills');

  const screenMenu = document.getElementById('screen-menu');
  const screenPause = document.getElementById('screen-pause');
  const screenGameover = document.getElementById('screen-gameover');

  const aircraftCardsEl = document.getElementById('aircraft-cards');
  const menuHighscoreEl = document.getElementById('menu-highscore');
  const btnStart = document.getElementById('btn-start');
  const btnControlMode = document.getElementById('btn-control-mode');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const controlModeDesc = document.getElementById('control-mode-desc');
  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseSound = document.getElementById('btn-pause-sound');
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const btnRestart = document.getElementById('btn-restart');
  const btnGameoverMenu = document.getElementById('btn-gameover-menu');

  // Report elements
  const reportKicker = document.getElementById('report-kicker');
  const reportTitle = document.getElementById('report-title');
  const reportRank = document.getElementById('report-rank');
  const repScore = document.getElementById('rep-score');
  const repWave = document.getElementById('rep-wave');
  const repKills = document.getElementById('rep-kills');
  const repCombo = document.getElementById('rep-combo');
  const reportSummary = document.getElementById('report-summary');
  const reportRecordBadge = document.getElementById('report-record-badge');

  // Canvas dimensions
  let W = 1280;
  let H = 720;
  let dpr = 1;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Persistent preferences & highscore
  function loadHighscore() {
    try {
      return parseInt(localStorage.getItem('zmaj_fizir_highscore') || '0', 10) || 0;
    } catch (_) {
      return 0;
    }
  }
  function saveHighscore(val) {
    try {
      localStorage.setItem('zmaj_fizir_highscore', String(val));
    } catch (_) {}
  }

  // Game State
  const state = {
    mode: 'menu', // 'menu' | 'playing' | 'paused' | 'dying' | 'gameover'
    lang: I18N.getLang(),
    selectedAircraftIndex: 0,
    controlMode: 'keyboard', // 'keyboard' | 'mouse'
    highscore: loadHighscore(),
    time: 0,
    scrollX: 0,
    cameraShake: 0,
    cameraLookX: 0,
    damageFlash: 0,
    dodgeFlash: 0,
    greenFlash: 0,
    skyMood: 0,
    targetSkyMood: 0,
    scenery: R.createScenery(),
    menuPlane: null,

    // Active mission state
    player: null,
    enemies: [],
    bullets: [],
    bombs: [],
    pickups: [],
    particles: [],
    floatingTexts: [],

    wave: 1,
    waveDef: CFG.getWaveDef(1),
    waveQueue: [],
    spawnTimer: 0,
    waveCooldown: 0,
    waveClearedThisTick: false,

    score: 0,
    comboCount: 0,
    comboTimer: 0,
    maxCombo: 1,
    kills: 0,
    killsByType: { recon: 0, fighter: 0, bomber: 0, ace: 0 },
    rollDodges: 0,
    cityIntegrity: CFG.WORLD.initialCityIntegrity,
    radioTimer: 0,
    announceTimer: 0,
    lastAnnounceKey: null,
    lastAnnounceParams: null,
    lastAnnounceRaw: null,
    lastRadioKey: 'hudRadioDefault',
    lastRadioParams: null,
    lastRadioRaw: null,
    playTime: 0,
    deathTimer: 0,
    deathReason: 'player',
    lastDodgeAwardTime: -10
  };

  // Input State
  const keys = new Set();
  let wantRollQueued = false;
  let wantLoopQueued = false;
  const mouse = { x: W * 0.5, y: H * 0.5, leftDown: false, active: false };

  // ===================== HANGAR & I18N UI =====================
  function renderAircraftCards() {
    aircraftCardsEl.innerHTML = '';
    CFG.AIRCRAFT.forEach((ac, idx) => {
      const loc = I18N.t(`aircraft.${ac.id}`);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'aircraft-card' + (idx === state.selectedAircraftIndex ? ' selected' : '');
      const renderPips = (val) =>
        Array.from({ length: 5 }, (_, i) => `<span class="ac-pip${i < val ? ' filled' : ''}"></span>`).join('');

      card.innerHTML = `
        <div class="ac-header">
          <span class="ac-name">${ac.name}</span>
          <span class="ac-tag">${loc.tag}</span>
        </div>
        <div class="ac-desc">${loc.desc}</div>
        <div class="ac-stats">
          <div class="ac-stat-row"><span>${I18N.t('statSpeed')}</span><div class="ac-pips">${renderPips(ac.stats.speed)}</div></div>
          <div class="ac-stat-row"><span>${I18N.t('statAgility')}</span><div class="ac-pips">${renderPips(ac.stats.agility)}</div></div>
          <div class="ac-stat-row"><span>${I18N.t('statArmor')}</span><div class="ac-pips">${renderPips(ac.stats.armor)}</div></div>
          <div class="ac-stat-row"><span>${I18N.t('statFirepower')}</span><div class="ac-pips">${renderPips(ac.stats.firepower)}</div></div>
        </div>
      `;
      card.addEventListener('click', () => {
        state.selectedAircraftIndex = idx;
        Audio.ensureContext();
        Audio.playUiClick();
        renderAircraftCards();
        state.menuPlane = E.createPlayer(CFG.AIRCRAFT[idx], W, H);
        state.menuPlane.x = W * 0.72;
        state.menuPlane.y = H * 0.34;
      });
      aircraftCardsEl.appendChild(card);
    });
    menuHighscoreEl.textContent = I18N.t('highscoreLabel', {
      score: state.highscore.toLocaleString(I18N.getLocale())
    });
  }

  function updateSoundButtons() {
    const m = Audio.isMuted();
    btnMute.textContent = m ? '🔇' : '🔊';
    btnSoundToggle.textContent = m ? I18N.t('soundOff') : I18N.t('soundOn');
    btnSoundToggle.classList.toggle('active', !m);
    btnPauseSound.textContent = m ? I18N.t('soundPauseOff') : I18N.t('soundPauseOn');
  }

  function updateControlModeUI() {
    if (state.controlMode === 'keyboard') {
      btnControlMode.textContent = I18N.t('optKeyboard');
      btnControlMode.classList.add('active');
      controlModeDesc.innerHTML = I18N.t('kbDesc');
      hudControlsHint.innerHTML = I18N.t('hintKb');
    } else {
      btnControlMode.textContent = I18N.t('optMouse');
      btnControlMode.classList.add('active');
      controlModeDesc.innerHTML = I18N.t('mouseDesc');
      hudControlsHint.innerHTML = I18N.t('hintMouse');
    }
  }

  function setControlMode(mode) {
    state.controlMode = mode;
    updateControlModeUI();
  }

  function refreshLanguageUI() {
    I18N.applyDom(document);
    renderAircraftCards();
    updateSoundButtons();
    updateControlModeUI();

    if (state.player) {
      const spec = state.player.spec;
      hudPlaneName.textContent = spec.name.toUpperCase();
      hudPlaneSub.textContent = I18N.t('hudPlaneSub', { code: spec.code });
      hudWaveLabel.textContent = I18N.t('hudWave', { n: state.wave });
      hudWaveTitle.textContent = state.waveDef.title;
      if (state.radioTimer > 0) {
        const rt = state.lastRadioKey
          ? I18N.t(state.lastRadioKey, state.lastRadioParams)
          : (state.lastRadioRaw || I18N.t('hudRadioDefault'));
        hudRadioText.textContent = rt;
      } else {
        hudRadioText.textContent = I18N.t('hudRadioDefault');
      }
      if (state.announceTimer > 0 && !hudAnnouncement.classList.contains('hidden')) {
        if (state.lastAnnounceKey) {
          announceKicker.textContent = I18N.t(state.lastAnnounceKey.kicker, state.lastAnnounceParams);
          announceTitle.textContent = state.lastAnnounceKey.isWaveTitle
            ? state.waveDef.title.toUpperCase()
            : I18N.t(state.lastAnnounceKey.title, state.lastAnnounceParams);
          announceSub.textContent = state.lastAnnounceKey.isWaveSub
            ? state.waveDef.subtitle
            : I18N.t(state.lastAnnounceKey.sub, state.lastAnnounceParams);
        } else if (state.lastAnnounceRaw) {
          announceKicker.textContent = state.lastAnnounceRaw.kicker;
          announceTitle.textContent = state.lastAnnounceRaw.title;
          announceSub.textContent = state.lastAnnounceRaw.sub;
        }
      }
      if (state.mode === 'gameover') {
        renderGameOverText();
      } else {
        updateHUD();
      }
    }
  }

  // ===================== ANNOUNCEMENTS & RADIO =====================
  function showRadio(textOrKey, duration = 4.8, isKey = false, params = null) {
    const text = isKey ? I18N.t(textOrKey, params) : textOrKey;
    state.lastRadioKey = isKey ? textOrKey : null;
    state.lastRadioParams = params;
    state.lastRadioRaw = isKey ? null : text;
    hudRadioText.textContent = text;
    hudRadioBox.classList.add('flash');
    state.radioTimer = duration;
    Audio.playRadioBeep();
  }

  function showAnnouncement(kicker, title, sub, duration = 2.6) {
    state.lastAnnounceKey = null;
    state.lastAnnounceRaw = { kicker, title, sub };
    announceKicker.textContent = kicker;
    announceTitle.textContent = title;
    announceSub.textContent = sub;
    hudAnnouncement.classList.remove('hidden');
    state.announceTimer = duration;
  }

  function addFloatingText(x, y, text, color, big = false) {
    state.floatingTexts.push({
      x,
      y,
      vy: big ? -42 : -32,
      text,
      color,
      big,
      life: big ? 1.25 : 0.95,
      maxLife: big ? 1.25 : 0.95
    });
  }

  // ===================== GAME FLOW =====================
  function startNewGame() {
    Audio.ensureContext();
    const spec = CFG.AIRCRAFT[state.selectedAircraftIndex];
    state.mode = 'playing';
    state.player = E.createPlayer(spec, W, H);
    state.enemies = [];
    state.bullets = [];
    state.bombs = [];
    state.pickups = [];
    state.particles = [];
    state.floatingTexts = [];
    state.wave = 1;
    state.score = 0;
    state.comboCount = 0;
    state.comboTimer = 0;
    state.maxCombo = 1;
    state.kills = 0;
    state.killsByType = { recon: 0, fighter: 0, bomber: 0, ace: 0 };
    state.rollDodges = 0;
    state.cityIntegrity = CFG.WORLD.initialCityIntegrity;
    state.playTime = 0;
    state.deathTimer = 0;
    state.cameraShake = 0;
    state.damageFlash = 0;
    state.dodgeFlash = 0;
    state.greenFlash = 0;
    state.targetSkyMood = 0;
    state.cameraLookX = 0;
    state.lastDodgeAwardTime = -10;
    state.lastAnnounceKey = null;
    state.lastAnnounceParams = null;
    state.lastAnnounceRaw = null;
    state.lastRadioKey = 'hudRadioDefault';
    state.lastRadioParams = null;
    state.lastRadioRaw = I18N.t('hudRadioDefault');

    hudPlaneName.textContent = spec.name.toUpperCase();
    hudPlaneSub.textContent = I18N.t('hudPlaneSub', { code: spec.code });
    hudControlsHint.classList.remove('dimmed');

    screenMenu.classList.add('hidden');
    screenPause.classList.add('hidden');
    screenGameover.classList.add('hidden');
    hud.classList.remove('hidden');
    hudBossWrap.classList.add('hidden');

    Audio.startEngine();
    startWave(1);
    updateHUD();
  }

  function startWave(waveNum) {
    state.wave = waveNum;
    const def = CFG.getWaveDef(waveNum);
    state.waveDef = def;
    state.targetSkyMood = def.skyMood;
    state.waveQueue = def.spawns.slice();
    state.spawnTimer = 0.75;
    state.waveCooldown = 0;
    state.waveClearedThisTick = false;

    hudWaveLabel.textContent = I18N.t('hudWave', { n: waveNum });
    hudWaveTitle.textContent = def.title;

    state.lastAnnounceKey = { kicker: 'combat.waveMission', isWaveTitle: true, isWaveSub: true };
    state.lastAnnounceParams = { n: waveNum };
    state.lastAnnounceRaw = null;
    announceKicker.textContent = I18N.t('combat.waveMission', { n: waveNum });
    announceTitle.textContent = def.title.toUpperCase();
    announceSub.textContent = def.subtitle;
    hudAnnouncement.classList.remove('hidden');
    state.announceTimer = 2.7;
    const radioKey = waveNum <= 4
      ? `waves.${waveNum}.radio`
      : (waveNum % 3 === 1 ? 'waves.endlessAce.radio' : 'waves.endlessNormal.radio');
    showRadio(radioKey, 5.0, true, { n: waveNum });
  }

  function completeWave() {
    if (state.waveClearedThisTick) return;
    state.waveClearedThisTick = true;

    const waveBonus = 200 + state.wave * 50;
    state.score += waveBonus;
    const p = state.player;
    if (p && !p.isDead) {
      const heal = Math.min(p.maxHp - p.hp, 16);
      p.hp += heal;
      const cityHeal = Math.min(100 - state.cityIntegrity, 8);
      state.cityIntegrity += cityHeal;
      const pickType = p.hp < p.maxHp * 0.72 ? 'repair' : (state.cityIntegrity < 70 ? 'city' : 'overdrive');
      state.pickups.push(E.createPickup(clamp(p.x + p.facing * 140, 80, W - 80), H * 0.28, pickType));
      addFloatingText(p.x, p.y - 28, I18N.t('combat.waveClearedFloat', { pts: waveBonus }), '#efc66e', true);
    }

    state.lastAnnounceKey = { kicker: 'combat.waveClearedTag', title: 'combat.waveClearedTitle', sub: 'combat.waveClearedSub' };
    state.lastAnnounceParams = { n: state.wave, pts: waveBonus };
    state.lastAnnounceRaw = null;
    announceKicker.textContent = I18N.t('combat.waveClearedTag');
    announceTitle.textContent = I18N.t('combat.waveClearedTitle', { n: state.wave });
    announceSub.textContent = I18N.t('combat.waveClearedSub', { pts: waveBonus });
    hudAnnouncement.classList.remove('hidden');
    state.announceTimer = 2.4;
    showRadio('combat.radioWaveCleared', 3.8, true);
    state.waveCooldown = 2.4;
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      screenPause.classList.remove('hidden');
      Audio.stopEngine();
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      screenPause.classList.add('hidden');
      Audio.ensureContext();
      Audio.startEngine();
    }
  }

  function returnToMenu() {
    state.mode = 'menu';
    screenPause.classList.add('hidden');
    screenGameover.classList.add('hidden');
    hud.classList.add('hidden');
    screenMenu.classList.remove('hidden');
    Audio.stopEngine();
    state.menuPlane = E.createPlayer(CFG.AIRCRAFT[state.selectedAircraftIndex], W, H);
    state.menuPlane.x = W * 0.72;
    state.menuPlane.y = H * 0.34;
    menuHighscoreEl.textContent = I18N.t('highscoreLabel', {
      score: state.highscore.toLocaleString(I18N.getLocale())
    });
  }

  function renderGameOverText() {
    const loc = I18N.getLocale();
    if (state.deathReason === 'city') {
      reportKicker.textContent = I18N.t('reportKickerCity');
      reportTitle.textContent = I18N.t('reportTitleCity');
    } else {
      reportKicker.textContent = I18N.t('reportKickerPlayer');
      reportTitle.textContent = I18N.t('reportTitlePlayer');
    }

    reportRank.textContent = I18N.t('reportRank', { rank: CFG.getRank(state.score).toUpperCase() });
    repScore.textContent = state.score.toLocaleString(loc);
    repWave.textContent = String(state.wave);
    repKills.textContent = String(state.kills);
    repCombo.textContent = `x${state.maxCombo}`;
    reportSummary.textContent = I18N.t('reportSummary', {
      dodges: state.rollDodges,
      city: Math.round(state.cityIntegrity),
      recon: state.killsByType.recon,
      fighter: state.killsByType.fighter,
      bomber: state.killsByType.bomber,
      ace: state.killsByType.ace
    });
  }

  function endMission(reason) {
    state.mode = 'gameover';
    state.deathReason = reason;
    Audio.stopEngine();
    hud.classList.add('hidden');
    screenGameover.classList.remove('hidden');

    const isNewRecord = state.score > state.highscore;
    if (isNewRecord) {
      state.highscore = state.score;
      saveHighscore(state.highscore);
    }

    renderGameOverText();
    reportRecordBadge.classList.toggle('hidden', !isNewRecord);
  }

  // ===================== KILL & COMBAT LOGIC =====================
  function destroyEnemy(enemy) {
    const large = enemy.type === 'bomber' || enemy.type === 'ace';
    E.spawnExplosion(state.particles, enemy.x, enemy.y, large);
    Audio.playExplosion(large);
    state.cameraShake = Math.min(18, state.cameraShake + (large ? 12 : 7));

    state.kills++;
    state.killsByType[enemy.type] = (state.killsByType[enemy.type] || 0) + 1;

    state.comboCount++;
    state.comboTimer = CFG.WORLD.comboWindow;
    const mult = Math.min(CFG.WORLD.maxComboMult, state.comboCount);
    if (mult > state.maxCombo) state.maxCombo = mult;

    let gained = enemy.spec.score * mult;
    let extraText = '';

    if (enemy.type === 'bomber' && enemy.bombsLeft > 0) {
      const protBonus = 150;
      gained += protBonus;
      extraText = I18N.t('combat.floatCitySaved', { pts: protBonus });
      state.cityIntegrity = Math.min(100, state.cityIntegrity + 6);
    }

    state.score += gained;
    addFloatingText(
      enemy.x,
      enemy.y - 18,
      `+${gained}${mult > 1 ? ` (x${mult})` : ''}`,
      mult >= 3 ? '#ffe082' : '#f7d17a',
      true
    );

    if (mult === 3 || mult === 5) {
      const praise = CFG.getComboPraise(mult - 2);
      addFloatingText(enemy.x, enemy.y - 42, praise, '#ff8b6a', false);
    }
    if (extraText) {
      showRadio(I18N.t('combat.radioBomberKilled', { extra: extraText }), 3.4);
    } else if (enemy.type === 'ace') {
      showRadio(I18N.t('combat.radioAceKilled'), 4.6);
      showAnnouncement(
        I18N.t('combat.radioAceTitle'),
        I18N.t('combat.radioAceSub'),
        I18N.t('combat.floatPointsBelgrade', { pts: gained }),
        2.3
      );
    }

    if (Math.random() < enemy.spec.dropChance) {
      let pickType = 'overdrive';
      if (state.player && state.player.hp < state.player.maxHp * 0.65) pickType = 'repair';
      else if (state.cityIntegrity < 75 && Math.random() < 0.5) pickType = 'city';
      else if (Math.random() < 0.45) pickType = 'repair';
      state.pickups.push(E.createPickup(enemy.x, enemy.y - 12, pickType));
    }
  }

  function damagePlayer(dmg, hitX, hitY) {
    const p = state.player;
    if (!p || p.isDead) return;

    p.hp -= dmg;
    p.hitFlash = 0.16;
    p.invulnTimer = Math.max(p.invulnTimer, 0.32);
    state.damageFlash = Math.min(1, state.damageFlash + 0.85);
    state.cameraShake = Math.min(15, state.cameraShake + 5.5);
    E.spawnExplosion(state.particles, hitX, hitY, false);
    Audio.playPlayerHit();

    if (p.hp <= 0) {
      p.hp = 0;
      p.isDead = true;
      state.mode = 'dying';
      state.deathReason = 'player';
      state.deathTimer = 1.45;
      E.spawnExplosion(state.particles, p.x, p.y, true);
      Audio.playExplosion(true);
      state.cameraShake = 18;
      showRadio(I18N.t('combat.radioPlayerDown'), 3.0);
    } else if (p.hp < p.maxHp * 0.34 && Math.random() < 0.35) {
      showRadio(I18N.t('combat.radioHeavyDamage'), 3.4);
    }
  }

  function updateHUD() {
    const p = state.player;
    if (!p) return;

    const loc = I18N.getLocale();
    const hpPct = clamp((p.hp / p.maxHp) * 100, 0, 100);
    hudHpBar.style.width = `${hpPct}%`;
    hudHpBar.className = 'meter-fill meter-hp' + (hpPct < 33 ? ' danger' : hpPct < 66 ? ' warn' : '');
    hudHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

    const cityPct = clamp(state.cityIntegrity, 0, 100);
    hudCityBar.style.width = `${cityPct}%`;
    hudCityBar.className = 'meter-fill meter-city' + (cityPct < 35 ? ' danger' : cityPct < 65 ? ' warn' : '');
    hudCityText.textContent = `${Math.round(cityPct)}%`;

    const rollReady = p.rollCooldown <= 0 && !p.rolling;
    hudRollBadge.classList.toggle('ready', rollReady);
    const rollPct = clamp((1 - p.rollCooldown / p.spec.rollCooldown) * 100, 0, 100);
    hudRollCd.style.width = `${rollPct}%`;

    const loopReady = p.loopCooldown <= 0 && !p.looping;
    hudLoopBadge.classList.toggle('ready', loopReady);
    const loopPct = clamp((1 - p.loopCooldown / p.spec.loopCooldown) * 100, 0, 100);
    hudLoopCd.style.width = `${loopPct}%`;

    hudScore.textContent = state.score.toLocaleString(loc);
    const mult = Math.min(CFG.WORLD.maxComboMult, state.comboCount);
    if (mult >= 2 && state.comboTimer > 0) {
      hudComboWrap.classList.remove('hidden');
      hudCombo.textContent = `x${mult}`;
    } else {
      hudComboWrap.classList.add('hidden');
    }

    const kmh = Math.round(clamp((p.speed / 4.1), 95, 240));
    const altRatio = 1 - clamp((p.y - H * CFG.WORLD.ceilingRatio) / (H * (CFG.WORLD.groundRatio - CFG.WORLD.ceilingRatio)), 0, 1);
    const meters = Math.round(220 + altRatio * 1180);
    gaugeSpeed.textContent = String(kmh);
    gaugeAlt.textContent = String(meters);
    gaugeKills.textContent = String(state.kills);

    const boss = state.enemies.find((e) => e.spec.isBoss && e.hp > 0);
    if (boss) {
      hudBossWrap.classList.remove('hidden');
      hudBossName.textContent = boss.type === 'ace' ? I18N.t('hudBossName') : boss.spec.name.toUpperCase();
      hudBossBar.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100)}%`;
    } else {
      hudBossWrap.classList.add('hidden');
    }
  }

  // ===================== MAIN UPDATE LOOP =====================
  function updateMenu(dt) {
    state.scrollX += dt * 75;
    state.skyMood += (0.08 - state.skyMood) * dt * 0.5;

    if (!state.menuPlane) {
      state.menuPlane = E.createPlayer(CFG.AIRCRAFT[state.selectedAircraftIndex], W, H);
      state.menuPlane.x = W * 0.72;
      state.menuPlane.y = H * 0.34;
    }

    const mp = state.menuPlane;
    mp.spec = CFG.AIRCRAFT[state.selectedAircraftIndex];
    mp.x = W * 0.72 + Math.sin(state.time * 0.45) * 34;
    mp.y = H * 0.32 + Math.cos(state.time * 0.9) * 28;
    mp.angle = Math.sin(state.time * 0.9) * 0.09;
    mp.facing = 1;
    mp.speed = 280;

    if (!mp.rolling && Math.sin(state.time * 0.65) > 0.992) {
      E.triggerPlayerRoll(mp, state.particles);
    }
    if (mp.rolling) {
      mp.rollTimer -= dt;
      mp.rollPhase = clamp(1 - mp.rollTimer / mp.spec.rollDuration, 0, 1);
      if (mp.rollTimer <= 0) {
        mp.rolling = false;
        mp.rollPhase = 0;
      }
    }

    mp.smokeTimer -= dt;
    if (mp.smokeTimer <= 0) {
      mp.smokeTimer = 0.12;
      E.spawnParticle(state.particles, {
        kind: 'smoke',
        x: mp.x - 26,
        y: mp.y,
        vx: -28,
        vy: -3,
        size: 2.8,
        color: 'rgba(255,250,240,0.45)',
        life: 0.4
      });
    }
    E.updateParticles(state.particles, dt);
  }

  function buildInputState() {
    let hx = 0;
    let vy = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) hx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) hx += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) vy -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) vy += 1;

    const mouseTarget = state.controlMode === 'mouse' && mouse.active ? { x: mouse.x, y: mouse.y } : null;
    const fire = keys.has('Space') || keys.has('KeyJ') || (state.controlMode === 'mouse' && mouse.leftDown);
    const wantRoll = wantRollQueued;
    const wantLoop = wantLoopQueued;
    wantRollQueued = false;
    wantLoopQueued = false;

    return { hx, vy, fire, wantRoll, wantLoop, mouseTarget };
  }

  function updateGameplay(dt) {
    const p = state.player;
    state.playTime += dt;

    if (state.playTime > 8) {
      hudControlsHint.classList.add('dimmed');
    }

    state.cameraShake = Math.max(0, state.cameraShake - dt * 28);
    state.damageFlash = Math.max(0, state.damageFlash - dt * 2.4);
    state.dodgeFlash = Math.max(0, state.dodgeFlash - dt * 2.8);
    state.greenFlash = Math.max(0, state.greenFlash - dt * 2.2);
    state.skyMood += (state.targetSkyMood - state.skyMood) * dt * 0.6;

    if (state.radioTimer > 0) {
      state.radioTimer -= dt;
      if (state.radioTimer <= 0) hudRadioBox.classList.remove('flash');
    }
    if (state.announceTimer > 0) {
      state.announceTimer -= dt;
      if (state.announceTimer <= 0) hudAnnouncement.classList.add('hidden');
    }
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.comboCount = 0;
      }
    }

    const input = buildInputState();
    if (state.mode === 'playing' && !p.isDead) {
      E.updatePlayer(p, dt, input, W, H, state.particles);
      if (input.fire) {
        E.firePlayerMG(p, state.bullets, state.particles);
      }
      const speedRatio = clamp(p.speed / (p.spec.maxSpeed * 1.1), 0.2, 1.4);
      Audio.updateEngine(speedRatio, p.vy < -45, p.hp < p.maxHp * 0.35, p.rolling || p.looping);
    } else if (state.mode === 'dying') {
      state.deathTimer -= dt;
      p.angle += p.facing * 1.8 * dt;
      p.x += p.facing * 95 * dt;
      p.y += 185 * dt;
      p.smokeTimer -= dt;
      if (p.smokeTimer <= 0) {
        p.smokeTimer = 0.04;
        E.spawnParticle(state.particles, {
          kind: 'smoke',
          x: p.x,
          y: p.y,
          vx: -p.facing * 20,
          vy: -14,
          size: 10,
          color: '#24272e',
          life: 0.75
        });
      }
      if (state.deathTimer <= 0) {
        endMission(state.deathReason);
        return;
      }
    }

    state.scrollX += (p.isDead ? 65 : p.facing * (p.speed * 0.22)) * dt;
    const desiredLookX = p.isDead ? 0 : p.facing * 44;
    state.cameraLookX += (desiredLookX - state.cameraLookX) * Math.min(1, dt * 3.5);

    if (state.mode === 'playing') {
      if (state.waveCooldown > 0) {
        state.waveCooldown -= dt;
        if (state.waveCooldown <= 0) {
          state.waveCooldown = 0;
          startWave(state.wave + 1);
        }
      } else if (state.waveClearedThisTick) {
        startWave(state.wave + 1);
      } else if (state.waveQueue.length > 0) {
        state.spawnTimer -= dt;
        if (state.spawnTimer <= 0) {
          const nextType = state.waveQueue.shift();
          const enemy = E.createEnemy(nextType, state.wave, W, H, p);
          state.enemies.push(enemy);
          if (nextType === 'bomber') {
            showRadio(I18N.t('combat.radioBomberSpawn'), 3.4);
          } else if (nextType === 'ace') {
            showRadio(I18N.t('combat.radioAceSpawn'), 3.8);
          }
          state.spawnTimer = state.waveDef.spawnInterval * (0.85 + Math.random() * 0.3);
        }
      } else if (state.enemies.length === 0) {
        completeWave();
      }
    }

    const playerNoseAngle = p.facing === 1 ? p.angle : Math.PI - p.angle;
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const enemy = state.enemies[i];
      E.updateEnemy(enemy, dt, p, W, H, state.bullets, state.bombs, state.wave, state.particles);

      const dx = enemy.x - p.x;
      const dy = enemy.y - p.y;
      const dist = Math.hypot(dx, dy);
      const angToE = Math.atan2(dy, dx);
      const angDiff = Math.abs(E.normalizeAngle(angToE - playerNoseAngle));
      enemy.inPlayerSight = !p.isDead && dist < 560 && angDiff < 0.36;

      if (enemy.type === 'bomber' && ((enemy.facing === 1 && enemy.x > W + 95) || (enemy.facing === -1 && enemy.x < -95))) {
        state.enemies.splice(i, 1);
      }
    }

    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.life <= 0 || b.x < -40 || b.x > W + 40 || b.y < -40 || b.y > H + 40) {
        state.bullets.splice(i, 1);
        continue;
      }

      if (!b.isEnemy) {
        let hit = false;
        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const enemy = state.enemies[j];
          const hitRadius = (enemy.type === 'bomber' ? 30 : 24) * enemy.spec.scale;
          const dist = Math.hypot(b.x - enemy.x, b.y - enemy.y);
          if (dist < hitRadius) {
            hit = true;
            enemy.hp -= b.damage;
            enemy.hitFlash = 0.09;
            E.spawnParticle(state.particles, {
              kind: 'spark',
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 120,
              vy: (Math.random() - 0.5) * 120,
              size: 4,
              color: '#ffe17d',
              life: 0.18
            });
            Audio.playHit();
            if (enemy.hp <= 0) {
              destroyEnemy(enemy);
              state.enemies.splice(j, 1);
            } else if (enemy.type !== 'bomber' && Math.random() < 0.25) {
              enemy.evadeTimer = 0.7;
            }
            break;
          }
        }
        if (hit) state.bullets.splice(i, 1);
      } else if (!p.isDead) {
        const dist = Math.hypot(b.x - p.x, b.y - p.y);
        if (dist < 22) {
          state.bullets.splice(i, 1);
          if (p.invulnTimer > 0) {
            if ((p.rolling || p.looping) && state.playTime - state.lastDodgeAwardTime > 0.35) {
              state.lastDodgeAwardTime = state.playTime;
              state.rollDodges++;
              state.score += 50;
              state.dodgeFlash = 1.0;
              addFloatingText(p.x, p.y - 22, I18N.t('combat.floatDodge'), '#efc66e', false);
              Audio.playDodge();
            }
          } else {
            damagePlayer(b.damage, b.x, b.y);
          }
        }
      }
    }

    const groundImpactY = H * CFG.WORLD.groundRatio + 12;
    for (let i = state.bombs.length - 1; i >= 0; i--) {
      const bomb = state.bombs[i];
      bomb.vy += bomb.gravity * dt;
      bomb.x += bomb.vx * dt;
      bomb.y += bomb.vy * dt;
      bomb.spin += dt * 3.2;
      bomb.life -= dt;

      if (bomb.y >= groundImpactY || bomb.life <= 0) {
        state.bombs.splice(i, 1);
        E.spawnExplosion(state.particles, bomb.x, groundImpactY, true);
        Audio.playBombImpact();
        state.cameraShake = Math.min(22, state.cameraShake + 13);
        if (state.mode === 'playing') {
          state.cityIntegrity = Math.max(0, state.cityIntegrity - CFG.WORLD.bombCityDamage);
          addFloatingText(bomb.x, groundImpactY - 32, I18N.t('combat.floatBombHit', { dmg: CFG.WORLD.bombCityDamage }), '#ff6b5a', true);
          showRadio(I18N.t('combat.radioBombImpact'), 3.8);
          if (state.cityIntegrity <= 0) {
            state.deathReason = 'city';
            p.isDead = true;
            state.mode = 'dying';
            state.deathTimer = 1.2;
            E.spawnExplosion(state.particles, p.x, p.y, true);
          }
        }
      }
    }

    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const pick = state.pickups[i];
      E.updatePickup(pick, dt, W, H);
      if (pick.life <= 0) {
        state.pickups.splice(i, 1);
        continue;
      }
      if (!p.isDead && Math.hypot(pick.x - p.x, pick.y - p.y) < 46) {
        state.pickups.splice(i, 1);
        Audio.playPickup();
        state.greenFlash = 0.8;
        if (pick.type === 'repair') {
          const healed = Math.min(p.maxHp - p.hp, 36);
          p.hp += healed;
          addFloatingText(p.x, p.y - 26, I18N.t('combat.floatRepair', { hp: Math.round(healed) }), '#7ae59e', true);
          showRadio(I18N.t('combat.radioRepair'), 2.8);
        } else if (pick.type === 'overdrive') {
          p.overdriveTimer = p.spec.firepowerDuration;
          addFloatingText(p.x, p.y - 26, I18N.t('combat.floatOverdrive'), '#ffe082', true);
          showRadio(I18N.t('combat.radioOverdrive'), 2.8);
        } else {
          const restored = Math.min(100 - state.cityIntegrity, 18);
          state.cityIntegrity += restored;
          state.score += 100;
          addFloatingText(p.x, p.y - 26, I18N.t('combat.floatCityProtect', { pct: Math.round(restored) }), '#7bc0f2', true);
          showRadio(I18N.t('combat.radioCitySave'), 2.8);
        }
      }
    }

    E.updateParticles(state.particles, dt);
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    updateHUD();
  }

  // ===================== RENDER FRAME =====================
  function render() {
    ctx.save();

    let shakeX = 0;
    let shakeY = 0;
    if (state.cameraShake > 0) {
      shakeX = (Math.random() - 0.5) * state.cameraShake * 1.4;
      shakeY = (Math.random() - 0.5) * state.cameraShake * 1.4;
    }

    const activePlane = state.mode === 'menu' ? state.menuPlane : state.player;
    const altRatio = activePlane
      ? 1 - clamp((activePlane.y - H * CFG.WORLD.ceilingRatio) / (H * (CFG.WORLD.groundRatio - CFG.WORLD.ceilingRatio)), 0, 1)
      : 0.55;

    R.drawSky(ctx, W, H, state.time, state.skyMood, state.scrollX, state.scenery);
    R.drawLandscape(ctx, W, H, state.time, state.scrollX, state.skyMood, altRatio);
    R.drawForegroundClouds(ctx, W, H, state.time, state.scrollX, state.scenery);

    ctx.save();
    ctx.translate(-state.cameraLookX + shakeX, shakeY);

    const groundY = H * CFG.WORLD.groundRatio + 12;
    for (const b of state.bombs) {
      ctx.save();
      ctx.strokeStyle = `rgba(214, 57, 57, ${0.45 + 0.35 * Math.sin(state.time * 14)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(b.x, groundY - 2, 22, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (state.mode !== 'menu' && state.player) {
      R.drawWindLines(ctx, W, H, state.player, state.time);
    }

    for (const pick of state.pickups) {
      R.drawPickup(ctx, pick, state.time);
    }
    for (const b of state.bombs) {
      R.drawBomb(ctx, b);
    }
    for (const enemy of state.enemies) {
      R.drawEnemyPlane(ctx, enemy, state.time);
    }
    if (activePlane && (!activePlane.isDead || state.mode === 'dying')) {
      R.drawPlayerPlane(ctx, activePlane, state.time);
    }

    R.drawProjectiles(ctx, state.bullets);
    R.drawParticles(ctx, state.particles);
    R.drawFloatingTexts(ctx, state.floatingTexts);

    ctx.restore();

    R.drawOverlayFeedback(ctx, W, H, state.damageFlash, state.dodgeFlash, state.time);
    if (state.greenFlash > 0) {
      ctx.strokeStyle = `rgba(104, 194, 130, ${state.greenFlash * 0.55})`;
      ctx.lineWidth = 5;
      ctx.strokeRect(3, 3, W - 6, H - 6);
    }

    ctx.restore();
  }

  let lastTs = performance.now();
  function frame(ts) {
    const rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    const dt = Math.min(0.034, Math.max(0.001, rawDt));

    if (state.mode !== 'paused') {
      state.time += dt;
    }

    if (state.mode === 'menu') {
      updateMenu(dt);
    } else if (state.mode === 'playing' || state.mode === 'dying') {
      updateGameplay(dt);
    }

    render();
    requestAnimationFrame(frame);
  }

  // ===================== EVENT LISTENERS =====================
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'KeyM' && !e.repeat) {
      Audio.setMuted(!Audio.isMuted());
      updateSoundButtons();
      return;
    }

    if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) {
      if (state.mode === 'playing' || state.mode === 'paused') {
        togglePause();
      }
      return;
    }

    if (e.code === 'Enter' && !e.repeat) {
      if (state.mode === 'menu') {
        startNewGame();
      } else if (state.mode === 'gameover') {
        startNewGame();
      } else if (state.mode === 'paused') {
        togglePause();
      }
      return;
    }

    if (state.mode === 'playing') {
      keys.add(e.code);
      if (!e.repeat) {
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') {
          wantRollQueued = true;
        } else if (e.code === 'KeyE' || e.code === 'KeyL') {
          wantLoopQueued = true;
        }
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
    mouse.leftDown = false;
    if (state.mode === 'playing') {
      togglePause();
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'playing') return;
    Audio.ensureContext();
    if (e.button === 0) mouse.leftDown = true;
    if (e.button === 2) wantRollQueued = true;
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.leftDown = false;
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  // Language switch buttons (Menu & Pause)
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Audio.ensureContext();
      Audio.playUiClick();
      I18N.setLang(btn.getAttribute('data-lang-btn'));
    });
  });

  I18N.onChange((newLang) => {
    state.lang = newLang;
    if (state.waveDef) {
      state.waveDef = CFG.getWaveDef(state.wave);
    }
    refreshLanguageUI();
  });

  btnStart.addEventListener('click', () => {
    Audio.playUiClick();
    startNewGame();
  });

  btnControlMode.addEventListener('click', () => {
    Audio.ensureContext();
    Audio.playUiClick();
    setControlMode(state.controlMode === 'keyboard' ? 'mouse' : 'keyboard');
  });

  btnSoundToggle.addEventListener('click', () => {
    Audio.ensureContext();
    Audio.setMuted(!Audio.isMuted());
    Audio.playUiClick();
    updateSoundButtons();
  });

  btnMute.addEventListener('click', () => {
    Audio.setMuted(!Audio.isMuted());
    updateSoundButtons();
  });

  btnPause.addEventListener('click', () => {
    Audio.playUiClick();
    togglePause();
  });

  btnResume.addEventListener('click', () => {
    Audio.playUiClick();
    togglePause();
  });

  btnPauseSound.addEventListener('click', () => {
    Audio.setMuted(!Audio.isMuted());
    Audio.playUiClick();
    updateSoundButtons();
  });

  btnPauseMenu.addEventListener('click', () => {
    Audio.playUiClick();
    returnToMenu();
  });

  btnRestart.addEventListener('click', () => {
    Audio.playUiClick();
    startNewGame();
  });

  btnGameoverMenu.addEventListener('click', () => {
    Audio.playUiClick();
    returnToMenu();
  });

  window.__ZMAJ_GAME__ = state;

  // Initialize Hangar in default language (Serbian!)
  I18N.applyDom(document);
  refreshLanguageUI();
  state.menuPlane = E.createPlayer(CFG.AIRCRAFT[0], W, H);
  state.menuPlane.x = W * 0.72;
  state.menuPlane.y = H * 0.34;
  requestAnimationFrame(frame);
})();
