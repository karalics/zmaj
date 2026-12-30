window.ZmajEntities = (() => {
  const CFG = window.ZMAJ_CONFIG;
  const Audio = window.ZmajAudio;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function createPlayer(spec, w, h) {
    return {
      spec,
      x: w * 0.27,
      y: h * 0.44,
      vx: spec.cruiseSpeed,
      vy: 0,
      speed: spec.cruiseSpeed,
      facing: 1,
      targetFacing: 1,
      angle: 0,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      turning: false,
      turnProgress: 0,
      turnDirY: 0,
      rolling: false,
      rollTimer: 0,
      rollPhase: 0,
      rollCooldown: 0,
      looping: false,
      loopTimer: 0,
      loopPhase: 0,
      loopCooldown: 0,
      loopRadius: 100,
      loopStartX: 0,
      loopStartY: 0,
      loopDriftX: 0,
      overdriveTimer: 0,
      fireCooldown: 0,
      muzzleFlash: 0,
      hitFlash: 0,
      invulnTimer: 1.0,
      smokeTimer: 0,
      wingTrailTimer: 0,
      isDead: false
    };
  }

  function spawnParticle(particles, cfg) {
    particles.push({
      kind: cfg.kind || 'smoke',
      x: cfg.x,
      y: cfg.y,
      vx: cfg.vx || 0,
      vy: cfg.vy || 0,
      size: cfg.size || 4,
      color: cfg.color || '#555',
      alpha: cfg.alpha ?? 1,
      life: cfg.life || 0.5,
      maxLife: cfg.life || 0.5,
      angle: cfg.angle || 0,
      spin: cfg.spin || 0,
      gravity: cfg.gravity || 0
    });
  }

  function spawnExplosion(particles, x, y, large) {
    const count = large ? 28 : 16;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (large ? 65 : 40) + Math.random() * (large ? 210 : 135);
      const isFire = i < count * 0.55;
      spawnParticle(particles, {
        kind: isFire ? 'dot' : 'smoke',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: isFire ? (large ? 7 + Math.random() * 8 : 4 + Math.random() * 5) : (large ? 12 + Math.random() * 12 : 8 + Math.random() * 7),
        color: isFire
          ? (Math.random() < 0.5 ? '#ffcf5c' : '#eb5e28')
          : (Math.random() < 0.5 ? '#2a2e35' : '#4c5058'),
        alpha: isFire ? 0.95 : 0.78,
        life: isFire ? (large ? 0.38 + Math.random() * 0.25 : 0.26 + Math.random() * 0.2) : (large ? 0.9 + Math.random() * 0.55 : 0.55 + Math.random() * 0.35)
      });
    }
    // Wood/canvas debris splinters
    for (let i = 0; i < (large ? 10 : 6); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 170;
      spawnParticle(particles, {
        kind: 'debris',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 4 + Math.random() * 5,
        color: Math.random() < 0.5 ? '#c9b083' : '#3b2d22',
        life: 0.7 + Math.random() * 0.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 12,
        gravity: 320
      });
    }
    // Shockwave ring
    spawnParticle(particles, {
      kind: 'ring',
      x,
      y,
      vx: 0,
      vy: 0,
      size: large ? 18 : 11,
      color: '#ffd27d',
      life: large ? 0.36 : 0.25
    });
  }

  function triggerPlayerRoll(player, particles) {
    if (player.isDead || player.rolling || player.looping || player.turning || player.rollCooldown > 0) {
      return false;
    }
    player.rolling = true;
    player.rollTimer = player.spec.rollDuration;
    player.rollPhase = 0;
    player.rollCooldown = player.spec.rollCooldown;
    player.invulnTimer = Math.max(player.invulnTimer, player.spec.rollDuration + 0.1);
    player.speed = Math.min(player.spec.maxSpeed * 1.14, player.speed + 105);
    // Subtle corkscrew wingtip vapor puffs
    spawnParticle(particles, {
      kind: 'smoke',
      x: player.x - player.facing * 10,
      y: player.y - 10,
      vx: -player.facing * 40,
      vy: -15,
      size: 5,
      color: 'rgba(255,250,240,0.8)',
      life: 0.35
    });
    Audio.playRoll();
    return true;
  }

  function triggerPlayerLoop(player, w, h, particles) {
    if (player.isDead || player.rolling || player.looping || player.turning || player.loopCooldown > 0) {
      return false;
    }
    const minY = h * CFG.WORLD.ceilingRatio + 30;
    const maxY = h * CFG.WORLD.groundRatio - 34;
    const R = clamp(h * 0.165, 66, 112);
    // Keep loop comfortably inside sky band
    let startY = player.y;
    if (startY - R * 2 < minY) {
      startY = minY + R * 2 + 8;
    }
    if (startY > maxY) startY = maxY;
    let startX = clamp(player.x, R + 60, w - R - 60);

    player.looping = true;
    player.loopTimer = player.spec.loopDuration;
    player.loopPhase = 0;
    player.loopCooldown = player.spec.loopCooldown;
    player.loopRadius = R;
    player.loopStartX = startX;
    player.loopStartY = startY;
    player.loopDriftX = player.facing * R * 1.15;
    player.invulnTimer = Math.max(player.invulnTimer, player.spec.loopDuration + 0.15);
    player.wingTrailTimer = 0;
    Audio.playLoop();
    return true;
  }

  function updatePlayer(player, dt, input, w, h, particles) {
    if (player.isDead) return;

    const spec = player.spec;
    const ceilingY = h * CFG.WORLD.ceilingRatio + 18;
    const groundY = h * CFG.WORLD.groundRatio - 18;

    if (player.rollCooldown > 0) player.rollCooldown = Math.max(0, player.rollCooldown - dt);
    if (player.loopCooldown > 0) player.loopCooldown = Math.max(0, player.loopCooldown - dt);
    if (player.overdriveTimer > 0) player.overdriveTimer = Math.max(0, player.overdriveTimer - dt);
    if (player.fireCooldown > 0) player.fireCooldown = Math.max(0, player.fireCooldown - dt);
    if (player.muzzleFlash > 0) player.muzzleFlash = Math.max(0, player.muzzleFlash - dt);
    if (player.hitFlash > 0) player.hitFlash = Math.max(0, player.hitFlash - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

    // --- LOOPING MANEUVER (Full 360° vertical loop-the-loop!) ---
    if (player.looping) {
      player.loopTimer -= dt;
      const total = spec.loopDuration;
      const progress = clamp(1 - player.loopTimer / total, 0, 1);
      const a = progress * Math.PI * 2;
      const R = player.loopRadius;

      const cx = player.loopStartX + player.loopDriftX * progress;
      const cy = player.loopStartY - R;

      player.x = clamp(cx + player.facing * R * Math.sin(a), 42, w - 42);
      player.y = clamp(cy + R * Math.cos(a), ceilingY - 6, groundY);
      player.angle = normalizeAngle(-player.facing * a);
      player.vx = player.facing * (spec.cruiseSpeed * 1.12);
      player.vy = -player.facing * R * Math.sin(a) * (Math.PI * 2 / total);
      player.speed = Math.hypot(player.vx, player.vy);

      // White aerobatic wingtip smoke ribbon!
      player.wingTrailTimer -= dt;
      if (player.wingTrailTimer <= 0) {
        player.wingTrailTimer = 0.025;
        spawnParticle(particles, {
          kind: 'smoke',
          x: player.x,
          y: player.y,
          vx: -player.vx * 0.08,
          vy: 4,
          size: 4.8,
          color: 'rgba(255, 251, 242, 0.85)',
          life: 0.65
        });
      }

      if (player.loopTimer <= 0) {
        player.looping = false;
        player.loopPhase = 0;
        player.angle = 0;
        player.vy = -30; // Crisp energetic pull-out
        player.speed = spec.cruiseSpeed * 1.15;
      }
      return;
    }

    // --- BARREL ROLL MANEUVER ---
    if (player.rolling) {
      player.rollTimer -= dt;
      player.rollPhase = clamp(1 - player.rollTimer / spec.rollDuration, 0, 1);
      // Graceful slight arc upward/forward during roll
      const rollSin = Math.sin(player.rollPhase * Math.PI * 2);
      player.x += player.facing * Math.max(player.speed, spec.cruiseSpeed * 1.2) * dt;
      player.y = clamp(player.y + (rollSin * 48 - player.vy * 0.2) * dt, ceilingY, groundY);
      player.angle = clamp(player.angle * 0.85 + (rollSin * 0.16), -0.7, 0.7);

      if (player.rollTimer <= 0) {
        player.rolling = false;
        player.rollPhase = 0;
      }
    }

    // --- STEERING & TURN-AROUND ---
    const wantRoll = input.wantRoll;
    const wantLoop = input.wantLoop;
    if (wantRoll) triggerPlayerRoll(player, particles);
    if (wantLoop) triggerPlayerLoop(player, w, h, particles);
    if (player.looping) return;

    let hx = input.hx;
    let vyInput = input.vy;
    let mouseTarget = input.mouseTarget;

    if (mouseTarget) {
      // Mouse-steer mode: fly smoothly toward cursor X/Y and face travel direction
      const dx = mouseTarget.x - player.x;
      const dy = mouseTarget.y - player.y;
      if (Math.abs(dx) > 22) hx = dx > 0 ? 1 : -1;
      vyInput = clamp(dy / 110, -1, 1);
    }

    if (!player.rolling) {
      if (hx !== 0 && Math.sign(hx) !== player.targetFacing && !player.turning) {
        player.turning = true;
        player.turnProgress = 0;
        player.targetFacing = Math.sign(hx);
        player.turnDirY = vyInput < -0.2 ? -1 : vyInput > 0.2 ? 1 : 0;
      }

      if (player.turning) {
        const turnSpeed = 3.6 * spec.turnBoost;
        player.turnProgress += dt * turnSpeed;
        const arc = Math.sin(player.turnProgress * Math.PI);
        // Classic biplane climbing wingover or diving Split-S turnaround!
        const turnLift = player.turnDirY === 0 ? -0.75 : player.turnDirY * 0.9;
        player.y = clamp(player.y + turnLift * arc * 155 * dt, ceilingY, groundY);
        player.speed = spec.cruiseSpeed * 0.94;

        if (player.turnProgress >= 0.5 && player.facing !== player.targetFacing) {
          player.facing = player.targetFacing;
        }
        const bankTilt = -player.facing * (player.turnDirY === 1 ? 0.55 : -0.42) * arc;
        player.angle += (bankTilt - player.angle) * Math.min(1, dt * 14);

        if (player.turnProgress >= 1) {
          player.turning = false;
          player.turnProgress = 0;
          player.facing = player.targetFacing;
          player.speed = spec.cruiseSpeed * 1.06;
        }
      } else {
        // Normal Doppeldecker flight physics (climb, dive, energy trade!)
        const maxPitchUp = -0.64;
        const maxPitchDown = 0.64;
        let desiredPitch = 0;
        let targetVy = 0;
        let targetSpeed = spec.cruiseSpeed;

        if (vyInput < -0.05) {
          // Climbing: nose pitches up, crisp climb, slight energy bleed
          const climbAmt = clamp(-vyInput, 0, 1);
          desiredPitch = maxPitchUp * climbAmt;
          targetVy = -(185 + 195 * climbAmt) * (spec.climbAccel / 940);
          targetSpeed = spec.cruiseSpeed * (1 - 0.16 * climbAmt);
        } else if (vyInput > 0.05) {
          // Diving: nose pitches down, gravity builds speed!
          const diveAmt = clamp(vyInput, 0, 1);
          desiredPitch = maxPitchDown * diveAmt;
          targetVy = (205 + 215 * diveAmt) * (spec.gravityAccel / 620);
          targetSpeed = Math.min(spec.maxSpeed * 1.16, spec.cruiseSpeed + (spec.maxSpeed - spec.cruiseSpeed) * (0.65 + 0.5 * diveAmt));
        } else {
          // Gentle auto-leveling toward horizon
          desiredPitch = 0;
          targetVy = clamp(player.vy * 0.84, -45, 45);
          targetSpeed = spec.cruiseSpeed;
        }

        player.angle += (desiredPitch - player.angle) * Math.min(1, dt * 8.5);
        player.vy += (targetVy - player.vy) * Math.min(1, dt * 7.5);
        player.speed += (targetSpeed - player.speed) * Math.min(1, dt * 4.5);
        player.speed = clamp(player.speed, spec.cruiseSpeed * 0.74, spec.maxSpeed * 1.16);

        player.x += player.facing * player.speed * dt;
        player.y += player.vy * dt;
      }
    }

    // Smooth altitude boundaries (service ceiling & rooftops over Belgrade/Zemun)
    if (player.y < ceilingY) {
      player.y = ceilingY;
      if (player.vy < 0) player.vy *= 0.2;
    } else if (player.y > groundY) {
      player.y = groundY;
      if (player.vy > 0) player.vy *= 0.2;
    }

    // Soft horizontal bounds so player stays framed nicely in the dogfight arena
    const padL = 46;
    const padR = 46;
    if (player.x < padL) {
      player.x = padL;
      if (player.facing === -1) {
        player.turning = true;
        player.turnProgress = 0;
        player.targetFacing = 1;
        player.turnDirY = -1;
      }
    } else if (player.x > w - padR) {
      player.x = w - padR;
      if (player.facing === 1) {
        player.turning = true;
        player.turnProgress = 0;
        player.targetFacing = -1;
        player.turnDirY = -1;
      }
    }

    // --- EXHAUST SMOKE & WINGTIP VAPOR ---
    player.smokeTimer -= dt;
    const hpRatio = player.hp / player.maxHp;
    if (player.smokeTimer <= 0) {
      player.smokeTimer = hpRatio < 0.35 ? 0.045 : hpRatio < 0.65 ? 0.08 : 0.11;
      const noseOffsetX = -player.facing * 24;
      const smokeX = player.x + Math.cos(player.angle) * noseOffsetX * player.facing;
      const smokeY = player.y - 2 + Math.sin(player.angle) * noseOffsetX;
      if (hpRatio < 0.65) {
        const dark = hpRatio < 0.35 ? '#22252b' : '#585b60';
        spawnParticle(particles, {
          kind: 'smoke',
          x: smokeX,
          y: smokeY,
          vx: -player.facing * 28 + (Math.random() - 0.5) * 16,
          vy: -12 + (Math.random() - 0.5) * 12,
          size: hpRatio < 0.35 ? 7.5 : 5.2,
          color: dark,
          alpha: 0.72,
          life: hpRatio < 0.35 ? 0.72 : 0.45
        });
        if (hpRatio < 0.35 && Math.random() < 0.45) {
          spawnParticle(particles, {
            kind: 'dot',
            x: smokeX + player.facing * 12,
            y: smokeY,
            vx: -player.facing * 35,
            vy: 20,
            size: 4.5,
            color: '#f28c28',
            life: 0.22
          });
        }
      } else {
        // Crisp light inline-engine exhaust puff
        spawnParticle(particles, {
          kind: 'smoke',
          x: smokeX,
          y: smokeY,
          vx: -player.facing * 22,
          vy: -6,
          size: 2.6,
          color: 'rgba(245, 240, 230, 0.42)',
          life: 0.26
        });
      }
    }

    // Wingtip condensation trails on high-speed dives / rolls / loops
    if (player.speed > spec.maxSpeed * 1.02 || player.rolling) {
      player.wingTrailTimer -= dt;
      if (player.wingTrailTimer <= 0) {
        player.wingTrailTimer = 0.04;
        spawnParticle(particles, {
          kind: 'smoke',
          x: player.x - player.facing * 12,
          y: player.y - 11,
          vx: -player.facing * 15,
          vy: -4,
          size: 3.2,
          color: 'rgba(255, 250, 240, 0.65)',
          life: 0.32
        });
      }
    }
  }

  function firePlayerMG(player, bullets, particles) {
    if (player.fireCooldown > 0 || player.isDead || player.looping) return false;
    const overdrive = player.overdriveTimer > 0;
    const rate = player.spec.fireRate * (overdrive ? 1.55 : 1.0);
    player.fireCooldown = 1 / rate;
    player.muzzleFlash = 0.055;

    const dirX = Math.cos(player.angle) * player.facing;
    const dirY = Math.sin(player.angle);
    const spread = (Math.random() - 0.5) * player.spec.spread * (overdrive ? 1.25 : 1);
    const shotAngle = Math.atan2(dirY, dirX) + spread;
    const mx = player.x + Math.cos(shotAngle) * 34;
    const my = player.y + Math.sin(shotAngle) * 34 - 2;

    bullets.push({
      x: mx,
      y: my,
      vx: Math.cos(shotAngle) * player.spec.bulletSpeed + player.facing * 95,
      vy: Math.sin(shotAngle) * player.spec.bulletSpeed + player.vy * 0.25,
      damage: player.spec.bulletDamage * (overdrive ? 1.32 : 1.0),
      isEnemy: false,
      overdrive,
      life: 1.05
    });

    // Ejected brass shell casing
    spawnParticle(particles, {
      kind: 'spark',
      x: player.x - player.facing * 3,
      y: player.y + 2,
      vx: -player.facing * (45 + Math.random() * 40),
      vy: 45 + Math.random() * 35,
      size: 3,
      color: '#efc66e',
      life: 0.42,
      angle: Math.random() * Math.PI
    });

    Audio.playMG();
    return true;
  }

  // ===================== ENEMY FACTORY & AI =====================
  function createEnemy(type, waveNum, w, h, player) {
    const base = CFG.ENEMY_TYPES[type];
    const diffScale = 1 + Math.min(0.55, (waveNum - 1) * 0.07);
    const fromLeft = Math.random() < 0.5;
    const ceilingY = h * CFG.WORLD.ceilingRatio + 38;
    const groundY = h * CFG.WORLD.groundRatio - 52;

    let spawnY = ceilingY + Math.random() * (groundY - ceilingY);
    if (type === 'bomber') {
      spawnY = ceilingY + (groundY - ceilingY) * (0.32 + Math.random() * 0.26);
    }

    const maxHp = Math.round(base.maxHp * (type === 'ace' ? (1 + (waveNum - 4) * 0.12) : diffScale));
    const speed = base.speed * (1 + Math.min(0.28, (waveNum - 1) * 0.035));

    // Orient initial velocity & world flight angle smoothly toward player / center
    const x = fromLeft ? -65 : w + 65;
    const dx0 = player.x - x;
    const dy0 = player.y - spawnY;
    const worldAngle = Math.atan2(dy0, dx0);
    const vx = Math.cos(worldAngle) * speed;
    const vy = Math.sin(worldAngle) * speed;
    const facing = vx >= 0 ? 1 : -1;

    return {
      type,
      spec: base,
      x,
      y: spawnY,
      vx,
      vy,
      speed,
      facing,
      angle: normalizeAngle(worldAngle),
      hp: maxHp,
      maxHp,
      fireCooldown: 1.0 + Math.random() * 1.1,
      burstLeft: 0,
      burstTimer: 0,
      muzzleFlash: 0,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
      state: 'patrol',
      stateTimer: 1.8 + Math.random() * 2.2,
      evading: false,
      evadeTimer: 0,
      bombsLeft: type === 'bomber' ? 2 : 0,
      bombDropTimer: 2.5 + Math.random() * 1.2,
      smokeTimer: 0,
      inPlayerSight: false,
      rollDodgeTimer: 0,
      rollDodgePhase: 0
    };
  }

  function fireEnemyBullet(enemy, targetX, targetY, bullets, waveNum) {
    const dist = Math.hypot(targetX - enemy.x, targetY - enemy.y);
    const leadFactor = enemy.type === 'ace' ? 0.34 : enemy.type === 'fighter' ? 0.22 : 0.14;
    const aimX = targetX + (enemy._leadVx || 0) * leadFactor;
    const aimY = targetY + (enemy._leadVy || 0) * leadFactor;
    const baseAng = Math.atan2(aimY - enemy.y, aimX - enemy.x);

    // Fair spread so player can actively dodge!
    const spread = enemy.type === 'ace' ? 0.11 : enemy.type === 'fighter' ? 0.14 : 0.18;
    const ang = baseAng + (Math.random() - 0.5) * spread;
    const bx = enemy.x + Math.cos(ang) * 28 * enemy.spec.scale;
    const by = enemy.y + Math.sin(ang) * 28 * enemy.spec.scale - 1;

    bullets.push({
      x: bx,
      y: by,
      vx: Math.cos(ang) * enemy.spec.bulletSpeed,
      vy: Math.sin(ang) * enemy.spec.bulletSpeed,
      damage: enemy.spec.bulletDamage + Math.min(4, Math.floor((waveNum - 1) * 0.45)),
      isEnemy: true,
      life: 1.45
    });
    enemy.muzzleFlash = 0.08;
    Audio.playEnemyMG();
  }

  function updateEnemy(enemy, dt, player, w, h, bullets, bombs, waveNum, particles) {
    const ceilingY = h * CFG.WORLD.ceilingRatio + 28;
    const groundY = h * CFG.WORLD.groundRatio - 42;

    if (enemy.fireCooldown > 0) enemy.fireCooldown -= dt;
    if (enemy.burstTimer > 0) enemy.burstTimer -= dt;
    if (enemy.muzzleFlash > 0) enemy.muzzleFlash -= dt;
    if (enemy.hitFlash > 0) enemy.hitFlash -= dt;
    if (enemy.evadeTimer > 0) enemy.evadeTimer -= dt;
    if (enemy.rollDodgeTimer > 0) {
      enemy.rollDodgeTimer -= dt;
      enemy.rollDodgePhase = 1 - enemy.rollDodgeTimer / 0.42;
    } else {
      enemy.rollDodgePhase = 0;
    }

    enemy._leadVx = player.vx;
    enemy._leadVy = player.vy;

    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.hypot(dx, dy);

    let desiredAngle = enemy.angle;
    let desiredSpeed = enemy.speed;
    let turnRate = enemy.spec.turnRate;

    // --- BOMBER AI: crosses Belgrade/Zemun sky and drops bombs! ---
    if (enemy.type === 'bomber') {
      // Fly horizontally across the sky; gently track middle band
      const targetY = clamp(enemy.y + Math.sin(enemy.phase + enemy.x * 0.004) * 18, ceilingY + 18, groundY - 18);
      desiredAngle = enemy.facing === 1 ? 0 : Math.PI;
      desiredSpeed = enemy.speed;
      turnRate = 1.2;

      enemy.x += enemy.facing * desiredSpeed * dt;
      enemy.y += (targetY - enemy.y) * dt * 1.5;
      enemy.phase += dt * 2;

      // Drop bombs when over Belgrade / Zemun landmark zone!
      if (enemy.bombsLeft > 0) {
        enemy.bombDropTimer -= dt;
        const inTargetZone = enemy.x > w * 0.2 && enemy.x < w * 0.8;
        if (inTargetZone && enemy.bombDropTimer <= 0) {
          enemy.bombsLeft--;
          enemy.bombDropTimer = 2.1;
          bombs.push({
            x: enemy.x + enemy.facing * 6,
            y: enemy.y + 16,
            vx: enemy.facing * 45,
            vy: 75,
            spin: 0,
            gravity: 430,
            life: 4.0
          });
        }
      }

      // Defensive rear-gunner burst if player is chasing closely
      if (dist < 430 && enemy.fireCooldown <= 0 && !player.isDead) {
        const toPlayerAng = Math.atan2(dy, dx);
        const facingAng = enemy.facing === 1 ? 0 : Math.PI;
        const diff = Math.abs(normalizeAngle(toPlayerAng - facingAng));
        if (diff > 1.4) {
          fireEnemyBullet(enemy, player.x, player.y, bullets, waveNum);
          enemy.fireCooldown = enemy.spec.fireInterval;
        }
      }

      enemy.angle = enemy.facing === 1 ? Math.sin(enemy.phase) * 0.04 : normalizeAngle(Math.PI + Math.sin(enemy.phase) * 0.04);
    } else {
      // --- FLYING DOGFIGHT AI (Recon, Fighter, Ace) ---
      enemy.stateTimer -= dt;
      enemy.phase += dt * 2.4;

      // Keep inside arena bounds by steering smoothly back toward center if near screen edges
      const margin = 85;
      let targetX = player.x;
      let targetY = player.y;

      if (enemy.x < margin || enemy.x > w - margin || enemy.y < ceilingY || enemy.y > groundY) {
        targetX = w * 0.5 + Math.sin(enemy.phase) * (w * 0.22);
        targetY = clamp(player.y * 0.6 + h * 0.22, ceilingY + 25, groundY - 25);
      } else if (enemy.evadeTimer > 0) {
        // Break turn / corkscrew evasion when damaged or tailed
        const side = Math.sin(enemy.phase * 2.6) >= 0 ? -1 : 1;
        targetX = enemy.x + Math.cos(enemy.angle + side * 1.25) * 240;
        targetY = clamp(enemy.y + Math.sin(enemy.angle + side * 1.25) * 180, ceilingY + 15, groundY - 15);
        desiredSpeed = enemy.speed * 1.18;
      } else if (enemy.type === 'recon') {
        // Agile wide sweeping patrol that dives across the player's altitude
        if (enemy.stateTimer <= 0) {
          enemy.stateTimer = 2.4 + Math.random() * 2.0;
          enemy.state = enemy.state === 'sweep' ? 'cross' : 'sweep';
        }
        targetX = enemy.x + (enemy.facing * 260);
        targetY = clamp(player.y + Math.sin(enemy.phase * 0.9) * 95, ceilingY + 15, groundY - 15);
        if (enemy.state === 'cross' && dist < 420) {
          targetX = player.x;
          targetY = player.y + Math.cos(enemy.phase) * 38;
        }
      } else if (enemy.type === 'fighter') {
        // Tactical pursuit with break turns when player gets behind
        const playerBehind = (player.x - enemy.x) * enemy.facing < -40 && dist < 290;
        if (playerBehind && Math.random() < 0.025) {
          enemy.evadeTimer = 0.85;
        }
        targetX = player.x + player.vx * 0.25;
        targetY = clamp(player.y + player.vy * 0.2 + Math.sin(enemy.phase) * 34, ceilingY + 10, groundY - 10);
      } else if (enemy.type === 'ace') {
        // Ace Boss: aggressive corkscrew pursuit & occasional evasive barrel roll!
        if (enemy.rollDodgeTimer <= 0 && dist < 340 && Math.random() < 0.008) {
          enemy.rollDodgeTimer = 0.42;
        }
        targetX = player.x + player.vx * 0.4;
        targetY = clamp(player.y + Math.cos(enemy.phase * 1.45) * 65, ceilingY + 8, groundY - 8);
        desiredSpeed = enemy.speed * (1 + 0.14 * Math.sin(enemy.phase * 1.3));
      }

      desiredAngle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
      const diff = normalizeAngle(desiredAngle - enemy.angle);
      const maxTurn = turnRate * dt;
      enemy.angle = normalizeAngle(enemy.angle + clamp(diff, -maxTurn, maxTurn));

      enemy.vx = Math.cos(enemy.angle) * desiredSpeed;
      enemy.vy = Math.sin(enemy.angle) * desiredSpeed;
      enemy.x = clamp(enemy.x + enemy.vx * dt, -25, w + 25);
      enemy.y += enemy.vy * dt;

      // Keep vertical bounds soft
      if (enemy.y < ceilingY) {
        enemy.y = ceilingY;
        if (Math.sin(enemy.angle) < 0) enemy.angle = normalizeAngle(-enemy.angle);
      } else if (enemy.y > groundY) {
        enemy.y = groundY;
        if (Math.sin(enemy.angle) > 0) enemy.angle = normalizeAngle(-enemy.angle);
      }

      // Facing matches horizontal velocity smoothly
      if (Math.abs(Math.cos(enemy.angle)) > 0.12) {
        enemy.facing = Math.cos(enemy.angle) >= 0 ? 1 : -1;
      }

      // --- FIRING LOGIC (Aimed bursts when roughly facing player!) ---
      const angleToPlayer = Math.atan2(dy, dx);
      const aimDiff = Math.abs(normalizeAngle(angleToPlayer - enemy.angle));
      const maxRange = enemy.type === 'ace' ? 650 : enemy.type === 'fighter' ? 580 : 490;

      if (enemy.burstLeft > 0) {
        if (enemy.burstTimer <= 0) {
          fireEnemyBullet(enemy, player.x, player.y, bullets, waveNum);
          enemy.burstLeft--;
          enemy.burstTimer = enemy.spec.burstDelay;
        }
      } else if (enemy.fireCooldown <= 0 && dist < maxRange && aimDiff < 0.42 && !player.isDead && enemy.x > 20 && enemy.x < w - 20) {
        enemy.burstLeft = enemy.spec.burstCount;
        enemy.burstTimer = 0;
        enemy.fireCooldown = enemy.spec.fireInterval * (0.85 + Math.random() * 0.35);
      }
    }

    // Engine exhaust / damage smoke for enemy planes
    enemy.smokeTimer -= dt;
    if (enemy.smokeTimer <= 0) {
      const hpRatio = enemy.hp / enemy.maxHp;
      if (hpRatio < 0.55 || enemy.type === 'ace') {
        enemy.smokeTimer = hpRatio < 0.35 ? 0.06 : 0.11;
        spawnParticle(particles, {
          kind: 'smoke',
          x: enemy.x - enemy.facing * 22,
          y: enemy.y - 2,
          vx: -enemy.facing * 24,
          vy: -8,
          size: hpRatio < 0.35 ? 6.5 : 4.2,
          color: enemy.type === 'ace' ? 'rgba(30,32,38,0.68)' : 'rgba(58,62,68,0.65)',
          alpha: 0.7,
          life: 0.48
        });
      }
    }
  }

  function createPickup(x, y, type) {
    return {
      x,
      y,
      vy: 46,
      vx: (Math.random() - 0.5) * 18,
      type, // 'repair' | 'overdrive' | 'city'
      phase: Math.random() * Math.PI * 2,
      life: 14.0
    };
  }

  function updatePickup(p, dt, w, h) {
    p.phase += dt * 2.5;
    p.x += (p.vx + Math.sin(p.phase) * 16) * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    const groundY = h * CFG.WORLD.groundRatio - 12;
    if (p.y > groundY) p.y = groundY;
    if (p.x < 26) { p.x = 26; p.vx = Math.abs(p.vx); }
    if (p.x > w - 26) { p.x = w - 26; p.vx = -Math.abs(p.vx); }
  }

  function updateParticles(particles, dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.gravity) p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.spin) p.angle = (p.angle || 0) + p.spin * dt;
    }
  }

  return {
    clamp,
    normalizeAngle,
    createPlayer,
    spawnParticle,
    spawnExplosion,
    triggerPlayerRoll,
    triggerPlayerLoop,
    updatePlayer,
    firePlayerMG,
    createEnemy,
    updateEnemy,
    createPickup,
    updatePickup,
    updateParticles
  };
})();
