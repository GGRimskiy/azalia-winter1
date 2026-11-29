/* ==========================================================================
   WINTER VINTAGE RADIO ENGINE (jazz.js — V6 · 9 СТАНЦИЙ + ТРЕСК КАМИНА)
   Атмосферные зимние мелодии:
   0. ❄️ «Let It Snow!» (тёплый рождественский свинг в духе Дина Мартина)
   1. 📻 Радио Мафии 2 · 1945 (Empire Bay Winter Jazz — сурдина, контрабас, винил)
   2. 🎬 «Ирония судьбы» · Кино СССР (лирический гитарный вальс Таривердиева)
   3. 🐎 «Три белых коня» · Чародеи (стремительная зимняя тройка и колокольчики)
   4. ❄️ «Январская вьюга» · Кино СССР (атмосферный советский ретро-грув 70-х)
   5. 🕰 «Пять минут» · Карнавальная ночь (весёлый новогодний ретро-свинг)
   6. 🏡 «Кабы не было зимы» · Простоквашино (уютная снежная шкатулка)
   7. 🏠 «Один дома» · Зимняя сказка (челеста, струнные и бубенцы)
   8. 🩰 «Щелкунчик» · Фея Драже (хрустальная челеста и пиццикато)

   + Поддержка своих реальных MP3-песен:
     Если положить в папку audio/ файл с именем mp3File (например,
     audio/let-it-snow.mp3 или audio/mafia2-radio.mp3), эта станция сама
     заиграет оригинальную песню! Без файлов сразу звучат встроенные ретро-аранжировки.
   ========================================================================== */
