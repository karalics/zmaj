window.ZmajI18N = (() => {
  const STORAGE_KEY = 'zmaj_fizir_lang';
  const DEFAULT_LANG = 'sr';
  const SUPPORTED = ['sr', 'en', 'de'];

  const DICT = {
    sr: {
      htmlLang: 'sr-Latn',
      locale: 'sr-Latn-RS',
      docTitle: 'ZMAJ FIZIR — Vazdušna borba iznad Beograda i Zemuna',
      canvasAria: 'Zmaj Fizir polje za vazdušnu borbu',
      factoryName: 'ФАБРИКА АЕРОПЛАНА И ХИДРОАВИОНА „ЗМАЈ“',
      factorySub: 'ЗЕМУН · БЕОГРАД · KRALJEVINA SHS',
      menuSubtitle: 'Vazdušna borba dvokrilaca iznad Beograda, Save i Dunava',
      secAircraft: '1 · IZBOR AVIONA (HANGAR ZEMUN)',
      highscoreLabel: 'REKORD U LETAČKOJ KNJIZI: {score}',
      secControls: '2 · KONTROLE',
      kbdSpace: 'RAZMAK',
      keyFly: 'Letenje i zaokret',
      keyFire: 'Dvostruki mitraljez (Darne 7,92 mm)',
      keyRoll: 'Valjak (izbegavanje)',
      keyLoop: 'Petlja (vertikalni zaokret)',
      secOptions: '3 · OPCIJE',
      optKeyboard: 'Tastatura',
      optMouse: 'Miš + Tastatura',
      soundOn: 'Zvuk: Uključen',
      soundOff: 'Zvuk: Isključen',
      soundPauseOn: 'Zvuk: Uključen',
      soundPauseOff: 'Zvuk: Isključen',
      kbDesc: 'Klasična kontrola vazdušne borbe: <b>A/D</b> ili <b>←/→</b> skreće, <b>W/S</b> ili <b>↑/↓</b> penje i obrušava, <b>Razmak</b> puca.',
      mouseDesc: 'Miš upravlja dvokrilcem, <b>levi klik</b> puca iz mitraljeza, <b>desni klik</b> izvodi valjak. Tastatura takođe radi!',
      btnStart: '✦ ZAPOČNI BORBU IZNAD BEOGRADA ✦',
      footerNote: 'Odbrani Bežaniju, Kalemegdan i Zemun od neprijateljskih izviđača, lovaca i bombardera.',

      hudPlaneSub: '{code} · Zemun · Dvokrilac',
      hudHull: 'TRUP',
      hudRoll: 'Valjak',
      hudLoop: 'Petlja',
      hudWave: 'TALAS {n}',
      hudRadioTag: 'VEZA',
      hudRadioDefault: 'Zemaljska stanica Bežanija spremna.',
      hudScore: 'BODOVI',
      hudCombo: 'SERIJA',
      hudCity: 'BEOGRAD I ZEMUN',
      hudBossWarn: '⚠ NEPRIJATELJSKI AS U NALETU',
      hudBossName: 'CRVENI DVOKRILAC · NEPRIJATELJSKI AS',
      hudOrder: 'BORENI ZADATAK',
      hintKb: '<span><b>A/D</b> ili <b>←/→</b> Let i zaokret</span><span><b>W/S</b> ili <b>↑/↓</b> Penjanje / obrušavanje</span><span><b>RAZMAK</b> Mitraljez</span><span><b>SHIFT</b> Valjak</span><span><b>E</b> Petlja</span>',
      hintMouse: '<span><b>MIŠ</b> Penjanje / skretanje</span><span><b>LEVI KLIK</b> Vatra</span><span><b>DESNI KLIK / SHIFT</b> Valjak</span><span><b>E</b> Petlja</span>',
      gaugeSpeed: 'BRZINA',
      gaugeAlt: 'VISINA',
      gaugeKills: 'OBORENO',
      btnMuteTitle: 'Uključi/isključi zvuk (M)',
      btnPauseTitle: 'Pauza (P / Esc)',

      pauseKicker: 'LET PAUZIRAN',
      pauseTitle: 'Motor u praznom hodu',
      pauseDesc: 'Vazdušni prostor iznad Beograda čuva tvoj sledeći kurs presretanja.',
      btnResume: 'NASTAVI LET',
      btnBackHangar: 'NAZAD U HANGAR',
      btnBackHangarShort: 'U HANGAR',

      reportKickerCity: 'IZVEŠTAJ SA ZADATKA · ODBRANA PROBIJENA',
      reportKickerPlayer: 'IZVEŠTAJ SA ZADATKA · KNJIGA LETENJA BEŽANIJA',
      reportTitleCity: 'Beograd i Zemun su pali',
      reportTitlePlayer: 'Zmaj Fizir oboren iznad Beograda',
      reportRank: 'ČIN: {rank}',
      statScore: 'BODOVI',
      statWave: 'TALAS',
      statKills: 'OBORENO',
      statCombo: 'NAJBOLJA SERIJA',
      reportSummary: 'Izbegavanja valjkom: {dodges} · Odbrana Beograda: {city}% · Izviđači: {recon} · Lovci: {fighter} · Bombarderi: {bomber} · Asovi: {ace}',
      recordBadge: '★ NOVI REKORD U KNJIZI LETENJA ★',
      btnRestart: 'POKRENI PONOVO',

      statSpeed: 'Brzina',
      statAgility: 'Okretnost',
      statArmor: 'Oklop',
      statFirepower: 'Vatra',

      aircraft: {
        'fizir-fn': {
          tag: 'Uravnotežen',
          desc: 'Čuveni srpski dvokrilac iz Zemuna. Uravnotežen, pouzdan i okretan u vazdušnoj borbi.'
        },
        'fizir-light': {
          tag: 'Laki lovac',
          desc: 'Laki presretač 6. lovačkog puka. Izuzetno okretan sa munjevitim valjkom.'
        },
        'fizir-heavy': {
          tag: 'Oklopljen',
          desc: 'Ojačani čelični okvir i snažni dvostruki mitraljezi. Izdržljiv i razoran protiv bombardera.'
        }
      },

      enemies: {
        recon: { name: 'Izviđač (He-46)', shortName: 'Izviđač' },
        fighter: { name: 'Lovački avion (CR.32)', shortName: 'Lovac' },
        bomber: { name: 'Obrušavajući bombarder (Ju-87)', shortName: 'Bombarder' },
        ace: { name: 'Neprijateljski as', shortName: 'AS' }
      },

      waves: {
        1: {
          title: 'Izviđanje na Savi',
          subtitle: 'Presretni neprijateljske izviđače iznad Save',
          radio: '„Zmaj-01, ovde zemaljska stanica Bežanija! Neprijateljski izviđači primećeni iznad Save.“'
        },
        2: {
          title: 'Uzbuna nad Kalemegdanom',
          subtitle: 'Neprijateljski lovci napadaju tvrđavu',
          radio: '„Pažnja, Zmaj-01! Neprijateljski lovci približavaju se tvrđavi Kalemegdan!“'
        },
        3: {
          title: 'Bombarderi nad Zemunom',
          subtitle: 'Spreči bombardovanje srpske infrastrukture!',
          radio: '„Hitno! Neprijateljski obrušavajući bombarderi nad Zemunom — ne smeju proći!“'
        },
        4: {
          title: 'Neprijateljski as',
          subtitle: 'Crveni dvokrilac izaziva te iznad Beograda',
          radio: '„Poruka sa aerodroma: Neprijateljski as je u vazdušnom prostoru! Srećno, Zmaj-01!“'
        },
        endlessAce: {
          title: 'Veliki napad na Beograd',
          subtitle: 'Neprijateljski as prati bombardere iznad Dunava i Save',
          radio: '„Crvena uzbuna! Neprijateljski as i bombarderi iznad Dunava!“'
        },
        endlessNormal: {
          title: 'Vazdušna odbrana Srbije',
          subtitle: 'Ojačane neprijateljske snage probijaju front',
          radio: '„Novi talas neprijatelja br. {n} približava se Beogradu — izdrži!“'
        }
      },

      praises: [
        'POGODAK!',
        'ČIST POGODAK!',
        'DVOSTRUKI POGODAK!',
        'NEBO IZNAD BEOGRADA!',
        'ZEMUNSKI AS!'
      ],

      ranks: {
        cadet: 'Letarski kadet',
        subLt: 'Potporučnik',
        lt: 'Poručnik',
        capt: 'Kapetan vazduhoplovstva',
        ace: 'Zemunski as',
        hero: 'Heroj Beograda'
      },

      combat: {
        waveMission: 'ZADATAK IZNAD BEOGRADA · TALAS {n}',
        waveClearedTag: 'VAZDUŠNI PROSTOR PRIVREMENO SLOBODAN',
        waveClearedTitle: 'TALAS {n} ODBRANJEN',
        waveClearedSub: 'Ekipe za popravku u Bežaniji · Bonus +{pts} bodova',
        waveClearedFloat: 'TALAS ODBRANJEN +{pts}',
        radioWaveCleared: '„Odličan let, Zmaj-01! Sledeći neprijateljski odred u naletu — ekipa je spremna!“',
        radioBomberSpawn: '„Pažnja, Zmaj-01! Obrušavajući bombarder u naletu na Beograd!“',
        radioAceSpawn: '„Oprez! Crveni dvokrilac — neprijateljski as napada!“',
        radioBomberKilled: '„Bombarder oboren iznad Zemuna! {extra}“',
        radioAceKilled: '„Fantastično, Zmaj-01! Neprijateljski as pada u plamenu iznad Save!“',
        radioAceTitle: 'AS PORAŽEN',
        radioAceSub: 'NEPRIJATELJSKI AS OBOREN',
        radioAcePts: '+{pts} bodova za Beograd!',
        radioPlayerDown: '„Zmaj-01 pogođen! Ekipa za spasavanje u pripravnosti — let prekinut.“',
        radioHeavyDamage: '„Pažnja Zmaj-01! Gust dim — trup ozbiljno oštećen!“',
        radioBombImpact: '„Eksplozija u Zemunu! Odbrana Beograda opada — presretni bombardere!“',
        radioRepair: '„Terenska popravka preuzeta! Trup ponovo ispravan.“',
        radioOverdrive: '„Municiona kutija preuzeta — dvostruki mitraljez u brzoj vatri!“',
        radioCitySave: '„Protivavionska podrška Bežanija aktivna — bolja zaštita vazdušnog prostora!“',
        floatCitySaved: ' · BEOGRAD SAČUVAN +{pts}!',
        floatAceDown: 'NEPRIJATELJSKI AS OBOREN',
        floatPointsBelgrade: '+{pts} bodova za Beograd!',
        floatDodge: 'IZBEGNUTO! +50',
        floatBombHit: 'POGODAK BOMBE! -{dmg}%',
        floatRepair: '+{hp} POPRAVKA',
        floatOverdrive: 'MG POJAČANJE!',
        floatCityProtect: 'ZAŠTITA BEOGRADA +{pct}%'
      }
    },

    en: {
      htmlLang: 'en',
      locale: 'en-US',
      docTitle: 'ZMAJ FIZIR — Aerial Combat Over Belgrade & Zemun',
      canvasAria: 'Zmaj Fizir aerial combat playfield',
      factoryName: 'ЗМАЈ AIRCRAFT & SEAPLANE FACTORY',
      factorySub: 'ZEMUN · BELGRADE · KINGDOM OF SHS',
      menuSubtitle: 'Biplane aerial combat over Belgrade, Sava & Danube',
      secAircraft: '1 · SELECT AIRCRAFT (ZEMUN HANGAR)',
      highscoreLabel: 'FLIGHT LOG RECORD: {score}',
      secControls: '2 · CONTROLS',
      kbdSpace: 'SPACE',
      keyFly: 'Fly & Turn',
      keyFire: 'Twin MGs (Darne 7.92 mm)',
      keyRoll: 'Barrel Roll (evasion)',
      keyLoop: 'Looping (vertical turn)',
      secOptions: '3 · OPTIONS',
      optKeyboard: 'Keyboard',
      optMouse: 'Mouse + Keyboard',
      soundOn: 'Sound: On',
      soundOff: 'Sound: Off',
      soundPauseOn: 'Sound: On',
      soundPauseOff: 'Sound: Off',
      kbDesc: 'Classic dogfight controls: <b>A/D</b> or <b>←/→</b> steer & turn, <b>W/S</b> or <b>↑/↓</b> climb and dive, <b>Space</b> fires.',
      mouseDesc: 'Mouse steers the biplane, <b>left click</b> fires MGs, <b>right click</b> performs a barrel roll. Keyboard works too!',
      btnStart: '✦ START MISSION OVER BELGRADE ✦',
      footerNote: 'Defend Bežanija, Kalemegdan & Zemun against enemy recon planes, fighters and bombers.',

      hudPlaneSub: '{code} · Zemun · Biplane',
      hudHull: 'HULL',
      hudRoll: 'Barrel Roll',
      hudLoop: 'Looping',
      hudWave: 'WAVE {n}',
      hudRadioTag: 'RADIO',
      hudRadioDefault: 'Bežanija ground station ready.',
      hudScore: 'SCORE',
      hudCombo: 'STREAK',
      hudCity: 'BELGRADE & ZEMUN',
      hudBossWarn: '⚠ ENEMY ACE INBOUND',
      hudBossName: 'RED BIPLANE · ENEMY ACE',
      hudOrder: 'MISSION ORDER',
      hintKb: '<span><b>A/D</b> or <b>←/→</b> Fly & Turn</span><span><b>W/S</b> or <b>↑/↓</b> Climb / Dive</span><span><b>SPACE</b> MG Fire</span><span><b>SHIFT</b> Barrel Roll</span><span><b>E</b> Looping</span>',
      hintMouse: '<span><b>MOUSE</b> Climb / Steer</span><span><b>LEFT CLICK</b> MG Fire</span><span><b>RIGHT CLICK / SHIFT</b> Barrel Roll</span><span><b>E</b> Looping</span>',
      gaugeSpeed: 'SPEED',
      gaugeAlt: 'ALTITUDE',
      gaugeKills: 'KILLS',
      btnMuteTitle: 'Toggle sound (M)',
      btnPauseTitle: 'Pause (P / Esc)',

      pauseKicker: 'FLIGHT PAUSED',
      pauseTitle: 'Engine Idling',
      pauseDesc: 'The skies over Belgrade await your next intercept course.',
      btnResume: 'RESUME MISSION',
      btnBackHangar: 'BACK TO HANGAR',
      btnBackHangarShort: 'TO HANGAR',

      reportKickerCity: 'MISSION REPORT · DEFENSE BREACHED',
      reportKickerPlayer: 'MISSION REPORT · BEŽANIJA FLIGHT LOG',
      reportTitleCity: 'Belgrade & Zemun Have Fallen',
      reportTitlePlayer: 'Zmaj Fizir Shot Down Over Belgrade',
      reportRank: 'RANK: {rank}',
      statScore: 'SCORE',
      statWave: 'WAVE REACHED',
      statKills: 'KILLS',
      statCombo: 'BEST STREAK',
      reportSummary: 'Barrel roll dodges: {dodges} · Belgrade integrity: {city}% · Recon: {recon} · Fighters: {fighter} · Bombers: {bomber} · Aces: {ace}',
      recordBadge: '★ NEW FLIGHT LOG RECORD ★',
      btnRestart: 'FLY AGAIN',

      statSpeed: 'Speed',
      statAgility: 'Agility',
      statArmor: 'Armor',
      statFirepower: 'Firepower',

      aircraft: {
        'fizir-fn': {
          tag: 'Balanced',
          desc: 'The famous Serbian biplane from Zemun. Balanced, reliable and agile in turning dogfights.'
        },
        'fizir-light': {
          tag: 'Light Fighter',
          desc: 'Light interceptor for the 6th Fighter Regiment. Extremely agile with a lightning-fast barrel roll.'
        },
        'fizir-heavy': {
          tag: 'Armored',
          desc: 'Reinforced steel-tube frame with heavy twin machine guns. Tough and devastating against bombers.'
        }
      },

      enemies: {
        recon: { name: 'Recon (He-46)', shortName: 'Recon' },
        fighter: { name: 'Fighter (CR.32)', shortName: 'Fighter' },
        bomber: { name: 'Dive Bomber (Ju-87)', shortName: 'Bomber' },
        ace: { name: 'Enemy Ace', shortName: 'ACE' }
      },

      waves: {
        1: {
          title: 'Reconnaissance on the Sava',
          subtitle: 'Intercept enemy scout planes over the Sava',
          radio: '„Zmaj-01, this is Bežanija ground station! Enemy recon planes spotted over the Sava.“'
        },
        2: {
          title: 'Alert Over Kalemegdan',
          subtitle: 'Enemy fighters are attacking the fortress',
          radio: '„Attention, Zmaj-01! Enemy fighters approaching Kalemegdan Fortress!“'
        },
        3: {
          title: 'Bombers Bound for Zemun',
          subtitle: 'Prevent bomb hits on Serbian infrastructure!',
          radio: '„Urgent! Enemy dive bombers inbound for Zemun — do not let them through!“'
        },
        4: {
          title: 'The Enemy Ace',
          subtitle: 'A red biplane challenges you over Belgrade',
          radio: '„Airfield dispatch: Enemy ace is in the airspace! Good hunting, Zmaj-01!“'
        },
        endlessAce: {
          title: 'Major Raid on Belgrade',
          subtitle: 'Enemy ace escorts bombers over the Danube & Sava',
          radio: '„Red alert! Enemy ace and bombers over the Danube!“'
        },
        endlessNormal: {
          title: 'Air Defense Over Serbia',
          subtitle: 'Reinforced enemy squadrons breaking through the front',
          radio: '„New enemy wave #{n} approaching Belgrade — hold the line!“'
        }
      },

      praises: [
        'HIT!',
        'CLEAN HIT!',
        'DOUBLE HIT!',
        'SKIES OF BELGRADE!',
        'ACE OF ZEMUN!'
      ],

      ranks: {
        cadet: 'Flight Cadet',
        subLt: 'Sub-Lieutenant',
        lt: 'First Lieutenant',
        capt: 'Air Force Captain',
        ace: 'Ace of Zemun',
        hero: 'Hero of Belgrade'
      },

      combat: {
        waveMission: 'MISSION OVER BELGRADE · WAVE {n}',
        waveClearedTag: 'AIRSPACE TEMPORARILY CLEAR',
        waveClearedTitle: 'WAVE {n} SECURED',
        waveClearedSub: 'Repair crews in Bežanija · Bonus +{pts} points',
        waveClearedFloat: 'WAVE SECURED +{pts}',
        radioWaveCleared: '„Clean flying, Zmaj-01! Next enemy formation inbound — repair crew standing by!“',
        radioBomberSpawn: '„Warning, Zmaj-01! Dive bomber inbound for Belgrade!“',
        radioAceSpawn: '„Watch out! The red biplane — enemy ace attacking!“',
        radioBomberKilled: '„Bomber shot down over Zemun! {extra}“',
        radioAceKilled: '„Outstanding, Zmaj-01! Enemy ace falls in flames over the Sava!“',
        radioAceTitle: 'ACE DEFEATED',
        radioAceSub: 'ENEMY ACE SHOT DOWN',
        radioAcePts: '+{pts} points for Belgrade!',
        radioPlayerDown: '„Zmaj-01 hit! Rescue crew alerted — mission aborted.“',
        radioHeavyDamage: '„Warning Zmaj-01! Heavy smoke — airframe badly damaged!“',
        radioBombImpact: '„Impact in Zemun! Belgrade integrity dropped — intercept the bombers!“',
        radioRepair: '„Field repair recovered! Airframe restored.“',
        radioOverdrive: '„Cooling & ammo crate recovered — twin MGs rapid fire!“',
        radioCitySave: '„Bežanija flak support active — airspace better protected!“',
        floatCitySaved: ' · BELGRADE SAVED +{pts}!',
        floatAceDown: 'ENEMY ACE SHOT DOWN',
        floatPointsBelgrade: '+{pts} points for Belgrade!',
        floatDodge: 'DODGED! +50',
        floatBombHit: 'BOMB HIT! -{dmg}%',
        floatRepair: '+{hp} REPAIR',
        floatOverdrive: 'MG OVERDRIVE!',
        floatCityProtect: 'BELGRADE DEFENSE +{pct}%'
      }
    },

    de: {
      htmlLang: 'de',
      locale: 'de-DE',
      docTitle: 'ZMAJ FIZIR — Luftkampf über Belgrad & Zemun',
      canvasAria: 'Zmaj Fizir Luftkampf Spielfeld',
      factoryName: 'ФАБРИКА АЕРОПЛАНА И ХИДРОАВИОНА „ЗМАЈ“',
      factorySub: 'ЗЕМУН · БЕОГРАД · KRALJEVINA SHS',
      menuSubtitle: 'Doppeldecker-Luftkampf über Belgrad, Save & Donau',
      secAircraft: '1 · MASCHINENWAHL (HANGAR ZEMUN)',
      highscoreLabel: 'FLUGBUCH-REKORD: {score}',
      secControls: '2 · STEUERUNG',
      kbdSpace: 'LEERTASTE',
      keyFly: 'Fliegen & Wenden',
      keyFire: 'Zwillings-MG (Darne 7,92 mm)',
      keyRoll: 'Fassrolle (Ausweichrolle)',
      keyLoop: 'Looping (Vertikalwende)',
      secOptions: '3 · OPTIONEN',
      optKeyboard: 'Tastatur-Steuerung',
      optMouse: 'Maus + Tastatur',
      soundOn: 'Sound: An',
      soundOff: 'Sound: Aus',
      soundPauseOn: 'Ton: An',
      soundPauseOff: 'Ton: Aus',
      kbDesc: 'Klassische Dogfight-Steuerung: <b>A/D</b> oder <b>←/→</b> lenkt &amp; wendet, <b>W/S</b> oder <b>↑/↓</b> steigt und stürzt, <b>Leertaste</b> feuert.',
      mouseDesc: 'Maus bewegt den Doppeldecker, <b>Linksklick</b> feuert die MGs, <b>Rechtsklick</b> macht eine Fassrolle. Tastatur funktioniert ebenfalls!',
      btnStart: '✦ EINSATZ ÜBER BELGRAD STARTEN ✦',
      footerNote: 'Schütze Bežanija, Kalemegdan & Zemun vor feindlichen Aufklärern, Jägern und Bombern.',

      hudPlaneSub: '{code} · Zemun · Doppeldecker',
      hudHull: 'RUMPF',
      hudRoll: 'Fassrolle',
      hudLoop: 'Looping',
      hudWave: 'WELLE {n}',
      hudRadioTag: 'FUNK',
      hudRadioDefault: 'Bodenstation Bežanija bereit.',
      hudScore: 'PUNKTE',
      hudCombo: 'SERIE',
      hudCity: 'BELGRAD & ZEMUN',
      hudBossWarn: '⚠ FEINDLICHES ASS IM ANFLUG',
      hudBossName: 'ROTER DOPPELDECKER · FEINDLICHES ASS',
      hudOrder: 'EINSATZBEFEHL',
      hintKb: '<span><b>A/D</b> oder <b>←/→</b> Flug &amp; Wende</span><span><b>W/S</b> oder <b>↑/↓</b> Steigen / Sturz</span><span><b>LEER</b> MG-Feuer</span><span><b>SHIFT</b> Fassrolle</span><span><b>E</b> Looping</span>',
      hintMouse: '<span><b>MAUS</b> Steigen / Lenken</span><span><b>LINKSKLICK</b> MG-Feuer</span><span><b>RECHTSKLICK / SHIFT</b> Fassrolle</span><span><b>E</b> Looping</span>',
      gaugeSpeed: 'FAHRT',
      gaugeAlt: 'HÖHE',
      gaugeKills: 'ABSCHÜSSE',
      btnMuteTitle: 'Ton umschalten (M)',
      btnPauseTitle: 'Pause (P / Esc)',

      pauseKicker: 'FLUG PAUSE',
      pauseTitle: 'Motor im Leerlauf',
      pauseDesc: 'Der Luftraum über Belgrad wartet auf Ihren nächsten Abfangkurs.',
      btnResume: 'EINSATZ FORTSETZEN',
      btnBackHangar: 'ZURÜCK ZUM HANGAR',
      btnBackHangarShort: 'ZUM HANGAR',

      reportKickerCity: 'EINSATZBERICHT · VERTEIDIGUNG GEBROCHEN',
      reportKickerPlayer: 'EINSATZBERICHT · FLUGBUCH BEŽANIJA',
      reportTitleCity: 'Belgrad & Zemun gefallen',
      reportTitlePlayer: 'Zmaj Fizir über Belgrad abgeschossen',
      reportRank: 'DIENSTGRAD: {rank}',
      statScore: 'PUNKTE',
      statWave: 'ERREICHTE WELLE',
      statKills: 'ABSCHÜSSE',
      statCombo: 'BESTE SERIE',
      reportSummary: 'Ausweichrollen: {dodges} · Belgrad-Integrität: {city}% · Aufklärer: {recon} · Jäger: {fighter} · Bomber: {bomber} · Asse: {ace}',
      recordBadge: '★ NEUER FLUGBUCH-REKORD ★',
      btnRestart: 'ERNEUT STARTEN',

      statSpeed: 'Tempo',
      statAgility: 'Wendigkeit',
      statArmor: 'Panzerung',
      statFirepower: 'Feuerkraft',

      aircraft: {
        'fizir-fn': {
          tag: 'Ausgewogen',
          desc: 'Der berühmte serbische Doppeldecker aus Zemun. Ausgewogen, zuverlässig und agil im Kurvenkampf.'
        },
        'fizir-light': {
          tag: 'Leichtjäger',
          desc: 'Leichter Abfangjäger für das 6. Jagdregiment. Extrem wendig mit blitzschneller Fassrolle.'
        },
        'fizir-heavy': {
          tag: 'Gepanzert',
          desc: 'Verstahlter Rumpf mit verstärkter Zwillingsbewaffnung. Hält Treffer aus und zerlegt Bomber mühelos.'
        }
      },

      enemies: {
        recon: { name: 'Aufklärer (He-46)', shortName: 'Aufklärer' },
        fighter: { name: 'Jagdflieger (CR.32)', shortName: 'Jäger' },
        bomber: { name: 'Sturzkampfbomber (Ju-87)', shortName: 'Bomber' },
        ace: { name: 'Feindliches Ass', shortName: 'ASS' }
      },

      waves: {
        1: {
          title: 'Aufklärung an der Save',
          subtitle: 'Feindliche Aufklärer über der Save abfangen',
          radio: '„Zmaj-01, hier Bodenstation Bežanija! Feindliche Aufklärer über der Save gesichtet.“'
        },
        2: {
          title: 'Alarm über Kalemegdan',
          subtitle: 'Feindliche Jagdflieger greifen die Festung an',
          radio: '„Achtung, Zmaj-01! Feindjäger nähern sich der Festung Kalemegdan!“'
        },
        3: {
          title: 'Bomber im Anflug auf Zemun',
          subtitle: 'Verhindere Bombentreffer auf die serbische Infrastruktur!',
          radio: '„Dringend! Feindliche Sturzkampfbomber im Anflug auf Zemun — nicht durchlassen!“'
        },
        4: {
          title: 'Das feindliche Ass',
          subtitle: 'Ein roter Doppeldecker fordert dich über Belgrad heraus',
          radio: '„Funkspruch vom Flughafen: Das feindliche Ass ist im Luftraum! Viel Erfolg, Zmaj-01!“'
        },
        endlessAce: {
          title: 'Großangriff auf Belgrad',
          subtitle: 'Feindliches Ass eskortiert Bomber über Donau & Save',
          radio: '„Alarmstufe Rot! Feindliches Ass und Bomber über der Donau!“'
        },
        endlessNormal: {
          title: 'Luftsicherung über Serbien',
          subtitle: 'Verstärkte Feindverbände durchbrechen die Front',
          radio: '„Neue Feindwelle Nummer {n} nähert sich Belgrad — halten Sie durch!“'
        }
      },

      praises: [
        'TREFFER!',
        'SAUBERER TREFFER!',
        'DOPPELTREFFER!',
        'HIMMEL ÜBER BELGRAD!',
        'ASS VON ZEMUN!'
      ],

      ranks: {
        cadet: 'Flugkadett',
        subLt: 'Unterleutnant',
        lt: 'Oberleutnant',
        capt: 'Hauptmann der Luftwaffe',
        ace: 'Ass von Zemun',
        hero: 'Held von Belgrad'
      },

      combat: {
        waveMission: 'EINSATZ ÜBER BELGRAD · WELLE {n}',
        waveClearedTag: 'LUFTRAUM VORÜBERGEHEND FREI',
        waveClearedTitle: 'WELLE {n} GESICHERT',
        waveClearedSub: 'Reparaturtrupps in Bežanija · Bonus +{pts} Punkte',
        waveClearedFloat: 'WELLE GESICHERT +{pts}',
        radioWaveCleared: '„Sauber geflogen, Zmaj-01! Nächster Feindverband im Anflug — Reparaturtrupp ist bereit!“',
        radioBomberSpawn: '„Achtung, Zmaj-01! Sturzkampfbomber im Anflug auf Belgrad!“',
        radioAceSpawn: '„Vorsicht! Der rote Doppeldecker — das feindliche Ass greift an!“',
        radioBomberKilled: '„Bomber über Zemun abgeschossen! {extra}“',
        radioAceKilled: '„Phantastisch, Zmaj-01! Das feindliche Ass stürzt brennend über der Save ab!“',
        radioAceTitle: 'ASS BESIEGT',
        radioAceSub: 'FEINDLICHES ASS ABGESCHOSSEN',
        radioAcePts: '+{pts} Punkte für Belgrad!',
        radioPlayerDown: '„Zmaj-01 ist getroffen! Rettungstrupp alarmiert — Einsatz abgebrochen.“',
        radioHeavyDamage: '„Achtung Zmaj-01! Starke Rauchentwicklung — Rumpf schwer beschädigt!“',
        radioBombImpact: '„Einschlag in Zemun! Belgrad-Integrität gesunken — Bomber abfangen!“',
        radioRepair: '„Feldreparatur geborgen! Rumpf instand gesetzt.“',
        radioOverdrive: '„Kühlwasser & Munition geborgen — Zwillings-MG im Schnellfeuer!“',
        radioCitySave: '„Flak-Verstärkung Bežanija aktiv — Luftraum besser gesichert!“',
        floatCitySaved: ' · BELGRAD GERETTET +{pts}!',
        floatAceDown: 'FEINDLICHES ASS ABGESCHOSSEN',
        floatPointsBelgrade: '+{pts} Punkte für Belgrad!',
        floatDodge: 'AUSGEWICHEN! +50',
        floatBombHit: 'BOMBENTREFFER! -{dmg}%',
        floatRepair: '+{hp} REPARATUR',
        floatOverdrive: 'MG-ÜBERLADUNG!',
        floatCityProtect: 'BELGRAD-SCHUTZ +{pct}%'
      }
    }
  };

  const listeners = [];
  let currentLang = DEFAULT_LANG;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) {
      currentLang = saved;
    }
  } catch (_) {}

  function getLang() {
    return currentLang;
  }

  function getLocale() {
    return DICT[currentLang].locale || 'sr-Latn-RS';
  }

  function t(key, params = null) {
    const parts = key.split('.');
    let val = DICT[currentLang];
    for (const p of parts) {
      val = val && val[p] !== undefined ? val[p] : undefined;
    }
    if (val === undefined) {
      // Fallback to Serbian then English
      val = DICT.sr;
      for (const p of parts) {
        val = val && val[p] !== undefined ? val[p] : key;
      }
    }
    if (typeof val !== 'string') return val;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        val = val.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return val;
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    document.documentElement.lang = DICT[lang].htmlLang;
    document.title = DICT[lang].docTitle;
    listeners.forEach((fn) => fn(lang));
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  function applyDom(root = document) {
    document.documentElement.lang = DICT[currentLang].htmlLang;
    document.title = DICT[currentLang].docTitle;
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const txt = t(el.getAttribute('data-i18n-title'));
      el.setAttribute('title', txt);
      el.setAttribute('aria-label', txt);
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    root.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-btn') === currentLang);
    });
  }

  return {
    DEFAULT_LANG,
    SUPPORTED,
    getLang,
    getLocale,
    setLang,
    t,
    onChange,
    applyDom
  };
})();
