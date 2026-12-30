window.ZMAJ_CONFIG = (() => {
  const I18N = window.ZmajI18N;

  const AIRCRAFT = [
    {
      id: 'fizir-fn',
      name: 'Zmaj Fizir FN',
      code: 'ZMAJ-01',
      maxHp: 110,
      cruiseSpeed: 305,
      maxSpeed: 435,
      climbAccel: 940,
      gravityAccel: 620,
      turnBoost: 1.0,
      fireRate: 8.5,
      bulletSpeed: 890,
      bulletDamage: 16,
      spread: 0.032,
      rollCooldown: 1.85,
      rollDuration: 0.46,
      loopCooldown: 4.8,
      loopDuration: 1.05,
      firepowerDuration: 9.5,
      visualColor: '#e8d8b5',
      stripeColor: '#1d4472',
      stats: { speed: 3, agility: 4, armor: 3, firepower: 3 }
    },
    {
      id: 'fizir-light',
      name: 'Zmaj Fizir FN-L',
      code: 'ZMAJ-02',
      maxHp: 88,
      cruiseSpeed: 345,
      maxSpeed: 485,
      climbAccel: 1100,
      gravityAccel: 680,
      turnBoost: 1.24,
      fireRate: 9.5,
      bulletSpeed: 930,
      bulletDamage: 14,
      spread: 0.028,
      rollCooldown: 1.25,
      rollDuration: 0.44,
      loopCooldown: 3.4,
      loopDuration: 0.92,
      firepowerDuration: 10.5,
      visualColor: '#f1e3c6',
      stripeColor: '#b5242c',
      stats: { speed: 5, agility: 5, armor: 2, firepower: 3 }
    },
    {
      id: 'fizir-heavy',
      name: 'Zmaj Fizir FN-O',
      code: 'ZMAJ-04',
      maxHp: 145,
      cruiseSpeed: 275,
      maxSpeed: 395,
      climbAccel: 840,
      gravityAccel: 590,
      turnBoost: 0.88,
      fireRate: 7.4,
      bulletSpeed: 860,
      bulletDamage: 24,
      spread: 0.026,
      rollCooldown: 2.25,
      rollDuration: 0.50,
      loopCooldown: 5.4,
      loopDuration: 1.14,
      firepowerDuration: 8.5,
      visualColor: '#dcd0b4',
      stripeColor: '#2c4b35',
      stats: { speed: 2, agility: 3, armor: 5, firepower: 5 }
    }
  ];

  const ENEMY_TYPES = {
    recon: {
      id: 'recon',
      maxHp: 42,
      speed: 205,
      turnRate: 1.5,
      score: 150,
      fireInterval: 2.15,
      bulletSpeed: 440,
      bulletDamage: 7,
      burstCount: 2,
      burstDelay: 0.16,
      color: '#5f6a52',
      accent: '#394033',
      scale: 0.92,
      dropChance: 0.28,
      get name() { return I18N.t('enemies.recon.name'); },
      get shortName() { return I18N.t('enemies.recon.shortName'); }
    },
    fighter: {
      id: 'fighter',
      maxHp: 68,
      speed: 260,
      turnRate: 2.05,
      score: 260,
      fireInterval: 1.55,
      bulletSpeed: 525,
      bulletDamage: 9,
      burstCount: 3,
      burstDelay: 0.14,
      color: '#6a3634',
      accent: '#b8292f',
      scale: 1.0,
      dropChance: 0.35,
      get name() { return I18N.t('enemies.fighter.name'); },
      get shortName() { return I18N.t('enemies.fighter.shortName'); }
    },
    bomber: {
      id: 'bomber',
      maxHp: 135,
      speed: 175,
      turnRate: 1.05,
      score: 420,
      fireInterval: 2.4,
      bulletSpeed: 460,
      bulletDamage: 8,
      burstCount: 2,
      burstDelay: 0.18,
      color: '#3d4a3c',
      accent: '#c79a3b',
      scale: 1.24,
      dropChance: 0.85,
      get name() { return I18N.t('enemies.bomber.name'); },
      get shortName() { return I18N.t('enemies.bomber.shortName'); }
    },
    ace: {
      id: 'ace',
      maxHp: 230,
      speed: 305,
      turnRate: 2.45,
      score: 850,
      fireInterval: 1.25,
      bulletSpeed: 575,
      bulletDamage: 11,
      burstCount: 4,
      burstDelay: 0.12,
      color: '#8f1d23',
      accent: '#1a1c22',
      scale: 1.15,
      isBoss: true,
      dropChance: 1.0,
      get name() { return I18N.t('enemies.ace.name'); },
      get shortName() { return I18N.t('enemies.ace.shortName'); }
    }
  };

  const BASE_WAVES = [
    { wave: 1, spawns: ['recon', 'recon', 'recon'], spawnInterval: 2.6, skyMood: 0 },
    { wave: 2, spawns: ['fighter', 'recon', 'fighter', 'fighter'], spawnInterval: 2.2, skyMood: 0.25 },
    { wave: 3, spawns: ['bomber', 'fighter', 'bomber', 'recon'], spawnInterval: 2.8, skyMood: 0.5 },
    { wave: 4, spawns: ['ace', 'fighter', 'recon'], spawnInterval: 2.4, skyMood: 0.75 }
  ];

  function getWaveDef(waveNumber) {
    if (waveNumber <= BASE_WAVES.length) {
      const b = BASE_WAVES[waveNumber - 1];
      const loc = I18N.t(`waves.${waveNumber}`);
      return {
        wave: b.wave,
        title: loc.title,
        subtitle: loc.subtitle,
        radio: loc.radio,
        spawns: b.spawns.slice(),
        spawnInterval: b.spawnInterval,
        skyMood: b.skyMood
      };
    }
    const cycle = waveNumber - BASE_WAVES.length;
    const hasAce = waveNumber % 3 === 1;
    const spawns = ['fighter'];
    if (cycle >= 2) spawns.push('bomber');
    spawns.push('fighter');
    if (hasAce) spawns.push('ace');
    else spawns.push('fighter');
    if (waveNumber % 2 === 0) spawns.push('bomber');
    else spawns.push('recon');
    if (cycle >= 3) spawns.push('fighter');

    const loc = I18N.t(hasAce ? 'waves.endlessAce' : 'waves.endlessNormal', { n: waveNumber });
    return {
      wave: waveNumber,
      title: loc.title,
      subtitle: loc.subtitle,
      radio: loc.radio,
      spawns,
      spawnInterval: Math.max(1.55, 2.35 - cycle * 0.12),
      skyMood: Math.min(1, 0.75 + cycle * 0.06)
    };
  }

  function getComboPraise(idx) {
    const praises = I18N.t('praises');
    return praises[Math.min(praises.length - 1, Math.max(0, idx))];
  }

  const RANK_THRESHOLDS = [
    { minScore: 0, key: 'ranks.cadet' },
    { minScore: 600, key: 'ranks.subLt' },
    { minScore: 1500, key: 'ranks.lt' },
    { minScore: 2800, key: 'ranks.capt' },
    { minScore: 4500, key: 'ranks.ace' },
    { minScore: 7000, key: 'ranks.hero' }
  ];

  function getRank(score) {
    let key = RANK_THRESHOLDS[0].key;
    for (const r of RANK_THRESHOLDS) {
      if (score >= r.minScore) key = r.key;
    }
    return I18N.t(key);
  }

  const WORLD = {
    ceilingRatio: 0.14,
    groundRatio: 0.84,
    initialCityIntegrity: 100,
    bombCityDamage: 20,
    comboWindow: 5.0,
    maxComboMult: 6
  };

  return {
    AIRCRAFT,
    ENEMY_TYPES,
    getWaveDef,
    getComboPraise,
    getRank,
    WORLD
  };
})();