(function () {
  "use strict";

  const THEMES = [
    { id: "letitsnow",   short: "Let It Snow",    icon: "❄️", label: "«Let It Snow!» · Рождественский свинг",   mp3: "audio/let-it-snow.mp3",        stepMs: 340 },
    { id: "mafia2",      short: "Мафия 2 · 1945", icon: "📻", label: "Мафия 2 · Зимнее радио Empire Bay 1945",   mp3: "audio/mafia2-radio.mp3",       stepMs: 680 },
    { id: "irony",       short: "Ирония судьбы",  icon: "🎬", label: "«Ирония судьбы» · Вальс кино СССР",        mp3: "audio/irony-of-fate.mp3",      stepMs: 490 },
    { id: "threehorses", short: "Три белых коня", icon: "🐎", label: "«Три белых коня» · Чародеи (СССР)",        mp3: "audio/tri-belyh-konya.mp3",    stepMs: 310 },
    { id: "vyuga",       short: "Январская вьюга",icon: "🌬", label: "«Январская вьюга» · Кино СССР 70-х",       mp3: "audio/yanvarskaya-vyuga.mp3",  stepMs: 360 },
    { id: "carnival",    short: "Пять минут",     icon: "🕰", label: "«Пять минут» · Карнавальная ночь",         mp3: "audio/pyat-minut.mp3",         stepMs: 400 },
    { id: "prostokvash", short: "Простоквашино",  icon: "🏡", label: "«Кабы не было зимы» · Простоквашино",      mp3: "audio/kaby-ne-bylo-zimy.mp3",  stepMs: 420 },
    { id: "homealone",   short: "Один дома",      icon: "🏠", label: "«Один дома» · Зимняя сказка",             mp3: "audio/home-alone.mp3",         stepMs: 510 },
    { id: "nutcracker",  short: "Щелкунчик",      icon: "🩰", label: "«Щелкунчик» · Фея Драже",                  mp3: "audio/nutcracker.mp3",         stepMs: 380 }
  ];

  // Musical note frequencies (Hz)
  const N = {
    C2:65.41, D2:73.42, Eb2:77.78, E2:82.41, F2:87.31, Fs2:92.50, G2:98.00, Gs2:103.83, A2:110.00, Bb2:116.54, B2:123.47,
    C3:130.81, Cs3:138.59, D3:146.83, Eb3:155.56, E3:164.81, F3:174.61, Fs3:185.00, G3:196.00, Gs3:207.65, A3:220.00, Bb3:233.08, B3:246.94,
    C4:261.63, Cs4:277.18, D4:293.66, Eb4:311.13, E4:329.63, F4:349.23, Fs4:369.99, G4:392.00, Gs4:415.30, A4:440.00, Bb4:466.16, B4:493.88,
    C5:523.25, Cs5:554.37, D5:587.33, Eb5:622.25, E5:659.25, F5:698.46, Fs5:739.99, G5:783.99, Gs5:830.61, A5:880.00, Bb5:932.33, B5:987.77,
    C6:1046.50, D6:1174.66, E6:1318.51
  };

  /* 0. «LET IT SNOW!» — Swing Christmas Standard (F major, 8 eighth-steps per bar) */
  const LETITSNOW_BARS = [
    { bass: [N.F2, N.A2, N.C3, N.D3],  ch: [N.F3, N.A3, N.C4, N.E4],  mel: [N.C4, N.C4, N.C5, null, N.C5, N.Bb4, N.A4, N.G4] },
    { bass: [N.C2, N.E2, N.G2, N.Bb2], ch: [N.E3, N.Bb3,N.C4, N.G4],  mel: [N.F4, null, N.C4, null, null, N.C4, N.C4, N.C4] },
    { bass: [N.G2, N.Bb2,N.D3, N.F2],  ch: [N.G3, N.Bb3,N.D4, N.F4],  mel: [N.G4, null, N.F4, null, N.G4, null, N.F4, N.E4] },
    { bass: [N.C2, N.G2, N.Bb2,N.E2],  ch: [N.E3, N.Bb3,N.D4, N.G4],  mel: [N.D4, null, N.C4, null, null, N.C4, N.D4, N.E4] },
    { bass: [N.F2, N.A2, N.C3, N.D3],  ch: [N.F3, N.A3, N.C4, N.E4],  mel: [N.F4, null, N.A4, N.C5, N.D5, null, N.C5, N.Bb4] },
    { bass: [N.Bb2,N.D3, N.F3, N.D3],  ch: [N.F3, N.A3, N.Bb3,N.D4],  mel: [N.A4, null, N.G4, N.F4, N.G4, null, N.A4, null] },
    { bass: [N.G2, N.C3, N.Bb2,N.E2],  ch: [N.G3, N.Bb3,N.D4, N.E4],  mel: [N.G4, null, N.A4, N.G4, N.E4, null, N.C4, null] },
    { bass: [N.F2, N.C3, N.F2, N.C2],  ch: [N.F3, N.A3, N.C4, N.E4],  mel: [N.F4, null, N.A4, N.C5, N.F5, null, null, null] }
  ];

  /* 1. MAFIA 2 · EMPIRE BAY WINTER RADIO 1945 (Smoky 1940s Vintage Jazz Club) */
  const MAFIA2_PROG = [
    { root: N.F2,  walk: [N.F2,  N.A2,  N.Bb2, N.B2],  chord: [N.F3, N.A3, N.C4, N.E4, N.G4],  lead: [N.A4, N.C5, N.E5, N.D5] },
    { root: N.C2,  walk: [N.C3,  N.Bb2, N.A2,  N.G2],  chord: [N.E3, N.Bb3,N.D4, N.G4, N.A4],  lead: [N.G4, N.Bb4,N.D5, N.C5] },
    { root: N.D2,  walk: [N.D2,  N.F2,  N.A2,  N.C3],  chord: [N.D3, N.F3, N.A3, N.C4, N.E4],  lead: [N.A4, N.F4, N.E4, N.D4] },
    { root: N.G2,  walk: [N.G2,  N.B2,  N.D3,  N.F2],  chord: [N.F3, N.A3, N.B3, N.E4],        lead: [N.F4, N.A4, N.B4, N.G4] },
    { root: N.G2,  walk: [N.G2,  N.Bb2, N.D3,  N.C3],  chord: [N.G3, N.Bb3,N.D4, N.F4, N.A4],  lead: [N.Bb4,N.A4, N.G4, N.F4] },
    { root: N.C2,  walk: [N.C2,  N.E2,  N.G2,  N.Bb2], chord: [N.E3, N.Bb3,N.D4, N.E4, N.A4],  lead: [N.E4, N.G4, N.Bb4,N.A4] },
    { root: N.A2,  walk: [N.A2,  N.C3,  N.D2,  N.Gs2], chord: [N.G3, N.C4, N.E4, N.A4],        lead: [N.C5, N.A4, N.G4, N.F4] },
    { root: N.G2,  walk: [N.G2,  N.C3,  N.F2,  N.C2],  chord: [N.F3, N.Bb3,N.D4, N.E4],        lead: [N.G4, N.E4, N.F4, null] }
  ];

  /* 2. «ИРОНИЯ СУДЬБЫ» · Лирический зимний вальс СССР (3/4, A minor) */
  const IRONY_WALTZ = [
    { bass: N.A2, ch: [N.C4, N.E4],  mel: [N.E5, N.A5, N.C6] },
    { bass: N.A2, ch: [N.C4, N.E4],  mel: [N.B5, N.A5, N.E5] },
    { bass: N.D2, ch: [N.D4, N.F4],  mel: [N.F5, N.A5, N.D6] },
    { bass: N.D2, ch: [N.D4, N.F4],  mel: [N.C6, N.B5, N.A5] },
    { bass: N.G2, ch: [N.B3, N.D4],  mel: [N.G5, N.B5, N.D6] },
    { bass: N.C3, ch: [N.C4, N.E4],  mel: [N.C6, N.G5, N.E5] },
    { bass: N.F2, ch: [N.A3, N.C4],  mel: [N.A5, N.G5, N.F5] },
    { bass: N.E2, ch: [N.Gs3,N.B3],  mel: [N.E5, N.Gs5,N.B5] },
    { bass: N.A2, ch: [N.C4, N.E4],  mel: [N.C6, N.B5, N.A5] },
    { bass: N.D2, ch: [N.D4, N.F4],  mel: [N.F5, N.E5, N.D5] },
    { bass: N.E2, ch: [N.Gs3,N.D4],  mel: [N.E5, N.Gs5,N.B5] },
    { bass: N.A2, ch: [N.C4, N.E4],  mel: [N.A5, N.E5, N.A4] }
  ];

  /* 3. «ТРИ БЕЛЫХ КОНЯ» · Чародеи (D minor / F major sparkling galloping troika!) */
  const THREEHORSES_BARS = [
    { bass: [N.D2, N.A2, N.D3, N.A2], ch: [N.D4, N.F4, N.A4],  mel: [N.A4, N.D5, N.F5, N.E5, N.D5, N.A4, N.D5, N.F5] },
    { bass: [N.G2, N.D3, N.G2, N.D3], ch: [N.G3, N.Bb3,N.D4],  mel: [N.G5, null, N.F5, N.E5, N.D5, null, N.Bb4, null] },
    { bass: [N.C2, N.G2, N.C3, N.G2], ch: [N.C4, N.E4, N.G4],  mel: [N.E5, N.G5, N.Bb5,N.A5, N.G5, N.E5, N.G5, N.E5] },
    { bass: [N.F2, N.C3, N.A2, N.E2], ch: [N.F3, N.A3, N.C4],  mel: [N.F5, null, N.C5, null, N.A4, null, N.G4, N.A4] },
    { bass: [N.Bb2,N.F3, N.Bb2,N.F3], ch: [N.Bb3,N.D4, N.F4],  mel: [N.Bb4,N.D5, N.F5, N.D5, N.F5, N.G5, N.A5, N.F5] },
    { bass: [N.G2, N.D3, N.G2, N.D3], ch: [N.G3, N.Bb3,N.D4],  mel: [N.G5, null, N.E5, N.D5, N.E5, null, N.D5, N.C5] },
    { bass: [N.A2, N.E3, N.A2, N.E3], ch: [N.A3, N.Cs4,N.E4],  mel: [N.A4, N.Cs5,N.E5, N.G5, N.A5, null, N.G5, N.E5] },
    { bass: [N.D2, N.A2, N.D2, N.A2], ch: [N.D4, N.F4, N.A4],  mel: [N.D5, null, N.F5, N.A5, N.D6, null, null, null] }
  ];

  /* 4. «ЯНВАРСКАЯ ВЬЮГА» · Кино СССР 70-х (E minor dramatic cinematic winter groove) */
  const VYUGA_BARS = [
    { bass: [N.E2, N.E2, N.B2, N.E2], ch: [N.E3, N.G3, N.B3],  mel: [N.B4, N.E5, N.G5, null, N.Fs5, N.E5, N.D5, N.E5] },
    { bass: [N.C2, N.C2, N.G2, N.C2], ch: [N.C4, N.E4, N.G4],  mel: [N.E5, null, N.G5, N.A5, N.B5, null, N.G5, null] },
    { bass: [N.A2, N.A2, N.E3, N.A2], ch: [N.A3, N.C4, N.E4],  mel: [N.A5, N.G5, N.Fs5,N.E5, N.D5, null, N.C5, N.B4] },
    { bass: [N.B2, N.Fs2,N.B2, N.A2], ch: [N.B3, N.Eb4,N.Fs4], mel: [N.B4, null, N.Eb5,N.Fs5,N.B5, null, null, null] },
    { bass: [N.G2, N.G2, N.D3, N.G2], ch: [N.G3, N.B3, N.D4],  mel: [N.B5, N.A5, N.G5, N.Fs5,N.G5, null, N.D5, null] },
    { bass: [N.A2, N.A2, N.E3, N.C3], ch: [N.A3, N.C4, N.E4],  mel: [N.E5, N.Fs5,N.G5, N.A5, N.G5, N.Fs5,N.E5, null] },
    { bass: [N.B2, N.B2, N.Fs2,N.B2], ch: [N.B3, N.Eb4,N.Fs4], mel: [N.Fs5,N.E5, N.Eb5,N.E5, N.Fs5,null, N.B4, null] },
    { bass: [N.E2, N.B2, N.E2, N.B2], ch: [N.E3, N.G3, N.B3],  mel: [N.E5, null, N.G5, N.B5, N.E6, null, null, null] }
  ];

  /* 5. «ПЯТЬ МИНУТ» · Карнавальная ночь (4/4 joyful retro Soviet swing) */
  const CARNIVAL_BARS = [
    { bass: [N.C3, N.E2, N.G2, N.A2], ch: [N.E4, N.G4, N.C5], mel: [N.G5, N.E5, N.G5, N.C6] },
    { bass: [N.D2, N.F2, N.A2, N.B2], ch: [N.F4, N.A4, N.D5], mel: [N.A5, N.F5, N.A5, N.G5] },
    { bass: [N.G2, N.B2, N.D3, N.F2], ch: [N.F4, N.G4, N.B4], mel: [N.F5, N.G5, N.A5, N.B5] },
    { bass: [N.C3, N.G2, N.E2, N.G2], ch: [N.E4, N.G4, N.C5], mel: [N.C6, N.G5, N.E5, null] },
    { bass: [N.A2, N.C3, N.E3, N.G2], ch: [N.E4, N.A4, N.C5], mel: [N.E5, N.A5, N.C6, N.B5] },
    { bass: [N.D2, N.F2, N.A2, N.C3], ch: [N.F4, N.A4, N.C5], mel: [N.A5, N.G5, N.F5, N.D5] },
    { bass: [N.G2, N.A2, N.B2, N.D3], ch: [N.F4, N.G4, N.B4], mel: [N.G5, N.B5, N.D6, N.B5] },
    { bass: [N.C3, N.G2, N.C3, N.G2], ch: [N.E4, N.G4, N.C5], mel: [N.C6, null, N.G5, N.C6] }
  ];

  /* 6. «КАБЫ НЕ БЫЛО ЗИМЫ» · Простоквашино (G major cozy winter folk box) */
  const PROSTOKVASH_BARS = [
    { bass: [N.G2, N.D3, N.G2, N.D3], ch: [N.B3, N.D4, N.G4],  mel: [N.D5, N.G5, N.B5, N.A5] },
    { bass: [N.C3, N.G2, N.C3, N.G2], ch: [N.C4, N.E4, N.G4],  mel: [N.G5, N.E5, N.G5, N.C6] },
    { bass: [N.D2, N.A2, N.D2, N.A2], ch: [N.D4, N.Fs4,N.A4],  mel: [N.A5, N.Fs5,N.A5, N.G5] },
    { bass: [N.G2, N.D3, N.B2, N.D3], ch: [N.B3, N.D4, N.G4],  mel: [N.G5, N.D5, N.B4, null] },
    { bass: [N.E2, N.B2, N.E2, N.B2], ch: [N.E4, N.G4, N.B4],  mel: [N.E5, N.G5, N.B5, N.A5] },
    { bass: [N.A2, N.E3, N.A2, N.E3], ch: [N.C4, N.E4, N.A4],  mel: [N.A5, N.G5, N.E5, N.C5] },
    { bass: [N.D2, N.Fs2,N.A2, N.D3], ch: [N.D4, N.Fs4,N.A4],  mel: [N.D5, N.Fs5,N.A5, N.B5] },
    { bass: [N.G2, N.D3, N.G2, null], ch: [N.B3, N.D4, N.G4],  mel: [N.G5, null, N.D5, N.G5] }
  ];

  /* 7. «ОДИН ДОМА» · Зимняя сказка (3/4 magical celesta & strings) */
  const HOMEALONE_BARS = [
    { bass: N.C3, pad: [N.C4, N.E4, N.G4], mel: [N.E5, N.G5, N.C6] },
    { bass: N.G2, pad: [N.B3, N.D4, N.G4], mel: [N.B5, N.A5, N.G5] },
    { bass: N.A2, pad: [N.C4, N.E4, N.A4], mel: [N.A5, N.G5, N.E5] },
    { bass: N.E2, pad: [N.B3, N.E4, N.G4], mel: [N.G5, N.E5, N.D5] },
    { bass: N.F2, pad: [N.C4, N.F4, N.A4], mel: [N.F5, N.A5, N.C6] },
    { bass: N.C3, pad: [N.C4, N.E4, N.G4], mel: [N.G5, N.E5, N.C5] },
    { bass: N.D2, pad: [N.D4, N.F4, N.A4], mel: [N.D5, N.F5, N.A5] },
    { bass: N.G2, pad: [N.B3, N.D4, N.G4], mel: [N.G5, N.F5, N.D5] },
    { bass: N.C3, pad: [N.C4, N.E4, N.G4], mel: [N.E5, N.G5, N.C6] },
    { bass: N.A2, pad: [N.C4, N.E4, N.A4], mel: [N.D6, N.C6, N.A5] },
    { bass: N.F2, pad: [N.C4, N.F4, N.A4], mel: [N.C6, N.A5, N.G5] },
    { bass: N.G2, pad: [N.B3, N.D4, N.G4], mel: [N.G5, N.A5, N.B5] }
  ];

  /* 8. «ЩЕЛКУНЧИК» · Фея Драже (E minor sparkling ballet celesta) */
  const NUTCRACKER_SEQ = [
    [N.G5, N.E5, N.G5, N.Fs5, N.Eb5, N.E5, N.D5, N.D5],
    [N.Cs5,N.Cs5,N.C5, N.C5,  N.B4,  N.E5, N.C5, N.E5],
    [N.B4, null, N.G5, N.E5,  N.G5,  N.Fs5,N.B5, N.G5],
    [N.Fs5,N.E5, N.D5, N.Cs5, N.B4,  null, N.E5, N.G5]
  ];
  const NUTCRACKER_BASS = [N.E2, N.B2, N.C3, N.B2, N.E2, N.G2, N.A2, N.B2];

  const JazzEngine = {
    started: false,
    muted: false,
    ducked: false,
    usingMp3: false,
    autoRotate: true,
    themeIdx: 0,
    mp3Audio: null,
    ctx: null,
    masterGain: null,
    reverbSend: null,
    dryBus: null,
    crackleSource: null,
    stepTimer: null,
    rotateTimer: null,
    barIndex: 0,
    beatIndex: 0,
    onThemeChange: null,

    getThemes() { return THEMES; },
    getCurrentTheme() { return THEMES[this.themeIdx]; },

    async start() {
      if (this.started) {
        if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
        if (this.usingMp3 && this.mp3Audio && !this.muted) this.mp3Audio.play().catch(() => {});
        return;
      }
      this.started = true;
      this._initSynthContext();
      await this._activateCurrentTheme();

      // Gently auto-switch station every 58 seconds if no MP3 is playing
      this.rotateTimer = setInterval(() => {
        if (this.autoRotate && !this.muted && !this.usingMp3 && this.ctx && this.ctx.state === "running") {
          this.themeIdx = (this.themeIdx + 1) % THEMES.length;
          this._activateCurrentTheme();
          if (this.onThemeChange) this.onThemeChange(THEMES[this.themeIdx]);
        }
      }, 58000);
    },

    _tryMp3(url) {
      return new Promise((resolve) => {
        if (!url) return resolve(false);
        const a = new Audio();
        a.loop = true; a.preload = "auto"; a.volume = this.muted ? 0 : 0.44;
        let done = false;
        const finish = (ok) => { if (!done) { done = true; resolve(ok); } };
        a.oncanplaythrough = () => {
          if (this.mp3Audio) { this.mp3Audio.pause(); this.mp3Audio.src = ""; }
          this.mp3Audio = a;
          a.play().then(() => finish(true)).catch(() => finish(false));
        };
        a.onerror = () => finish(false);
        setTimeout(() => finish(false), 750);
        a.src = url;
      });
    },

    async _activateCurrentTheme() {
      const th = THEMES[this.themeIdx];
      if (this.stepTimer) { clearInterval(this.stepTimer); this.stepTimer = null; }
      if (this.mp3Audio) { this.mp3Audio.pause(); this.mp3Audio.currentTime = 0; }
      this.usingMp3 = false;

      // Check station's optional custom MP3 first
      const ok = await this._tryMp3(th.mp3);
      if (ok) {
        this.usingMp3 = true;
        this._applyVolume();
        return;
      }
      // Fallback to lush built-in retro arrangement!
      this.barIndex = 0;
      this.beatIndex = 0;
      this._applyVolume();
      this._scheduleBeat();
      this.stepTimer = setInterval(() => this._scheduleBeat(), th.stepMs);
    },

    setThemeById(id) {
      const idx = THEMES.findIndex((t) => t.id === id);
      if (idx === -1) return THEMES[this.themeIdx];
      this.themeIdx = idx;
      if (!this.started) this.start();
      else this._activateCurrentTheme();
      if (this.onThemeChange) this.onThemeChange(THEMES[this.themeIdx]);
      return THEMES[this.themeIdx];
    },

    nextTheme() {
      this.themeIdx = (this.themeIdx + 1) % THEMES.length;
      if (!this.started) this.start();
      else this._activateCurrentTheme();
      if (this.onThemeChange) this.onThemeChange(THEMES[this.themeIdx]);
      return THEMES[this.themeIdx];
    },

    _initSynthContext() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0.0001 : 0.48;

      // Warm vintage tube-radio EQ
      const warmShelf = this.ctx.createBiquadFilter();
      warmShelf.type = "lowpass";
      warmShelf.frequency.value = 3450;

      // Cozy room reverb echo
      const delay1 = this.ctx.createDelay(1.0);
      delay1.delayTime.value = 0.28;
      const fb1 = this.ctx.createGain();
      fb1.gain.value = 0.33;
      const revFilter = this.ctx.createBiquadFilter();
      revFilter.type = "lowpass";
      revFilter.frequency.value = 1850;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.36;
      this.reverbSend.connect(delay1);
      delay1.connect(revFilter);
      revFilter.connect(fb1);
      fb1.connect(delay1);
      revFilter.connect(warmShelf);

      warmShelf.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.dryBus = warmShelf;

      this._startVinylFireplace();
    },

    _startVinylFireplace() {
      if (!this.ctx) return;
      const sr = this.ctx.sampleRate, len = sr * 4;
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        let s = (b0 + b1 + b2) * 0.08;
        if (Math.random() < 0.00062) s += (Math.random() * 2 - 1) * 0.28;
        data[i] = s;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "bandpass"; hp.frequency.value = 980; hp.Q.value = 0.6;
      const g = this.ctx.createGain(); g.gain.value = 0.13;
      src.connect(hp); hp.connect(g); g.connect(this.masterGain);
      src.start();
      this.crackleSource = src;
    },

    /* ---------------- INSTRUMENTS ---------------- */
    _playRhodes(freqs, now, dur, vol) {
      const d = dur || 2.5, v = vol || 0.068;
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.035;
        const osc = this.ctx.createOscillator(), tine = this.ctx.createOscillator();
        const g = this.ctx.createGain(), tg = this.ctx.createGain();
        osc.type = "sine"; osc.frequency.setValueAtTime(f, t);
        tine.type = "triangle"; tine.frequency.setValueAtTime(f * 2, t);
        const amp = v / (1 + idx * 0.14);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(amp, t + 0.028);
        g.gain.exponentialRampToValueAtTime(amp * 0.42, t + d * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        tg.gain.setValueAtTime(0.0001, t);
        tg.gain.exponentialRampToValueAtTime(amp * 0.15, t + 0.015);
        tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        osc.connect(g); tine.connect(tg); tg.connect(g);
        g.connect(this.dryBus); g.connect(this.reverbSend);
        osc.start(t); tine.start(t); osc.stop(t + d + 0.08); tine.stop(t + 0.36);
      });
    },

    /* Smoky 1940s Muted Jazz Trumpet / Saxophone (for Mafia II & Let It Snow!) */
    _playMutedBrass(freq, now, dur, vol) {
      if (!freq) return;
      const d = dur || 0.72, v = vol || 0.058;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      // Warm gentle jazz vibrato
      lfo.frequency.value = 5.1;
      lfoG.gain.value = freq * 0.007;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);

      // Harmon-mute bandpass warmth
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(Math.min(1850, freq * 2.4), now);
      bp.Q.value = 1.6;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(v, now + 0.055);
      g.gain.exponentialRampToValueAtTime(v * 0.72, now + d * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d);

      osc.connect(bp); bp.connect(g);
      g.connect(this.dryBus); g.connect(this.reverbSend);
      osc.start(now); lfo.start(now);
      osc.stop(now + d + 0.06); lfo.stop(now + d + 0.06);
    },

    _playStringsPad(freqs, now, dur) {
      freqs.forEach((f) => {
        const osc1 = this.ctx.createOscillator(), osc2 = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
        osc1.type = "sawtooth"; osc1.frequency.setValueAtTime(f, now);
        osc2.type = "triangle"; osc2.frequency.setValueAtTime(f * 1.004, now);
        lp.type = "lowpass"; lp.frequency.value = 920;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.024, now + dur * 0.32);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc1.connect(lp); osc2.connect(lp); lp.connect(g);
        g.connect(this.dryBus); g.connect(this.reverbSend);
        osc1.start(now); osc2.start(now); osc1.stop(now + dur + 0.08); osc2.stop(now + dur + 0.08);
      });
    },

    _playCelesta(freq, now, vol, dur) {
      if (!freq) return;
      const d = dur || 1.7, v = vol || 0.060;
      const osc = this.ctx.createOscillator(), over = this.ctx.createOscillator();
      const g = this.ctx.createGain(), og = this.ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(freq, now);
      over.type = "sine"; over.frequency.setValueAtTime(freq * 3.0, now);
      og.gain.setValueAtTime(0.0001, now); og.gain.exponentialRampToValueAtTime(v * 0.24, now + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(v, now + 0.014); g.gain.exponentialRampToValueAtTime(0.0001, now + d);
      osc.connect(g); over.connect(og); og.connect(g);
      g.connect(this.dryBus); g.connect(this.reverbSend);
      osc.start(now); over.start(now); osc.stop(now + d + 0.08); over.stop(now + 0.38);
    },

    _playPluck(freq, now, dur, vol) {
      if (!freq) return;
      const osc = this.ctx.createOscillator(), sub = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      osc.type = "triangle"; osc.frequency.setValueAtTime(freq, now);
      sub.type = "sine"; sub.frequency.setValueAtTime(freq, now);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(Math.min(1150, freq * 4.5), now);
      lp.frequency.exponentialRampToValueAtTime(Math.max(150, freq * 1.4), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol || 0.14, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(lp); sub.connect(lp); lp.connect(g); g.connect(this.dryBus);
      osc.start(now); sub.start(now); osc.stop(now + dur + 0.06); sub.stop(now + dur + 0.06);
    },

    _playBrush(now, accent, sleighBell) {
      const sr = this.ctx.sampleRate, len = Math.floor(sr * (sleighBell ? 0.14 : 0.075));
      const buf = this.ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * (sleighBell ? 0.04 : 0.02)));
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = sleighBell ? 6200 : 4500;
      const g = this.ctx.createGain(); g.gain.value = sleighBell ? 0.024 : (accent ? 0.030 : 0.015);
      src.connect(hp); hp.connect(g); g.connect(this.dryBus); src.start(now);
    },

    /* ---------------- 9-STATION SEQUENCER ---------------- */
    _scheduleBeat() {
      if (!this.ctx || this.ctx.state !== "running" || this.usingMp3) return;
      const now = this.ctx.currentTime + 0.02;
      const id = THEMES[this.themeIdx].id;

      if (id === "letitsnow") {
        const bar = LETITSNOW_BARS[this.barIndex % LETITSNOW_BARS.length];
        const b = this.beatIndex % 8;
        const swing = (b % 2 === 1) ? 0.055 : 0; // authentic jazz swing feel!
        if (b % 2 === 0) {
          this._playPluck(bar.bass[b / 2], now, 0.62, 0.15);
          this._playBrush(now, b === 0 || b === 4, b === 0 || b === 4);
        }
        if (b === 0 || b === 4) this._playRhodes(bar.ch, now, 1.3, 0.055);
        if (bar.mel[b]) {
          this._playMutedBrass(bar.mel[b], now + swing, 0.56, 0.056);
          this._playCelesta(bar.mel[b] * 2, now + swing, 0.024, 0.7);
        }
        this.beatIndex++;
        if (this.beatIndex % 8 === 0) this.barIndex++;

      } else if (id === "mafia2") {
        const step = MAFIA2_PROG[this.barIndex % MAFIA2_PROG.length];
        const b = this.beatIndex % 4;
        // Authentic 1940s Empire Bay walking upright bass on every quarter beat!
        this._playPluck(step.walk[b], now, 0.65, 0.16);
        if (b === 0) {
          this._playRhodes(step.chord, now, 2.5, 0.064);
          this._playBrush(now, true, false);
        } else if (b === 1 || b === 3) {
          this._playBrush(now, false, false);
          this._playBrush(now + 0.44, false, false); // swung ride brush
        } else {
          this._playBrush(now, true, false);
          if (Math.random() < 0.6) this._playRhodes(step.chord.slice(1, 4), now + 0.04, 1.4, 0.045);
        }
        const leadNote = step.lead[b];
        if (leadNote && (b === 0 || Math.random() < 0.72)) {
          this._playMutedBrass(leadNote, now + (b % 2 === 1 ? 0.12 : 0.02), 1.15, 0.052);
        }
        this.beatIndex++;
        if (this.beatIndex % 4 === 0) this.barIndex++;

      } else if (id === "irony") {
        const bar = IRONY_WALTZ[this.barIndex % IRONY_WALTZ.length];
        const b = this.beatIndex % 3;
        if (b === 0) {
          this._playPluck(bar.bass, now, 1.35, 0.14);
          this._playStringsPad([bar.bass * 2, ...bar.ch], now, 1.65);
        } else {
          bar.ch.forEach((f, i) => this._playPluck(f, now + i * 0.03, 0.65, 0.056));
        }
        this._playCelesta(bar.mel[b], now + 0.015, 0.065, 1.85);
        this.beatIndex++;
        if (this.beatIndex % 3 === 0) this.barIndex++;

      } else if (id === "threehorses") {
        const bar = THREEHORSES_BARS[this.barIndex % THREEHORSES_BARS.length];
        const b = this.beatIndex % 8;
        if (b % 2 === 0) {
          this._playPluck(bar.bass[b / 2], now, 0.48, 0.14);
          this._playBrush(now, b === 0, true); // galloping troika sleigh bells!
        }
        if (b === 0 || b === 4) this._playStringsPad(bar.ch, now, 1.15);
        if (bar.mel[b]) {
          this._playCelesta(bar.mel[b], now, 0.068, 0.85);
          if (b % 2 === 0) this._playRhodes([bar.mel[b] * 0.5], now, 0.55, 0.045);
        }
        this.beatIndex++;
        if (this.beatIndex % 8 === 0) this.barIndex++;

      } else if (id === "vyuga") {
        const bar = VYUGA_BARS[this.barIndex % VYUGA_BARS.length];
        const b = this.beatIndex % 8;
        if (b % 2 === 0) {
          this._playPluck(bar.bass[b / 2], now, 0.52, 0.15);
          this._playBrush(now, b === 0 || b === 4, b === 4);
        }
        if (b === 0) this._playStringsPad(bar.ch, now, 2.4);
        if (bar.mel[b]) {
          this._playMutedBrass(bar.mel[b], now, 0.62, 0.048);
          this._playCelesta(bar.mel[b], now, 0.042, 1.1);
        }
        this.beatIndex++;
        if (this.beatIndex % 8 === 0) this.barIndex++;

      } else if (id === "carnival") {
        const bar = CARNIVAL_BARS[this.barIndex % CARNIVAL_BARS.length];
        const b = this.beatIndex % 4;
        this._playPluck(bar.bass[b], now, 0.52, 0.14);
        if (b === 0 || b === 2) { this._playRhodes(bar.ch, now, 0.85, 0.065); this._playBrush(now, true, true); }
        else this._playBrush(now, false, false);
        if (bar.mel[b]) this._playCelesta(bar.mel[b], now + 0.01, 0.066, 0.95);
        this.beatIndex++;
        if (this.beatIndex % 4 === 0) this.barIndex++;

      } else if (id === "prostokvash") {
        const bar = PROSTOKVASH_BARS[this.barIndex % PROSTOKVASH_BARS.length];
        const b = this.beatIndex % 4;
        if (bar.bass[b]) this._playPluck(bar.bass[b], now, 0.7, 0.13);
        if (b === 1 || b === 3) bar.ch.forEach((f, i) => this._playPluck(f, now + i * 0.025, 0.5, 0.05));
        if (bar.mel[b]) this._playCelesta(bar.mel[b], now + 0.01, 0.064, 1.35);
        if (b === 0) this._playBrush(now, false, true);
        this.beatIndex++;
        if (this.beatIndex % 4 === 0) this.barIndex++;

      } else if (id === "homealone") {
        const bar = HOMEALONE_BARS[this.barIndex % HOMEALONE_BARS.length];
        const b = this.beatIndex % 3;
        if (b === 0) { this._playStringsPad(bar.pad, now, 1.75); this._playPluck(bar.bass, now, 1.4, 0.12); this._playBrush(now, false, true); }
        else this._playRhodes(bar.pad.slice(0, 2), now, 0.75, 0.045);
        this._playCelesta(bar.mel[b], now + 0.02, 0.068, 1.8);
        this.beatIndex++;
        if (this.beatIndex % 3 === 0) this.barIndex++;

      } else if (id === "nutcracker") {
        const row = NUTCRACKER_SEQ[this.barIndex % NUTCRACKER_SEQ.length];
        const b = this.beatIndex % 8;
        if (b % 2 === 0) this._playPluck(NUTCRACKER_BASS[(this.barIndex * 4 + b / 2) % NUTCRACKER_BASS.length], now, 0.42, 0.13);
        if (row[b]) this._playCelesta(row[b], now + 0.01, 0.072, 1.25);
        this.beatIndex++;
        if (this.beatIndex % 8 === 0) this.barIndex++;
      }
    },

    playChime() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [698.46, 880.00, 1046.50, 1318.51].forEach((f, i) => this._playCelesta(f, now + i * 0.07, 0.055, 1.8));
    },

    _applyVolume() {
      const target = this.muted ? 0.0001 : (this.ducked ? 0.08 : 0.48);
      if (this.usingMp3 && this.mp3Audio) {
        this.mp3Audio.muted = this.muted;
        this.mp3Audio.volume = this.ducked ? 0.08 : 0.44;
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
      }
    },

    toggleMute() {
      this.muted = !this.muted;
      if (!this.started && !this.muted) this.start();
      this._applyVolume();
      return this.muted;
    },

    setDucked(isDucked) {
      this.ducked = Boolean(isDucked);
      this._applyVolume();
    }
  };

  window.JazzEngine = JazzEngine;
})();
