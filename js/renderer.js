window.ZmajRenderer = (() => {
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  function createScenery() {
    const clouds = [];
    for (let i = 0; i < 24; i++) {
      const layer = i < 10 ? 0 : i < 18 ? 1 : 2;
      clouds.push({
        x: i * 360 + Math.random() * 220 - 200,
        yRatio: layer === 0 ? 0.08 + Math.random() * 0.28 : layer === 1 ? 0.16 + Math.random() * 0.36 : 0.25 + Math.random() * 0.38,
        scale: layer === 0 ? 1.35 + Math.random() * 0.7 : layer === 1 ? 0.9 + Math.random() * 0.55 : 0.5 + Math.random() * 0.35,
        speed: layer === 0 ? 0.09 : layer === 1 ? 0.2 : 0.36,
        alpha: layer === 0 ? 0.42 : layer === 1 ? 0.62 : 0.48,
        puffs: Array.from({ length: 6 + Math.floor(Math.random() * 4) }, (_, p) => ({
          ox: (p - 3) * 26 + (Math.random() - 0.5) * 16,
          oy: (Math.random() - 0.5) * 18,
          rx: 26 + Math.random() * 24,
          ry: 15 + Math.random() * 14
        }))
      });
    }

    const birds = Array.from({ length: 7 }, (_, i) => ({
      x: 140 + i * 210 + Math.random() * 90,
      yRatio: 0.22 + Math.random() * 0.26,
      speed: 26 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2
    }));

    const flakPuffs = [];
    return { clouds, birds, flakPuffs };
  }

  function drawCloud(ctx, x, y, cloud) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cloud.scale, cloud.scale);
    for (const p of cloud.puffs) {
      // Warm sunlit top
      ctx.fillStyle = `rgba(255, 248, 232, ${cloud.alpha})`;
      ctx.beginPath();
      ctx.ellipse(p.ox, p.oy - 3, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // Soft blue-grey cloud belly
      ctx.fillStyle = `rgba(155, 174, 196, ${cloud.alpha * 0.32})`;
      ctx.beginPath();
      ctx.ellipse(p.ox + 3, p.oy + p.ry * 0.35, p.rx * 0.9, p.ry * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSky(ctx, w, h, time, skyMood, scrollX, scenery) {
    const mood = Math.max(0, Math.min(1, skyMood || 0));
    const zenith = lerpColor([58, 108, 156], [42, 43, 74], mood);
    const mid = lerpColor([135, 179, 206], [176, 105, 102], mood);
    const horizon = lerpColor([244, 212, 162], [235, 148, 94], mood);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, zenith);
    grad.addColorStop(0.56, mid);
    grad.addColorStop(0.92, horizon);
    grad.addColorStop(1, lerpColor([224, 190, 146], [186, 104, 76], mood));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Sun & warm Balkan sunbeams
    const sunX = w * (0.76 - mood * 0.1) - (scrollX * 0.015) % (w * 0.2);
    const sunY = h * (0.2 + mood * 0.2);
    const sunR = Math.min(w, h) * 0.085;

    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 4.2);
    glow.addColorStop(0, `rgba(255, 245, 212, ${0.88 - mood * 0.1})`);
    glow.addColorStop(0.28, `rgba(255, 218, 152, ${0.42 - mood * 0.05})`);
    glow.addColorStop(1, 'rgba(255, 198, 128, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Sunbeams
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.rotate(0.42 + i * 0.17 + Math.sin(time * 0.22 + i) * 0.02);
      const beamGrad = ctx.createLinearGradient(0, 0, 0, h * 0.9);
      beamGrad.addColorStop(0, `rgba(255, 236, 190, ${0.12 - Math.abs(i) * 0.025})`);
      beamGrad.addColorStop(1, 'rgba(255, 236, 190, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(-sunR * 0.4, 0);
      ctx.lineTo(sunR * 0.4, 0);
      ctx.lineTo(sunR * 1.4, h * 0.95);
      ctx.lineTo(-sunR * 1.4, h * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Sun disc
    ctx.fillStyle = lerpColor([255, 250, 232], [255, 198, 132], mood);
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Distant clouds (layer 0)
    const totalSpan = 24 * 360;
    for (const c of scenery.clouds) {
      if (c.speed > 0.12) continue;
      const span = totalSpan;
      let cx = ((c.x - scrollX * c.speed + time * (c.speed * 18)) % span + span) % span - 350;
      drawCloud(ctx, cx, h * c.yRatio, c);
      if (cx < -100) drawCloud(ctx, cx + span, h * c.yRatio, c);
      if (cx > w + 100) drawCloud(ctx, cx - span, h * c.yRatio, c);
    }

    // Distant birds gliding in sky
    ctx.strokeStyle = `rgba(34, 46, 62, ${0.45 - mood * 0.15})`;
    ctx.lineWidth = 1.6;
    for (const b of scenery.birds) {
      const bx = ((b.x + time * b.speed - scrollX * 0.07) % (w + 180) + (w + 180)) % (w + 180) - 90;
      const by = h * b.yRatio + Math.sin(time * 2.2 + b.phase) * 6;
      const flap = Math.sin(time * 7 + b.phase) * 3.2;
      ctx.beginPath();
      ctx.moveTo(bx - 5, by - flap);
      ctx.quadraticCurveTo(bx - 2, by - 2, bx, by);
      ctx.quadraticCurveTo(bx + 2, by - 2, bx + 5, by - flap);
      ctx.stroke();
    }
  }

  function drawForegroundClouds(ctx, w, h, time, scrollX, scenery) {
    const totalSpan = 24 * 360;
    for (const c of scenery.clouds) {
      if (c.speed <= 0.12) continue;
      const span = totalSpan;
      let cx = ((c.x - scrollX * c.speed + time * (c.speed * 22)) % span + span) % span - 350;
      drawCloud(ctx, cx, h * c.yRatio, c);
      if (cx < -100) drawCloud(ctx, cx + span, h * c.yRatio, c);
      if (cx > w + 100) drawCloud(ctx, cx - span, h * c.yRatio, c);
    }
  }

  function drawKalemegdan(ctx, x, baseY, scale) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // Promontory cliff & fortress stone ramparts
    ctx.fillStyle = '#6f665a';
    ctx.beginPath();
    ctx.moveTo(-130, 28);
    ctx.lineTo(-115, -12);
    ctx.lineTo(-88, -18);
    ctx.lineTo(65, -16);
    ctx.lineTo(108, -8);
    ctx.lineTo(135, 28);
    ctx.closePath();
    ctx.fill();

    // Fortress wall
    ctx.fillStyle = '#8a7d6a';
    ctx.fillRect(-85, -34, 152, 22);
    // Crenellations
    for (let cx = -82; cx < 65; cx += 16) {
      ctx.fillRect(cx, -40, 9, 7);
    }
    // Left bastion tower
    ctx.fillStyle = '#7a6d5b';
    ctx.fillRect(-95, -46, 28, 34);
    ctx.fillStyle = '#5f5649';
    ctx.fillRect(-98, -51, 34, 6);

    // Sahat-kula (Clock Tower of Belgrade Fortress)
    ctx.fillStyle = '#c7b89e';
    ctx.fillRect(10, -88, 20, 54);
    ctx.fillStyle = '#9e8e76';
    ctx.fillRect(7, -92, 26, 6);
    // Copper dome cap
    ctx.fillStyle = '#4b6b66';
    ctx.beginPath();
    ctx.arc(20, -92, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d4a44c';
    ctx.fillRect(19, -108, 2, 8);
    // Clock face
    ctx.fillStyle = '#f3e6cc';
    ctx.beginPath();
    ctx.arc(20, -76, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Orthodox Church dome & cross inside fortress
    ctx.fillStyle = '#d8cbb4';
    ctx.fillRect(-42, -54, 28, 20);
    ctx.fillStyle = '#3f5f5b';
    ctx.beginPath();
    ctx.arc(-28, -55, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d4a44c';
    ctx.fillRect(-28.8, -72, 1.8, 8);
    ctx.fillRect(-31.5, -69.5, 7, 1.6);

    // Subtle autumn trees along ridge
    ctx.fillStyle = '#4f6344';
    [[-66, -34, 11], [-12, -32, 10], [46, -33, 12], [74, -28, 10]].forEach(([tx, ty, tr]) => {
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawZemunGardos(ctx, x, baseY, scale) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // Hillside silhouette
    ctx.fillStyle = '#6f7a5a';
    ctx.beginPath();
    ctx.ellipse(0, 22, 130, 26, 0, Math.PI, 0);
    ctx.fill();

    // Red-roofed Zemun old town houses
    const houses = [
      [-78, 0, 24, 16], [-46, -4, 26, 20], [24, -2, 28, 18], [58, 2, 26, 16]
    ];
    for (const [hx, hy, hw, hh] of houses) {
      ctx.fillStyle = '#e5d7be';
      ctx.fillRect(hx, hy - hh, hw, hh);
      ctx.fillStyle = '#a44b3a';
      ctx.beginPath();
      ctx.moveTo(hx - 2, hy - hh);
      ctx.lineTo(hx + hw / 2, hy - hh - 9);
      ctx.lineTo(hx + hw + 2, hy - hh);
      ctx.closePath();
      ctx.fill();
    }

    // Gardoš / Sibinjanin Janko Millennium Tower (iconic Zemun landmark)
    ctx.fillStyle = '#c9ba9f';
    ctx.fillRect(-14, -74, 28, 62);
    ctx.fillStyle = '#b2a288';
    ctx.fillRect(-18, -78, 36, 7);
    // Upper crenellated observation deck & conical tile roof
    ctx.fillStyle = '#8d4337';
    ctx.beginPath();
    ctx.moveTo(-15, -78);
    ctx.lineTo(0, -96);
    ctx.lineTo(15, -78);
    ctx.closePath();
    ctx.fill();
    // Arched windows
    ctx.fillStyle = '#2f3a45';
    [-54, -38, -22].forEach((wy) => {
      ctx.fillRect(-3, wy, 6, 9);
    });

    // Subtle label banner painted cleanly on hill crest
    ctx.fillStyle = 'rgba(28, 38, 48, 0.65)';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ЗЕМУН · GARDOŠ', 0, 22);
    ctx.restore();
  }

  function drawBezanijaAirfield(ctx, x, baseY, scale, time) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // Lush grass airfield meadow
    ctx.fillStyle = '#5d7a49';
    ctx.beginPath();
    ctx.ellipse(0, 24, 165, 22, 0, Math.PI, 0);
    ctx.fill();

    // Grass runway strip
    ctx.fillStyle = '#6e8c56';
    ctx.fillRect(-130, 8, 260, 12);

    // Vintage arched wooden aircraft hangar ("ŽMAJ — ZEMUN")
    ctx.fillStyle = '#78644f';
    ctx.beginPath();
    ctx.moveTo(-82, 10);
    ctx.lineTo(-82, -14);
    ctx.quadraticCurveTo(-38, -48, 6, -14);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();

    // Open dark hangar doors
    ctx.fillStyle = '#27231f';
    ctx.fillRect(-66, -12, 52, 22);
    // Sliding wooden door frames
    ctx.strokeStyle = '#a88f70';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-66, -12, 26, 22);
    ctx.strokeRect(-40, -12, 26, 22);

    // Signboard on hangar roof: ŽMAJ — ZEMUN
    ctx.fillStyle = '#1b2b3c';
    ctx.fillRect(-74, -37, 72, 14);
    ctx.strokeStyle = '#d4a44c';
    ctx.lineWidth = 1;
    ctx.strokeRect(-74, -37, 72, 14);
    ctx.fillStyle = '#f3e6cc';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ŽMAJ · ZEMUN', -38, -27);

    // Small parked silhouette biplane in front of hangar
    ctx.fillStyle = '#e3d3b2';
    ctx.fillRect(-56, -2, 26, 3);
    ctx.fillStyle = '#b5242c';
    ctx.fillRect(-52, -6, 22, 1.6);
    ctx.fillRect(-53, 1, 22, 1.6);

    // Windsock pole fluttering in the breeze
    ctx.strokeStyle = '#d8cbb4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(82, 10);
    ctx.lineTo(82, -40);
    ctx.stroke();

    const wave = Math.sin(time * 6) * 2.5;
    ctx.fillStyle = '#c93238';
    ctx.beginPath();
    ctx.moveTo(82, -39);
    ctx.lineTo(108, -35 + wave);
    ctx.lineTo(106, -29 + wave);
    ctx.lineTo(82, -31);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e6cc';
    ctx.beginPath();
    ctx.moveTo(91, -38);
    ctx.lineTo(98, -36.5 + wave * 0.7);
    ctx.lineTo(97, -30 + wave * 0.7);
    ctx.lineTo(91, -31);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawLandscape(ctx, w, h, time, scrollX, skyMood, altitudeRatio) {
    // Altitude subtly shifts horizon downward when climbing higher, and zooms scenery closer when flying low!
    const altShift = (1 - altitudeRatio) * h * 0.14;
    const horizonY = h * 0.77 + altShift;
    const mood = Math.max(0, Math.min(1, skyMood || 0));

    // 1. Distant Šumadija Hills (far parallax)
    ctx.fillStyle = lerpColor([124, 146, 166], [104, 92, 114], mood);
    ctx.beginPath();
    ctx.moveTo(0, h);
    const farShift = scrollX * 0.08;
    for (let x = 0; x <= w + 40; x += 40) {
      const wx = x + farShift;
      const y = horizonY - 28 - Math.sin(wx * 0.0035) * 24 - Math.cos(wx * 0.0014) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 2. Mid hills & Sava-Danube river valley
    const midShift = scrollX * 0.18;
    const valleyY = horizonY + h * 0.055;

    // River shimmer (Sava & Danube confluence)
    const riverGrad = ctx.createLinearGradient(0, valleyY - 10, 0, h);
    riverGrad.addColorStop(0, lerpColor([92, 138, 166], [116, 106, 134], mood));
    riverGrad.addColorStop(0.5, lerpColor([66, 110, 136], [86, 84, 106], mood));
    riverGrad.addColorStop(1, lerpColor([46, 78, 98], [58, 60, 78], mood));
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, valleyY, w, h - valleyY);

    // Sun sparkles on Sava/Danube water
    ctx.fillStyle = `rgba(255, 240, 200, ${0.24 - mood * 0.08})`;
    for (let i = 0; i < 22; i++) {
      const rx = ((i * 117 - midShift * 1.6 + Math.sin(time * 1.4 + i) * 6) % (w + 60) + (w + 60)) % (w + 60) - 30;
      const ry = valleyY + 10 + (i % 7) * ((h - valleyY) / 8);
      const rw = 18 + Math.sin(time * 2.4 + i * 1.3) * 8;
      ctx.fillRect(rx, ry, rw, 2);
    }

    // Near rolling riverbank hills & trees
    const nearShift = scrollX * 0.36;
    ctx.fillStyle = lerpColor([95, 118, 80], [78, 76, 72], mood);
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 40; x += 35) {
      const wx = x + nearShift;
      const y = valleyY - 12 + Math.sin(wx * 0.0042) * 13 + Math.cos(wx * 0.0021) * 8;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Repeating historical landmark cycle along Belgrade / Zemun riverbank
    const landmarkSpan = 1900;
    const lShift = scrollX * 0.48;
    const baseSceneryY = valleyY + 16;
    const proximityScale = 0.85 + (1 - altitudeRatio) * 0.34;

    const drawWrapped = (centerX, drawFn) => {
      for (let k = -1; k <= 1; k++) {
        const sx = ((centerX - lShift) % landmarkSpan + landmarkSpan) % landmarkSpan + k * landmarkSpan - 200;
        if (sx > -240 && sx < w + 240) {
          drawFn(sx, baseSceneryY, proximityScale);
        }
      }
    };

    drawWrapped(310, (x, y, s) => drawKalemegdan(ctx, x, y, s * 1.05));
    drawWrapped(880, (x, y, s) => drawBezanijaAirfield(ctx, x, y + 8, s * 1.0, time));
    drawWrapped(1460, (x, y, s) => drawZemunGardos(ctx, x, y, s * 1.04));

    // Subtle distant horizon smoke pillars
    ctx.fillStyle = 'rgba(58, 56, 62, 0.24)';
    for (let i = 0; i < 3; i++) {
      const px = ((420 + i * 610 - midShift * 0.8) % landmarkSpan + landmarkSpan) % landmarkSpan;
      if (px < w + 60) {
        for (let s = 0; s < 4; s++) {
          ctx.beginPath();
          ctx.arc(px + s * 5 + Math.sin(time + i) * 4, valleyY - 18 - s * 14, 8 + s * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // ===================== 2.5D ZMAJ FIZIR FN BIPLANE =====================
  function drawRoundel(ctx, x, y, r) {
    // Royal Serbian / Yugoslav interwar roundel (blue-white-red)
    ctx.fillStyle = '#1d4472';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5eee0';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.66, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b5242c';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawEnemyCross(ctx, x, y, size) {
    // Stark dark aviation Balkenkreuz-inspired insignia (clearly readable enemy marking)
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#16181c';
    ctx.fillRect(-size * 0.5, -size * 0.14, size, size * 0.28);
    ctx.fillRect(-size * 0.14, -size * 0.5, size * 0.28, size);
    ctx.fillStyle = '#e8e2d4';
    ctx.fillRect(-size * 0.34, -size * 0.07, size * 0.68, size * 0.14);
    ctx.fillRect(-size * 0.07, -size * 0.34, size * 0.14, size * 0.68);
    ctx.restore();
  }

  function drawPlayerPlane(ctx, plane, time) {
    ctx.save();
    ctx.translate(plane.x, plane.y);

    // Spawn / Roll invulnerability shimmer
    if (plane.invulnTimer > 0 && !plane.rolling && Math.floor(time * 24) % 2 === 0) {
      ctx.globalAlpha = 0.68;
    }

    ctx.rotate(plane.angle);
    ctx.scale(plane.facing, 1);

    // 2.5D roll & turn foreshortening calculation
    let wingOffsetY = 12;
    let wingScaleX = 1;
    let wingShear = 0;

    if (plane.rolling) {
      const rp = plane.rollPhase * Math.PI * 2;
      wingOffsetY = Math.cos(rp) * 15;
      wingScaleX = 0.35 + Math.abs(Math.cos(rp)) * 0.65;
      wingShear = Math.sin(rp) * 7;
    } else if (plane.turning) {
      const tFactor = Math.sin(plane.turnProgress * Math.PI);
      wingOffsetY = 12 - tFactor * 5;
      wingScaleX = 1 - tFactor * 0.32;
      wingShear = tFactor * 4;
    }

    const fuselage = plane.spec.visualColor;
    const stripe = plane.spec.stripeColor;
    const hitFlash = plane.hitFlash > 0;

    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'round';

    // --- FAR-SIDE WING SHADOW (gives genuine 3D biplane depth) ---
    ctx.save();
    ctx.fillStyle = 'rgba(28, 35, 46, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-16, -wingOffsetY + 2);
    ctx.lineTo(19, -wingOffsetY - 1);
    ctx.lineTo(23, -wingOffsetY + 3);
    ctx.lineTo(-14, -wingOffsetY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- TAILPLANE & VERTICAL RUDDER (Serbian Tricolor!) ---
    ctx.fillStyle = hitFlash ? '#ffffff' : fuselage;
    ctx.strokeStyle = '#2b2d32';
    ctx.beginPath();
    ctx.moveTo(-41, -1);
    ctx.lineTo(-33, -3);
    ctx.lineTo(-32, 1);
    ctx.lineTo(-43, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vertical fin & rudder
    ctx.beginPath();
    ctx.moveTo(-43, 1);
    ctx.quadraticCurveTo(-46, -13, -38, -16);
    ctx.quadraticCurveTo(-31, -14, -32, -2);
    ctx.lineTo(-35, 2);
    ctx.closePath();
    ctx.fillStyle = hitFlash ? '#ffffff' : fuselage;
    ctx.fill();
    ctx.stroke();

    // Serbian / Royal Yugoslav Blue-White-Red rudder bands
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-43, 1);
    ctx.quadraticCurveTo(-46, -13, -38, -16);
    ctx.quadraticCurveTo(-31, -14, -32, -2);
    ctx.lineTo(-35, 2);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#1d4472';
    ctx.fillRect(-47, -17, 5.5, 20);
    ctx.fillStyle = '#f5eee0';
    ctx.fillRect(-41.5, -17, 5.5, 20);
    ctx.fillStyle = '#b5242c';
    ctx.fillRect(-36, -17, 6, 20);
    ctx.restore();

    // --- LOWER WING ---
    ctx.save();
    ctx.translate(wingShear * 0.5, 0);
    ctx.scale(wingScaleX, 1);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dfd0b0';
    ctx.strokeStyle = '#2b2d32';
    ctx.beginPath();
    ctx.moveTo(-14, wingOffsetY * 0.42);
    ctx.lineTo(19, wingOffsetY * 0.56);
    ctx.lineTo(22, wingOffsetY * 0.78);
    ctx.lineTo(-12, wingOffsetY * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // --- FIXED LANDING GEAR (Sturdy Fizir undercarriage) ---
    ctx.strokeStyle = '#2d3036';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 4);
    ctx.lineTo(16, 13);
    ctx.moveTo(-1, 4);
    ctx.lineTo(15, 13);
    ctx.stroke();
    // Wheel
    ctx.fillStyle = '#1d2026';
    ctx.beginPath();
    ctx.arc(16, 13.5, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c7b799';
    ctx.beginPath();
    ctx.arc(16, 13.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
    // Tail skid
    ctx.strokeStyle = '#2d3036';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-36, 2);
    ctx.lineTo(-40, 7);
    ctx.stroke();

    // --- MAIN FUSELAGE (Sleek Zmaj Fizir FN steel-tube & canvas body) ---
    ctx.fillStyle = hitFlash ? '#ffffff' : fuselage;
    ctx.strokeStyle = '#262930';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-37, 0);
    ctx.lineTo(-14, -6);
    ctx.lineTo(-3, -8);
    ctx.lineTo(12, -7);
    ctx.lineTo(34, -5.5);
    ctx.lineTo(39, -1.5);
    ctx.lineTo(36, 4.5);
    ctx.lineTo(12, 5.5);
    ctx.lineTo(-16, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Squadron trim stripe along fuselage
    ctx.fillStyle = stripe;
    ctx.beginPath();
    ctx.moveTo(-34, -1.2);
    ctx.lineTo(34, -2.4);
    ctx.lineTo(34, 0.4);
    ctx.lineTo(-33, 0.5);
    ctx.closePath();
    ctx.fill();

    // Inline-6 Engine Cowling nose & exhaust stubs (classic Fizir FN look!)
    ctx.fillStyle = hitFlash ? '#ffffff' : '#39414b';
    ctx.beginPath();
    ctx.moveTo(22, -6.2);
    ctx.lineTo(35, -5.2);
    ctx.lineTo(38, -1.5);
    ctx.lineTo(35, 4.2);
    ctx.lineTo(22, 4.8);
    ctx.closePath();
    ctx.fill();

    // Flickering exhaust stub flames
    const flameLen = 4 + Math.random() * 5 + (plane.rolling ? 4 : 0);
    ctx.fillStyle = plane.hp < plane.maxHp * 0.35 && Math.random() < 0.35 ? '#555' : '#f29e38';
    ctx.beginPath();
    ctx.moveTo(23, -3.2);
    ctx.lineTo(23 - flameLen, -2.4 + (Math.random() - 0.5) * 1.4);
    ctx.lineTo(23, -1.2);
    ctx.closePath();
    ctx.fill();

    // Cockpit opening, windscreen & pilot with fluttering white scarf!
    ctx.fillStyle = '#231e1a';
    ctx.beginPath();
    ctx.ellipse(-5, -6.8, 6.2, 3, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // Windscreen
    ctx.fillStyle = 'rgba(195, 228, 245, 0.72)';
    ctx.fillRect(1, -11.2, 2, 3.4);
    // Pilot leather helmet
    ctx.fillStyle = '#6b4426';
    ctx.beginPath();
    ctx.arc(-5, -10.2, 3.1, 0, Math.PI * 2);
    ctx.fill();
    // Goggles
    ctx.fillStyle = '#1e2630';
    ctx.fillRect(-4.2, -11.2, 3.1, 1.4);
    // Fluttering white silk scarf (iconic Serbian interwar aviator detail!)
    const scarfWave = Math.sin(time * 22) * 2.5;
    ctx.strokeStyle = '#fff9ee';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-7, -9.5);
    ctx.quadraticCurveTo(-14, -9 + scarfWave, -22 - (plane.rolling ? 4 : 0), -8 + scarfWave * 1.3);
    ctx.stroke();

    // Serbian roundel on fuselage
    drawRoundel(ctx, -21, -2.2, 4.4);

    // Tactical aircraft number (01 / 02 / 04)
    ctx.fillStyle = '#1e242b';
    ctx.font = 'bold 5.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(plane.spec.code.split('-')[1], -11, 3);

    // --- INTERPLANE STRUTS & BRACING WIRES (Doppeldecker hallmark!) ---
    ctx.save();
    ctx.translate(wingShear, 0);
    ctx.strokeStyle = '#2f333a';
    ctx.lineWidth = 1.8;
    // Outer struts
    ctx.beginPath();
    ctx.moveTo(12, -4);
    ctx.lineTo(14, -wingOffsetY * 0.85);
    ctx.moveTo(-13, -4);
    ctx.lineTo(-14, -wingOffsetY * 0.85);
    // Inner cabane struts
    ctx.moveTo(4, -6.5);
    ctx.lineTo(5, -wingOffsetY * 0.82);
    ctx.moveTo(-6, -6.5);
    ctx.lineTo(-7, -wingOffsetY * 0.82);
    ctx.stroke();

    // Fine diagonal cross-bracing wires
    ctx.strokeStyle = 'rgba(40, 46, 56, 0.55)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-13, -4);
    ctx.lineTo(14, -wingOffsetY * 0.85);
    ctx.moveTo(12, -4);
    ctx.lineTo(-14, -wingOffsetY * 0.85);
    ctx.stroke();
    ctx.restore();

    // --- UPPER WING (Zmaj Fizir FN double wing!) ---
    ctx.save();
    ctx.translate(wingShear, 0);
    ctx.scale(wingScaleX, 1);
    const uwY = -wingOffsetY;
    // Slightly arched canvas upper wing seen in 2.5D perspective
    const wingGrad = ctx.createLinearGradient(0, uwY - 4, 0, uwY + 4);
    wingGrad.addColorStop(0, hitFlash ? '#ffffff' : '#f7edd8');
    wingGrad.addColorStop(1, hitFlash ? '#ffffff' : '#d9c6a3');
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = '#242830';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-18, uwY + 1.5);
    ctx.lineTo(-14, uwY - 3.2);
    ctx.lineTo(16, uwY - 2.5);
    ctx.lineTo(22, uwY + 1.8);
    ctx.lineTo(18, uwY + 4.4);
    ctx.lineTo(-15, uwY + 3.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing rib lines & Serbian roundel on upper wing
    ctx.strokeStyle = 'rgba(95, 78, 56, 0.35)';
    ctx.lineWidth = 0.7;
    for (let rx = -11; rx <= 13; rx += 6) {
      ctx.beginPath();
      ctx.moveTo(rx, uwY - 2.2);
      ctx.lineTo(rx + 1, uwY + 3.2);
      ctx.stroke();
    }
    drawRoundel(ctx, 1, uwY + 0.4, 3.4);
    ctx.restore();

    // --- SPINNING WOODEN PROPELLER ---
    ctx.save();
    ctx.translate(40, -0.5);
    // Translucent motion blur disc
    const propAlpha = 0.24 + Math.sin(time * 95) * 0.06;
    ctx.fillStyle = `rgba(235, 214, 175, ${propAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.2, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Spinning blade
    const bladeScale = Math.cos(time * 85);
    ctx.strokeStyle = '#5e4124';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, -12.5 * Math.abs(bladeScale) - 1);
    ctx.lineTo(0, 12.5 * Math.abs(bladeScale) + 1);
    ctx.stroke();
    // Brass hub spinner
    ctx.fillStyle = '#d4a44c';
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- TWIN NOSE MACHINE GUN MUZZLE FLASH ---
    if (plane.muzzleFlash > 0) {
      ctx.fillStyle = '#ffe17d';
      ctx.beginPath();
      ctx.moveTo(31, -6.2);
      ctx.lineTo(43 + Math.random() * 4, -5.5);
      ctx.lineTo(32, -3.2);
      ctx.closePath();
      ctx.fill();
    }

    // --- VINTAGE BRASS RING GUNSIGHT ---
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = '#f0c96e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(86, -4, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(86, -15);
    ctx.lineTo(86, -11);
    ctx.moveTo(86, 3);
    ctx.lineTo(86, 7);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ===================== ENEMY AIRCRAFT RENDERER =====================
  function drawEnemyPlane(ctx, enemy, time) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    // enemy.angle is world travel angle (atan2(vy, vx)). When flying left (facing = -1),
    // rotate by (angle + Math.PI) before horizontal flip so the nose matches velocity and the plane stays upright!
    const renderAngle = enemy.facing === 1 ? enemy.angle : enemy.angle + Math.PI;
    ctx.rotate(renderAngle);
    ctx.scale(enemy.facing, 1);
    ctx.scale(enemy.spec.scale, enemy.spec.scale);

    const hitFlash = enemy.hitFlash > 0;
    const isBomber = enemy.type === 'bomber';
    const isAce = enemy.type === 'ace';
    const isFighter = enemy.type === 'fighter';

    const bodyColor = hitFlash ? '#ffffff' : enemy.spec.color;
    const accent = enemy.spec.accent;

    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#171a20';
    ctx.lineJoin = 'round';

    // --- BOMBER (Sturzkampfbomber — distinctive gull-wing / canopy silhouette!) ---
    if (isBomber) {
      // Far wing (gull-wing bend!)
      ctx.fillStyle = hitFlash ? '#ffffff' : accent;
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(14, -13);
      ctx.lineTo(22, -10);
      ctx.lineTo(8, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Under-wing bombs (if still carrying payload)
      if (enemy.bombsLeft > 0) {
        ctx.fillStyle = '#1e242b';
        ctx.beginPath();
        ctx.ellipse(12, 9, 6.5, 2.2, 0, 0, Math.PI * 2);
        ctx.ellipse(-4, 9, 6.5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d63939';
        ctx.fillRect(15, 7.8, 2, 2.4);
        ctx.fillRect(-1, 7.8, 2, 2.4);
      }

      // Main armored fuselage
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(-16, -7);
      ctx.lineTo(16, -8);
      ctx.lineTo(39, -5);
      ctx.lineTo(42, 0);
      ctx.lineTo(38, 6);
      ctx.lineTo(14, 8);
      ctx.lineTo(-18, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Greenhouse canopy
      ctx.fillStyle = 'rgba(182, 214, 228, 0.82)';
      ctx.strokeStyle = '#1d232a';
      ctx.beginPath();
      ctx.moveTo(-14, -7);
      ctx.lineTo(-8, -13);
      ctx.lineTo(16, -13);
      ctx.lineTo(20, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tail fin
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-41, 0);
      ctx.lineTo(-46, -15);
      ctx.lineTo(-35, -16);
      ctx.lineTo(-31, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Near gull-wing
      ctx.fillStyle = hitFlash ? '#ffffff' : '#4d5c4a';
      ctx.beginPath();
      ctx.moveTo(-10, 3);
      ctx.lineTo(16, 12);
      ctx.lineTo(23, 8);
      ctx.lineTo(6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Spatted landing gear
      ctx.fillStyle = '#22272e';
      ctx.beginPath();
      ctx.ellipse(16, 11, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Nose intake & spinning prop
      ctx.fillStyle = accent;
      ctx.fillRect(34, -6, 6, 12);
      drawEnemyProp(ctx, 43, -1, 15, time);

      // Cross insignia
      drawEnemyCross(ctx, -22, -1, 9);
    } else {
      // --- ENEMY BIPLANES (Recon He-46, Fighter CR.32, Ace Roter Doppeldecker) ---
      const wobble = Math.sin(time * 4 + enemy.phase) * 1.2;
      const wingGap = isFighter || isAce ? 11 : 12.5;

      // Tail fin
      ctx.fillStyle = hitFlash ? '#ffffff' : (isAce ? '#1b1d24' : bodyColor);
      ctx.beginPath();
      ctx.moveTo(-40, 1);
      ctx.quadraticCurveTo(-43, -14, -34, -16);
      ctx.quadraticCurveTo(-28, -12, -30, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower wing
      ctx.fillStyle = hitFlash ? '#ffffff' : accent;
      ctx.beginPath();
      ctx.moveTo(-12, 5);
      ctx.lineTo(17, 7);
      ctx.lineTo(19, 11);
      ctx.lineTo(-10, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Landing gear
      ctx.strokeStyle = '#171a20';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(11, 4);
      ctx.lineTo(14, 12);
      ctx.stroke();
      ctx.fillStyle = '#171a20';
      ctx.beginPath();
      ctx.arc(14, 12.5, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Fuselage
      ctx.fillStyle = hitFlash ? '#ffffff' : bodyColor;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(-12, -6);
      ctx.lineTo(22, -6);
      ctx.lineTo(37, -3);
      ctx.lineTo(37, 4);
      ctx.lineTo(10, 5);
      ctx.lineTo(-18, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cowling (crimson on Fighter & Ace, dark olive on Recon)
      ctx.fillStyle = hitFlash ? '#ffffff' : (isFighter ? '#c92b2b' : isAce ? '#181920' : accent);
      ctx.beginPath();
      ctx.moveTo(20, -6);
      ctx.lineTo(36, -3.5);
      ctx.lineTo(36, 4);
      ctx.lineTo(20, 4.5);
      ctx.closePath();
      ctx.fill();

      // Ace golden squadron bands
      if (isAce) {
        ctx.fillStyle = '#e3b857';
        ctx.fillRect(-6, -5.5, 4, 9);
        ctx.fillRect(1, -5.5, 4, 9);
      }

      // Pilot head in open cockpit
      ctx.fillStyle = '#1d2026';
      ctx.beginPath();
      ctx.arc(-4, -8.8, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Struts
      ctx.strokeStyle = '#1b1e24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(11, -4);
      ctx.lineTo(13, -wingGap + wobble);
      ctx.moveTo(-11, -4);
      ctx.lineTo(-12, -wingGap + wobble);
      ctx.stroke();

      // Upper wing
      ctx.fillStyle = hitFlash ? '#ffffff' : (isAce ? '#a81e24' : isFighter ? '#8e2727' : '#4b543f');
      ctx.strokeStyle = '#15181d';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-16, -wingGap + wobble + 2);
      ctx.lineTo(20, -wingGap + wobble + 2);
      ctx.lineTo(17, -wingGap + wobble - 3.5);
      ctx.lineTo(-14, -wingGap + wobble - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Insignia cross
      drawEnemyCross(ctx, -19, -1.5, 7.5);

      // Propeller
      drawEnemyProp(ctx, 39, -0.5, 13, time + enemy.phase);
    }

    // Muzzle flash when enemy fires
    if (enemy.muzzleFlash > 0) {
      ctx.fillStyle = '#ff8f5a';
      ctx.beginPath();
      ctx.arc(34, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle target lock bracket if in player's forward cone
    if (enemy.inPlayerSight) {
      ctx.save();
      ctx.strokeStyle = '#efc66e';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.82;
      const r = 30;
      const c = 8;
      // 4 corner brackets
      ctx.beginPath();
      ctx.moveTo(-r, -r + c); ctx.lineTo(-r, -r); ctx.lineTo(-r + c, -r);
      ctx.moveTo(r - c, -r); ctx.lineTo(r, -r); ctx.lineTo(r, -r + c);
      ctx.moveTo(r, r - c); ctx.lineTo(r, r); ctx.lineTo(r - c, r);
      ctx.moveTo(-r + c, r); ctx.lineTo(-r, r); ctx.lineTo(-r, r - c);
      ctx.stroke();
      ctx.restore();
    }

    // Mini HP bar above damaged non-boss enemy planes
    if (!enemy.spec.isBoss && enemy.hp < enemy.maxHp) {
      ctx.fillStyle = 'rgba(15, 20, 28, 0.72)';
      ctx.fillRect(-22, -26, 44, 5);
      ctx.fillStyle = '#e05252';
      ctx.fillRect(-21, -25, 42 * Math.max(0, enemy.hp / enemy.maxHp), 3);
    }

    ctx.restore();
  }

  function drawEnemyProp(ctx, x, y, r, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(210, 200, 180, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.8, r, 0, 0, Math.PI * 2);
    ctx.fill();
    const s = Math.abs(Math.cos(time * 78));
    ctx.strokeStyle = '#1d2026';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * s);
    ctx.lineTo(0, r * s);
    ctx.stroke();
    ctx.restore();
  }

  // ===================== PARACHUTE SUPPLY DROP =====================
  function drawPickup(ctx, p, time) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const sway = Math.sin(time * 3.4 + p.phase) * 5;
    ctx.rotate(sway * 0.03);

    // Parachute canopy (white & Serbian crimson panels)
    const grad = ctx.createLinearGradient(-18, -30, 18, -12);
    grad.addColorStop(0, '#fff6e5');
    grad.addColorStop(0.5, '#f2e4c9');
    grad.addColorStop(1, '#d9c5a2');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#3a342c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -13, 17, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red center stripe on canopy
    ctx.fillStyle = '#b5242c';
    ctx.beginPath();
    ctx.arc(0, -13, 17, Math.PI * 1.25, Math.PI * 1.75);
    ctx.lineTo(0, -13);
    ctx.closePath();
    ctx.fill();

    // Suspension lines
    ctx.strokeStyle = '#4c453a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(-8, 4);
    ctx.moveTo(14, -14);
    ctx.lineTo(8, 4);
    ctx.moveTo(0, -29);
    ctx.lineTo(0, 4);
    ctx.stroke();

    // Wooden supply crate
    ctx.fillStyle = '#7a5a38';
    ctx.strokeStyle = '#241d16';
    ctx.lineWidth = 1.3;
    ctx.fillRect(-11, 4, 22, 15);
    ctx.strokeRect(-11, 4, 22, 15);

    // Painted crate emblem by type
    if (p.type === 'repair') {
      ctx.fillStyle = '#f5eee0';
      ctx.fillRect(-8, 6, 16, 11);
      ctx.fillStyle = '#c42b33';
      ctx.fillRect(-2, 7, 4, 9);
      ctx.fillRect(-5, 10, 10, 3);
    } else if (p.type === 'overdrive') {
      ctx.fillStyle = '#efc66e';
      ctx.beginPath();
      ctx.moveTo(2, 5); ctx.lineTo(-5, 13); ctx.lineTo(-0.5, 13);
      ctx.lineTo(-2, 18); ctx.lineTo(5, 10); ctx.lineTo(0.5, 10);
      ctx.closePath();
      ctx.fill();
    } else {
      // City defense bonus (Serbian shield star)
      ctx.fillStyle = '#1d4472';
      ctx.fillRect(-8, 6, 16, 11);
      ctx.fillStyle = '#efc66e';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', 0, 15);
    }

    // Subtle glow ring
    ctx.strokeStyle = p.type === 'repair' ? 'rgba(104, 194, 130, 0.55)' : 'rgba(239, 198, 110, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 10, 19 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // ===================== BOMB RENDERING =====================
  function drawBomb(ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.spin);
    ctx.fillStyle = '#20242b';
    ctx.strokeStyle = '#111419';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Red fin warning
    ctx.fillStyle = '#d63939';
    ctx.beginPath();
    ctx.moveTo(-3.5, -8);
    ctx.lineTo(3.5, -8);
    ctx.lineTo(2, -3);
    ctx.lineTo(-2, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ===================== PARTICLES & FX =====================
  function drawParticles(ctx, particles) {
    for (const p of particles) {
      const lifeRatio = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = lifeRatio * (p.alpha ?? 1);
      if (p.kind === 'smoke') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + (1 - lifeRatio) * 1.1), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'spark' || p.kind === 'debris') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle || 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.25, p.size, p.size * 0.5);
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, lifeRatio * 4);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + (1 - lifeRatio) * 2.2), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * lifeRatio, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawProjectiles(ctx, bullets) {
    for (const b of bullets) {
      if (b.isEnemy) {
        // Crisp crimson-orange enemy tracer
        ctx.strokeStyle = '#ff6b4a';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.022, b.y - b.vy * 0.022);
        ctx.stroke();
        ctx.fillStyle = '#ffd6a5';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Golden brass player MG tracer
        ctx.strokeStyle = b.overdrive ? '#fff1a8' : '#f7c95c';
        ctx.lineWidth = b.overdrive ? 3.1 : 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.024, b.y - b.vy * 0.024);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawFloatingTexts(ctx, texts) {
    for (const t of texts) {
      const ratio = Math.max(0, t.life / t.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.6);
      ctx.font = t.big ? 'bold 19px Georgia, serif' : 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(14, 20, 28, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }

  function drawWindLines(ctx, w, h, player, time) {
    if (!player || (!player.rolling && !player.looping && player.speed < 385)) return;
    const intensity = player.rolling || player.looping ? 1 : (player.speed - 385) / 120;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 250, 238, ${Math.min(0.32, intensity * 0.26)})`;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 12; i++) {
      const seed = i * 73.1;
      const x = ((seed - time * (player.speed * 1.9)) % (w + 120) + (w + 120)) % (w + 120) - 60;
      const y = h * 0.14 + ((i * 97) % (h * 0.7));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 44 * intensity, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawOverlayFeedback(ctx, w, h, damageFlash, dodgeFlash, time) {
    // Subtle vintage film vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(12, 16, 24, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Low altitude ground-proximity subtle warning edge when skimming rooftops
    if (damageFlash > 0) {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
      g.addColorStop(0, 'rgba(214, 45, 45, 0)');
      g.addColorStop(1, `rgba(214, 45, 45, ${damageFlash * 0.48})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    if (dodgeFlash > 0) {
      ctx.strokeStyle = `rgba(239, 198, 110, ${dodgeFlash * 0.6})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
    }
  }

  return {
    createScenery,
    drawSky,
    drawForegroundClouds,
    drawLandscape,
    drawPlayerPlane,
    drawEnemyPlane,
    drawPickup,
    drawBomb,
    drawParticles,
    drawProjectiles,
    drawFloatingTexts,
    drawWindLines,
    drawOverlayFeedback
  };
})();
