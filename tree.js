/* ==========================================================================
   GRAND LIVING WINTER WORLD & CHRISTMAS TREE ENGINE (tree.js — V5)
   4 полноценных живых локации-фона (переключаются прямо на панораме!):
   1. 🎪 Новогодний базар (по умолчанию) — ярмарка с палатками, гирляндами,
      торговцами, самоваром и гуляющими людьми с подарками!
   2. 🎅 Резиденция Деда Мороза — резной терем, сияющие башенки, живые
      Дед Мороз с волшебным посохом и Снегурочка!
   3. 🌲 Снежная тайга — величественные горы, сибирский лес, полярное сияние,
      туман, лесной олень и прыгающий белый зайчик!
   4. 🏡 Зимняя деревня — русские бревенчатые избы с резными наличниками,
      тёплыми окнами, дымом из труб, колодцем и жителями с фонарями!
   + 31 украшение календаря + 38 живых анимированных игрушек Магазина
   + 7 королевских макушек + 11 магических спутников!
   ========================================================================== */
(function () {
  "use strict";

  const GARLAND_MODES = [
    { name: "Тёплое золото",     colors: ["#fde68a", "#fbbf24", "#fef3c7", "#f59e0b"], secret: false },
    { name: "Праздничный рубин", colors: ["#fb7185", "#fcd34d", "#34d399", "#fef08a"], secret: false },
    { name: "Северное сияние",   colors: ["#5eead4", "#38bdf8", "#fde68a", "#a7f3d0"], secret: false },
    { name: "Радужное чудо ★",   colors: ["#f472b6", "#fde047", "#34d399", "#38bdf8", "#c084fc", "#fb7185"], secret: true }
  ];

  const LOCATIONS = [
    { id: "bazaar",   icon: "🎪", name: "Новогодний базар" },
    { id: "dedmoroz", icon: "🎅", name: "У Деда Мороза" },
    { id: "taiga",    icon: "🌲", name: "Снежная тайга" },
    { id: "village",  icon: "🏡", name: "Зимняя деревня" }
  ];

  const SKY_THEMES = {
    dawn: {
      label: "Рассвет",
      top: "#0e1d36", mid: "#283655", hor: "#a86262",
      hillBack: "#1c2d48", hillMid: "#132634", snowTint: "rgba(210, 226, 240, 0.34)",
      starAlpha: 0.35, moonMode: "sun-low", auroraBoost: 0.25
    },
    day: {
      label: "Зимний день",
      top: "#0c3a5c", mid: "#216787", hor: "#8bc2d4",
      hillBack: "#1e5066", hillMid: "#143d4c", snowTint: "rgba(232, 246, 252, 0.42)",
      starAlpha: 0.08, moonMode: "sun-high", auroraBoost: 0.1
    },
    sunset: {
      label: "Золотой закат",
      top: "#10132e", mid: "#3d1e47", hor: "#bf5c2e",
      hillBack: "#241938", hillMid: "#15212d", snowTint: "rgba(218, 214, 224, 0.30)",
      starAlpha: 0.55, moonMode: "moon-warm", auroraBoost: 0.45
    },
    night: {
      label: "Звёздная ночь",
      top: "#020912", mid: "#061d26", hor: "#0d3238",
      hillBack: "#071e24", hillMid: "#05171b", snowTint: "rgba(186, 224, 234, 0.24)",
      starAlpha: 0.95, moonMode: "moon-bright", auroraBoost: 0.72
    }
  };

  const SKY_CYCLE = ["auto", "night", "dawn", "day", "sunset"];

  // 31 Calendar ornament positions
  const CALENDAR_SLOTS = [
    { day: 1,  ny: 0.90, nx: -0.78 }, { day: 2,  ny: 0.92, nx: -0.52 },
    { day: 3,  ny: 0.89, nx: -0.26 }, { day: 4,  ny: 0.93, nx:  0.00 },
    { day: 5,  ny: 0.89, nx:  0.26 }, { day: 6,  ny: 0.92, nx:  0.52 },
    { day: 7,  ny: 0.90, nx:  0.78 },
    { day: 8,  ny: 0.75, nx: -0.70 }, { day: 9,  ny: 0.77, nx: -0.42 },
    { day: 10, ny: 0.73, nx: -0.14 }, { day: 11, ny: 0.76, nx:  0.15 },
    { day: 12, ny: 0.74, nx:  0.44 }, { day: 13, ny: 0.76, nx:  0.70 },
    { day: 14, ny: 0.59, nx: -0.66 }, { day: 15, ny: 0.61, nx: -0.39 },
    { day: 16, ny: 0.57, nx: -0.12 }, { day: 17, ny: 0.60, nx:  0.14 },
    { day: 18, ny: 0.58, nx:  0.41 }, { day: 19, ny: 0.60, nx:  0.66 },
    { day: 20, ny: 0.43, nx: -0.60 }, { day: 21, ny: 0.45, nx: -0.30 },
    { day: 22, ny: 0.41, nx:  0.00 }, { day: 23, ny: 0.45, nx:  0.30 },
    { day: 24, ny: 0.43, nx:  0.60 },
    { day: 25, ny: 0.28, nx: -0.52 }, { day: 26, ny: 0.30, nx: -0.18 },
    { day: 27, ny: 0.29, nx:  0.18 }, { day: 28, ny: 0.28, nx:  0.52 },
    { day: 29, ny: 0.15, nx: -0.34 }, { day: 30, ny: 0.15, nx:  0.34 },
    { day: 31, ny: -0.02, nx: 0.00 }
  ];

  // 38 dedicated branch slots for ALL Shop Ornaments (well-distributed!)
  const SHOP_SLOTS = {
    // Tier 1 (lowest wide: 10 slots)
    "toy-gingerbread": { ny: 0.85, nx: -0.88 },
    "toy-pinecone":    { ny: 0.82, nx: -0.71 },
    "toy-polar-bear":  { ny: 0.84, nx: -0.53 },
    "toy-teddy":       { ny: 0.85, nx: -0.35 },
    "toy-deer":        { ny: 0.82, nx: -0.15 },
    "toy-jazz-note":   { ny: 0.82, nx:  0.15 },
    "toy-croissant":   { ny: 0.85, nx:  0.35 },
    "toy-mitten":      { ny: 0.84, nx:  0.53 },
    "toy-samovar":     { ny: 0.82, nx:  0.71 },
    "toy-cocoa":       { ny: 0.85, nx:  0.88 },

    // Tier 2 (lower-mid: 9 slots)
    "toy-bullfinch":   { ny: 0.68, nx: -0.82 },
    "toy-fox":         { ny: 0.67, nx: -0.60 },
    "toy-matryoshka":  { ny: 0.69, nx: -0.39 },
    "toy-owl":         { ny: 0.67, nx: -0.20 },
    "toy-skates":      { ny: 0.68, nx:  0.00 },
    "toy-violin":      { ny: 0.67, nx:  0.20 },
    "toy-clock-5min":  { ny: 0.69, nx:  0.39 },
    "toy-penguin":     { ny: 0.67, nx:  0.60 },
    "toy-snowman":     { ny: 0.68, nx:  0.82 },

    // Tier 3 (middle heart: 7 slots incl. Photo Ball #1)
    "toy-nutcracker":  { ny: 0.52, nx: -0.74 },
    "toy-vinyl":       { ny: 0.51, nx: -0.50 },
    "toy-wreath-mini": { ny: 0.52, nx: -0.26 },
    "toy-photo-ball":  { ny: 0.51, nx:  0.00 },
    "toy-crystal":     { ny: 0.52, nx:  0.26 },
    "toy-camera":      { ny: 0.51, nx:  0.50 },
    "toy-key":         { ny: 0.52, nx:  0.74 },

    // Tier 4 (upper-mid: 5 slots incl. Photo Ball #2)
    "toy-angel":       { ny: 0.37, nx: -0.64 },
    "toy-ticket":      { ny: 0.36, nx: -0.34 },
    "toy-photo-ball-2":{ ny: 0.36, nx:  0.00 },
    "toy-horse":       { ny: 0.36, nx:  0.34 },
    "toy-crown":       { ny: 0.37, nx:  0.64 },

    // Tier 5 (upper: 5 slots)
    "toy-cosmonaut":   { ny: 0.24, nx: -0.62 },
    "toy-cupcake":     { ny: 0.22, nx: -0.31 },
    "toy-castle":      { ny: 0.22, nx:  0.00 },
    "toy-rose":        { ny: 0.22, nx:  0.31 },
    "toy-troika":      { ny: 0.24, nx:  0.62 },

    // Tier 6 (near peak: 2 slots)
    "toy-balloon":     { ny: 0.11, nx: -0.28 },
    "toy-hourglass":   { ny: 0.11, nx:  0.28 }
  };

  function createTreeController(opts) {
    const canvas = opts.canvas;
    const container = opts.container;
    const tooltip = opts.tooltip;
    const ctx = canvas.getContext("2d");

    let w = 0, h = 0, t = 0;
    let modeIdx = 0;
    let locIdx = 0; // 0 = bazaar (default!), 1 = dedmoroz, 2 = taiga, 3 = village
    let secretGarlandUnlocked = Boolean(opts.hasSecretGarland && opts.hasSecretGarland());
    let skyPref = "auto";
    let shakeEnergy = 0;
    let hoveredInfo = null;

    let nodes = [];
    let shopNodes = [];
    let skyStars = [];
    let bgTrees = [];
    let sceneSnow = [];
    let puffSnow = [];
    let trainSteam = [];
    let shootingStars = [];
    let catHearts = [];
    let bgFireworks = [];
    let walkers = [];
    let taigaHare = { x: 0, dir: 1, hop: 0 };
    let retroCar = { x: -120, dir: 1, exhaust: [] };
    let bazaarPuppy = { x: 80, dir: 1, ph: 0 };
    let shopBubbles = [];
    let palaceHelpers = [
      { x: 0, dir: -1, ph: 0, col: "#0f766e", bag: "#fde047" },
      { x: 0, dir: 1,  ph: 2.4, col: "#e11d48", bag: "#5eead4" }
    ];
    let staffRings = [];
    let taigaOwl = { x: -80, y: 110, dir: 1 };
    let taigaFox = { x: 0, dir: -1, ph: 0 };
    let windGusts = [];
    let villageTroika = { x: -180, dir: 1 };
    let snowballs = [{ u: 0, dir: 1 }];
    let sleigh = null;
    let sleighSparks = [];
    let snowmanWaveBoost = 0;
    let deerHopBoost = 0;
    let dedMagicBoost = 0;

    // Preload photos for BOTH legendary Custom Photo Baubles
    const photoBaubleImg = new Image();
    let photoBaubleLoaded = false;
    photoBaubleImg.onload = () => { photoBaubleLoaded = true; };
    photoBaubleImg.src = "photos/11.jpg";

    const photoBaubleImg2 = new Image();
    let photoBaubleLoaded2 = false;
    photoBaubleImg2.onload = () => { photoBaubleLoaded2 = true; };
    photoBaubleImg2.src = "photos/45.jpg";

    let magicDust = Array.from({ length: 42 }, (_, i) => ({
      ang: (Math.PI * 2 * i) / 42, ny: Math.random(),
      spd: 0.008 + Math.random() * 0.011, r: 1.5 + Math.random() * 2.2, ph: Math.random() * 6.28
    }));

    function getRealSkyKey() {
      const hr = new Date().getHours();
      if (hr >= 5 && hr < 10) return "dawn";
      if (hr >= 10 && hr < 16) return "day";
      if (hr >= 16 && hr < 20) return "sunset";
      return "night";
    }
    function getActiveSkyKey() { return skyPref === "auto" ? getRealSkyKey() : skyPref; }
    function getSkyLabel() {
      const active = SKY_THEMES[getActiveSkyKey()].label;
      return skyPref === "auto" ? `Авто (${active})` : active;
    }
    function cycleSkyMode() {
      skyPref = SKY_CYCLE[(SKY_CYCLE.indexOf(skyPref) + 1) % SKY_CYCLE.length];
      return getSkyLabel();
    }
    function getLocationObj() { return LOCATIONS[locIdx]; }
    function setLocation(id) {
      const idx = LOCATIONS.findIndex((l) => l.id === id);
      if (idx !== -1) locIdx = idx;
      return LOCATIONS[locIdx];
    }
    function cycleLocation() {
      locIdx = (locIdx + 1) % LOCATIONS.length;
      return LOCATIONS[locIdx];
    }
    function unlockSecretGarland() { secretGarlandUnlocked = true; modeIdx = 3; }
    function cycleGarlandMode() {
      const maxModes = secretGarlandUnlocked ? GARLAND_MODES.length : 3;
      modeIdx = (modeIdx + 1) % maxModes;
      return GARLAND_MODES[modeIdx].name;
    }

    function getTreeGeometry() {
      const cx = w / 2;
      const topY = Math.max(76, h * 0.13);
      const foliageBottomY = h - Math.max(92, h * 0.15);
      const foliageH = Math.max(220, foliageBottomY - topY);
      const maxHalfW = Math.min(w * 0.25, foliageH * 0.54, 240);
      const moonX = w * 0.15;
      const moonY = Math.max(82, h * 0.18);
      return { cx, topY, foliageBottomY, foliageH, maxHalfW, moonX, moonY };
    }

    function buildScenery() {
      skyStars = Array.from({ length: 88 }, () => ({
        x: Math.random() * w, y: Math.random() * h * 0.56,
        r: Math.random() * 1.5 + 0.4, ph: Math.random() * 6.28, sp: 0.015 + Math.random() * 0.03
      }));

      bgTrees = [];
      const count = Math.max(22, Math.floor(w / 42));
      for (let i = 0; i < count; i++) {
        const x = (i / (count - 1)) * w + (Math.random() - 0.5) * 26;
        const distC = Math.abs(x - w / 2);
        const hTree = 38 + Math.random() * 58 + (distC > w * 0.22 ? 24 : 0);
        bgTrees.push({ x, h: hTree, w: hTree * 0.46, layer: Math.random() < 0.5 ? 0 : 1 });
      }

      sceneSnow = Array.from({ length: Math.min(100, Math.floor((w * h) / 6800)) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.9 + Math.random() * 2.2, vy: 0.35 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.35, ph: Math.random() * 6.28, gold: Math.random() < 0.14
      }));

      // Animated bazaar shoppers / villagers walking in coats, hats & scarves!
      const coatCols = ["#be123c", "#1d4ed8", "#0f766e", "#b45309", "#7e22ce", "#047857", "#9f1239", "#334155", "#c2410c", "#0369a1"];
      const scarfCols = ["#fde68a", "#fb7185", "#5eead4", "#fffbeb", "#f97316", "#a7f3d0"];
      const nWalkers = Math.max(7, Math.min(12, Math.floor(w / 100)));
      walkers = Array.from({ length: nWalkers }, (_, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        return {
          x: Math.random() * w,
          depth: Math.random(), // 0 = far near stalls, 1 = foreground path
          dir,
          speed: (0.28 + Math.random() * 0.42) * dir,
          coat: coatCols[i % coatCols.length],
          scarf: scarfCols[i % scarfCols.length],
          hat: coatCols[(i + 3) % coatCols.length],
          hasBag: Math.random() < 0.65,
          bagCol: i % 2 === 0 ? "#fde047" : "#fb7185",
          hasLantern: i % 3 === 0,
          pauseTimer: 0,
          phase: Math.random() * 6.28,
          isCouple: i % 4 === 0
        };
      });
      taigaHare = { x: w * 0.22, dir: 1, hop: 0 };
      taigaFox = { x: w * 0.78, dir: -1, ph: 0 };
      taigaOwl = { x: -70, y: Math.max(76, h * 0.20), dir: 1 };
      retroCar = { x: -110, dir: 1, exhaust: [] };
      bazaarPuppy = { x: w * 0.30, dir: 1, ph: 0 };
      palaceHelpers[0].x = w * 0.74;
      palaceHelpers[1].x = w * 0.62;
      villageTroika = { x: -160, dir: 1 };
      windGusts = Array.from({ length: 16 }, () => ({
        x: Math.random() * w, y: Math.random() * h * 0.72,
        len: 45 + Math.random() * 85, spd: 2.2 + Math.random() * 2.8, a: 0.08 + Math.random() * 0.14
      }));
    }

    function computeNodes() {
      const g = getTreeGeometry();
      const daysMap = {};
      (opts.getDays() || []).forEach((d) => { daysMap[d.day] = d; });
      const shopMap = {};
      (opts.getShopItems() || []).forEach((s) => { shopMap[s.id] = s; });

      nodes = CALENDAR_SLOTS.map((slot) => {
        const y = g.topY + slot.ny * g.foliageH;
        const widthAtY = Math.max(16, g.maxHalfW * (0.14 + Math.max(0, slot.ny) * 0.86));
        const x = g.cx + slot.nx * widthAtY;
        const dayObj = daysMap[slot.day];
        return {
          day: slot.day, x, y, isPeak: slot.day === 31,
          ornament: dayObj && dayObj.ornament ? dayObj.ornament : { type: "bauble-gold", name: "Золотой шар" }
        };
      });

      shopNodes = Object.keys(SHOP_SLOTS).map((id) => {
        const slot = SHOP_SLOTS[id];
        const y = g.topY + slot.ny * g.foliageH;
        const widthAtY = Math.max(18, g.maxHalfW * (0.14 + slot.ny * 0.86));
        const x = g.cx + slot.nx * widthAtY;
        const item = shopMap[id] || { id, name: "Игрушка" };
        return { id, x, y, name: item.name, icon: item.icon || "✦", photo: item.photo || null };
      });
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = container.clientWidth, ch = container.clientHeight;
      if (!cw || !ch) return;
      w = cw; h = ch;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScenery();
      computeNodes();
    }

    function shakeTree() {
      shakeEnergy = 1.0;
      const g = getTreeGeometry();
      for (let i = 0; i < 48; i++) {
        const ny = Math.random();
        const halfW = g.maxHalfW * (0.15 + ny * 0.85);
        puffSnow.push({
          x: g.cx + (Math.random() * 2 - 1) * halfW,
          y: g.topY + ny * g.foliageH,
          vx: (Math.random() - 0.5) * 2.5, vy: -0.6 + Math.random() * 1.8,
          r: 1.4 + Math.random() * 2.5, life: 0, maxLife: 55 + Math.random() * 35
        });
      }
    }

    function spawnShootingStar(sx, sy) {
      shootingStars.push({
        x: sx || (w * (0.25 + Math.random() * 0.7)),
        y: sy || (h * (0.06 + Math.random() * 0.22)),
        vx: -(7 + Math.random() * 5), vy: 3.2 + Math.random() * 2.4,
        life: 0, maxLife: 45
      });
    }
    function triggerMeteorShower() { for (let i = 0; i < 7; i++) setTimeout(() => spawnShootingStar(), i * 230); }
    function triggerSleigh() {
      sleigh = { x: -160, y: Math.max(88, h * 0.19), baseY: Math.max(88, h * 0.19), vx: Math.max(3.6, w / 220) };
    }

    /* ---------------- HELPERS ---------------- */
    function drawStarShape(rOuter, rInner, points, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const rad = i % 2 === 0 ? rOuter : rInner;
        const ang = (i * Math.PI) / points - Math.PI / 2;
        const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }

    function drawBauble(r, cTop, cBot, pattern, shimmerPhase) {
      // Golden crown cap + thread
      ctx.strokeStyle = "rgba(253, 230, 138, 0.75)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -r - 7); ctx.lineTo(0, -r - 2); ctx.stroke();
      ctx.fillStyle = "#fcd34d"; ctx.fillRect(-3.2, -r - 3.2, 6.4, 3.6);
      // 3D Sphere gradient
      const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.36, 1, 0, 0, r * 1.12);
      grad.addColorStop(0, "#fffbeb"); grad.addColorStop(0.24, cTop); grad.addColorStop(0.82, cBot); grad.addColorStop(1, "#020617");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      // Decorative gold equator band + tiny sparkles
      if (pattern) {
        ctx.strokeStyle = "rgba(253, 230, 138, 0.72)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-r * 0.92, 0.5); ctx.quadraticCurveTo(0, 3.8, r * 0.92, 0.5); ctx.stroke();
      }
      // Animated glass gleam sweep
      const gleam = 0.45 + 0.45 * Math.sin(t * 2.8 + (shimmerPhase || 0));
      ctx.fillStyle = `rgba(255,255,255,${gleam.toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.27, r * 0.15, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath(); ctx.arc(r * 0.34, r * 0.36, r * 0.14, 0, Math.PI * 2); ctx.fill();
    }

    /* ---------------- ANIMATED WALKER PERSON HELPER ---------------- */
    function drawPerson(x, y, scale, person, bob) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale * person.dir, scale);
      const stride = person.pauseTimer > 0 ? 0 : Math.sin(t * 5.2 + person.phase);

      // Soft ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
      ctx.beginPath(); ctx.ellipse(0, 2, 10, 3.2, 0, 0, Math.PI * 2); ctx.fill();

      // Animated legs / boots
      ctx.strokeStyle = "#1c1917"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, -10); ctx.lineTo(-2 - stride * 5, 1);
      ctx.moveTo(2, -10);  ctx.lineTo(2 + stride * 5, 1);
      ctx.stroke();

      // Winter coat body (flared silhouette)
      ctx.fillStyle = person.coat;
      ctx.beginPath();
      ctx.moveTo(-6, -26 + bob); ctx.lineTo(6, -26 + bob);
      ctx.lineTo(8.5, -8 + bob); ctx.lineTo(-8.5, -8 + bob);
      ctx.closePath(); ctx.fill();
      // White fur trim at hem
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-8.5, -10 + bob, 17, 2.2);

      // Cozy scarf
      ctx.fillStyle = person.scarf;
      ctx.fillRect(-5.5, -27 + bob, 11, 3.2);
      ctx.fillRect(2, -25 + bob, 3, 7);

      // Head & rosy cheeks
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath(); ctx.arc(0, -31.5 + bob, 4.8, 0, Math.PI * 2); ctx.fill();

      // Knit winter hat + fluffy pom-pom
      ctx.fillStyle = person.hat;
      ctx.beginPath(); ctx.arc(0, -33 + bob, 5.2, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#fffbeb";
      ctx.beginPath(); ctx.arc(0, -39 + bob, 2.1, 0, Math.PI * 2); ctx.fill();

      // Carrying a glowing gift bag OR warm village lantern!
      if (person.hasLantern && LOCATIONS[locIdx].id === "village") {
        const lg = ctx.createRadialGradient(10, -14 + bob, 1, 10, -14 + bob, 18);
        lg.addColorStop(0, "rgba(253, 224, 71, 0.72)"); lg.addColorStop(1, "transparent");
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(10, -14 + bob, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde047"; ctx.fillRect(8, -17 + bob, 4.5, 6);
      } else if (person.hasBag) {
        ctx.fillStyle = person.bagCol;
        ctx.fillRect(6, -16 + bob, 7.5, 8.5);
        ctx.strokeStyle = "#fffbeb"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(9.7, -16 + bob, 2.5, Math.PI, 0); ctx.stroke();
      }
      ctx.restore();
    }

    function updateAndDrawWalkers(g, onlyVillageLanterns) {
      const yMin = g.foliageBottomY + 2;
      const yMax = h - 18;
      walkers.forEach((p) => {
        if (p.pauseTimer > 0) {
          p.pauseTimer--;
        } else {
          p.x += p.speed;
          // Occasionally pause near market stalls to browse!
          if (!onlyVillageLanterns && Math.random() < 0.004 && (p.x < w * 0.30 || p.x > w * 0.70)) {
            p.pauseTimer = 70 + Math.floor(Math.random() * 80);
          }
          if (p.x > w + 35) { p.x = -35; p.depth = Math.random(); }
          if (p.x < -35)    { p.x = w + 35; p.depth = Math.random(); }
        }
        const py = yMin + p.depth * Math.max(24, yMax - yMin);
        const sc = 0.76 + p.depth * 0.36;
        const bob = p.pauseTimer > 0 ? 0 : Math.abs(Math.sin(t * 5.2 + p.phase)) * -1.8;
        drawPerson(p.x, py, sc, p, bob);
        // Cute partner walking hand-in-hand!
        if (p.isCouple && !onlyVillageLanterns) {
          drawPerson(p.x - p.dir * 16 * sc, py + 1, sc * 0.94, {
            ...p, coat: p.scarf === "#fb7185" ? "#0f766e" : "#9f1239", scarf: "#fde68a", hasBag: false
          }, bob * 0.85);
        }
        // Occasional festive mood bubble rising above bazaar shoppers!
        if (!onlyVillageLanterns && Math.random() < 0.0014 && shopBubbles.length < 4) {
          const icons = ["☕", "🎁", "♥", "♫", "❄"];
          shopBubbles.push({ x: p.x, y: py - 42 * sc, txt: icons[Math.floor(Math.random() * icons.length)], life: 0, maxLife: 75 });
        }
      });

      // Draw rising mood bubbles
      for (let i = shopBubbles.length - 1; i >= 0; i--) {
        const b = shopBubbles[i]; b.y -= 0.45; b.life++;
        const a = Math.sin((b.life / b.maxLife) * Math.PI);
        ctx.save(); ctx.globalAlpha = Math.max(0, a * 0.88);
        ctx.fillStyle = "rgba(6, 25, 28, 0.78)";
        ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(253, 230, 138, 0.5)"; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = "11px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#fffbeb"; ctx.fillText(b.txt, b.x, b.y + 0.5);
        ctx.restore();
        if (b.life >= b.maxLife) shopBubbles.splice(i, 1);
      }

      // Playful golden puppy running & hopping across the Bazaar square!
      if (!onlyVillageLanterns) {
        bazaarPuppy.ph += 0.14;
        bazaarPuppy.x += bazaarPuppy.dir * 1.45;
        if (bazaarPuppy.x > w - 30) bazaarPuppy.dir = -1;
        if (bazaarPuppy.x < 30) bazaarPuppy.dir = 1;
        const ppy = h - 22 - Math.abs(Math.sin(bazaarPuppy.ph)) * 7;
        ctx.save();
        ctx.translate(bazaarPuppy.x, ppy);
        ctx.scale(bazaarPuppy.dir, 1);
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, -4, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.ellipse(5, -3, 1.8, 3.2, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-7, -1); ctx.lineTo(-11, -5 + Math.sin(t * 16) * 2.5); ctx.stroke();
        ctx.fillStyle = "#e11d48"; ctx.fillRect(3.5, -2.5, 4, 2); // tiny red collar
        ctx.restore();
      }
    }

    /* ---------------- LOCATION 1: CHRISTMAS BAZAAR / FAIR (DEFAULT!) ---------------- */
    function drawBazaarScenery(g, horizonY) {
      // Distant festive city rooftops silhouetted behind the square
      ctx.fillStyle = "rgba(7, 24, 32, 0.72)";
      const bW = Math.max(55, w / 16);
      for (let i = 0; i < 18; i++) {
        const bx = i * bW - 10;
        const bh = 42 + ((i * 37) % 58);
        ctx.fillRect(bx, horizonY - bh + 18, bW - 3, bh);
        // Tiny warm city windows
        ctx.fillStyle = "rgba(253, 224, 71, 0.42)";
        for (let wy = horizonY - bh + 26; wy < horizonY + 4; wy += 12) {
          for (let wx = bx + 8; wx < bx + bW - 12; wx += 11) {
            if ((wx + wy + i) % 3 !== 0) ctx.fillRect(wx, wy, 4, 5);
          }
        }
        ctx.fillStyle = "rgba(7, 24, 32, 0.72)";
      }

      // Rotating Illuminated Winter Ferris Wheel on left horizon!
      if (w >= 460) {
        const fwX = w * 0.27, fwY = horizonY - 62, fwR = Math.min(54, Math.max(36, h * 0.09));
        ctx.save();
        ctx.translate(fwX, fwY);
        // Support legs
        ctx.strokeStyle = "rgba(148, 163, 184, 0.35)"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-fwR * 0.55, fwR + 24); ctx.moveTo(0, 0); ctx.lineTo(fwR * 0.55, fwR + 24); ctx.stroke();
        // Glowing outer rim
        ctx.strokeStyle = "rgba(253, 230, 138, 0.52)"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, fwR, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "rgba(253, 230, 138, 0.22)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, fwR * 0.62, 0, Math.PI * 2); ctx.stroke();
        const spokes = 10;
        for (let k = 0; k < spokes; k++) {
          const a = t * 0.26 + (k * Math.PI * 2) / spokes;
          const cx2 = Math.cos(a) * fwR, cy2 = Math.sin(a) * fwR;
          ctx.strokeStyle = "rgba(253, 230, 138, 0.24)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx2, cy2); ctx.stroke();
          // Illuminated cabin gondola
          const col = k % 3 === 0 ? "#fde047" : (k % 3 === 1 ? "#fb7185" : "#5eead4");
          const cg = ctx.createRadialGradient(cx2, cy2 + 3, 1, cx2, cy2 + 3, 10);
          cg.addColorStop(0, col); cg.addColorStop(1, "transparent");
          ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx2, cy2 + 3, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = col; ctx.fillRect(cx2 - 3, cy2 + 1, 6, 5);
        }
        ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Cruising 1945 Mafia-II Style Vintage Winter Sedan along the background avenue!
      retroCar.x += retroCar.dir * 0.95;
      if (retroCar.x > w + 120) { retroCar.dir = -1; }
      if (retroCar.x < -120) { retroCar.dir = 1; }
      const carY = horizonY + 12;
      ctx.save();
      ctx.translate(retroCar.x, carY);
      ctx.scale(retroCar.dir, 1);
      // Warm yellow headlight beam cutting through the snow
      const hlG = ctx.createLinearGradient(26, -6, 105, -2);
      hlG.addColorStop(0, "rgba(254, 240, 138, 0.45)");
      hlG.addColorStop(1, "transparent");
      ctx.fillStyle = hlG;
      ctx.beginPath(); ctx.moveTo(26, -8); ctx.lineTo(105, -20); ctx.lineTo(105, 8); ctx.lineTo(26, -2); ctx.closePath(); ctx.fill();
      // Classic rounded 1940s sedan body (deep burgundy + snow roof)
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-28, -13, 56, 11, 4) : ctx.rect(-28, -13, 56, 11); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-16, -13); ctx.quadraticCurveTo(-12, -23, -2, -23); ctx.lineTo(8, -23); ctx.quadraticCurveTo(16, -23, 18, -13); ctx.closePath(); ctx.fill();
      // Warm glowing interior windows
      ctx.fillStyle = "rgba(254, 240, 138, 0.72)";
      ctx.fillRect(-10, -20, 9, 6); ctx.fillRect(2, -20, 10, 6);
      // Snow cap on roof & chrome bumper
      ctx.strokeStyle = "rgba(240, 253, 250, 0.85)"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, -23); ctx.lineTo(10, -23); ctx.stroke();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(27, -7, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(-28, -7, 1.8, 0, Math.PI * 2); ctx.fill();
      // Wheels with whitewall tires
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(-15, -1, 5.2, 0, Math.PI * 2); ctx.arc(15, -1, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(-15, -1, 2.4, 0, Math.PI * 2); ctx.arc(15, -1, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Festive Market Bunting Flags & Warm String Lights spanning from sides to tree!
      const festoonLinks = [
        { x1: 0, y1: horizonY - 82, x2: g.cx - g.maxHalfW * 0.65, y2: g.topY + g.foliageH * 0.45 },
        { x1: w, y1: horizonY - 82, x2: g.cx + g.maxHalfW * 0.65, y2: g.topY + g.foliageH * 0.45 }
      ];
      festoonLinks.forEach((fl) => {
        const mx = (fl.x1 + fl.x2) / 2, my = Math.max(fl.y1, fl.y2) + 28;
        ctx.strokeStyle = "rgba(253, 230, 138, 0.35)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(fl.x1, fl.y1); ctx.quadraticCurveTo(mx, my, fl.x2, fl.y2); ctx.stroke();
        for (let k = 1; k < 10; k++) {
          const u = k / 10, inv = 1 - u;
          const bx = inv * inv * fl.x1 + 2 * inv * u * mx + u * u * fl.x2;
          const by = inv * inv * fl.y1 + 2 * inv * u * my + u * u * fl.y2;
          // Little festive pennant triangle
          ctx.fillStyle = k % 3 === 0 ? "#e11d48" : (k % 3 === 1 ? "#fde047" : "#10b981");
          ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx + 5, by); ctx.lineTo(bx, by + 10); ctx.closePath(); ctx.fill();
          // Warm bulb glow
          const bg = ctx.createRadialGradient(bx, by, 1, bx, by, 10);
          bg.addColorStop(0, "rgba(254, 240, 138, 0.85)"); bg.addColorStop(1, "transparent");
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Cobblestone / Snowy Market Square floor
      const sqG = ctx.createLinearGradient(0, horizonY, 0, h);
      sqG.addColorStop(0, "rgba(186, 224, 232, 0.25)");
      sqG.addColorStop(0.35, "rgba(18, 42, 46, 0.88)");
      sqG.addColorStop(1, "rgba(7, 17, 22, 0.98)");
      ctx.fillStyle = sqG;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Handcrafted Wooden Market Stalls on Left & Right!
      function drawStall(sx, sy, sw, sh, title, stripeCol, goodsType) {
        ctx.save();
        ctx.translate(sx, sy);
        // Warm interior glow spilling onto snow
        const glow = ctx.createRadialGradient(0, -sh * 0.45, 8, 0, -sh * 0.35, sw * 0.92);
        glow.addColorStop(0, "rgba(251, 191, 36, 0.46)");
        glow.addColorStop(0.55, "rgba(245, 158, 11, 0.16)");
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, -sh * 0.4, sw * 0.92, 0, Math.PI * 2); ctx.fill();

        // Dark warm interior back wall
        ctx.fillStyle = "#3b1d12";
        ctx.fillRect(-sw / 2 + 4, -sh, sw - 8, sh);
        // Interior warm lamp
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(0, -sh + 22, 4.5, 0, Math.PI * 2); ctx.fill();

        // Animated Friendly Merchant behind the counter!
        const mBob = Math.sin(t * 2.5 + sx) * 1.4;
        ctx.fillStyle = goodsType === "sweets" ? "#0f766e" : "#9f1239";
        ctx.fillRect(-10, -sh * 0.56 + mBob, 20, 18);
        ctx.fillStyle = "#fed7aa";
        ctx.beginPath(); ctx.arc(0, -sh * 0.62 + mBob, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e11d48";
        ctx.beginPath(); ctx.arc(0, -sh * 0.65 + mBob, 6.8, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#fffbeb";
        ctx.beginPath(); ctx.arc(0, -sh * 0.72 + mBob, 2.5, 0, Math.PI * 2); ctx.fill();

        // Wooden side posts
        ctx.fillStyle = "#5c3422";
        ctx.fillRect(-sw / 2, -sh, 7, sh);
        ctx.fillRect(sw / 2 - 7, -sh, 7, sh);

        // Lower timber counter
        const cwG = ctx.createLinearGradient(0, -sh * 0.44, 0, 0);
        cwG.addColorStop(0, "#7c4223"); cwG.addColorStop(1, "#452110");
        ctx.fillStyle = cwG;
        ctx.fillRect(-sw / 2 - 2, -sh * 0.44, sw + 4, sh * 0.44);
        ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.2;
        ctx.strokeRect(-sw / 2 - 2, -sh * 0.44, sw + 4, sh * 0.44);

        // Counter goods (Steaming Samovar / Gingerbread / Toys / Mulled Wine!)
        if (goodsType === "sweets") {
          // Brass samovar with curling steam + pastries
          ctx.fillStyle = "#fbbf24";
          ctx.beginPath(); ctx.ellipse(-sw * 0.24, -sh * 0.52, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillRect(-sw * 0.24 - 3, -sh * 0.64, 6, 6);
          for (let sm = 0; sm < 3; sm++) {
            const sy2 = -sh * 0.68 - ((t * 16 + sm * 10) % 24);
            ctx.fillStyle = `rgba(255,251,235,${Math.max(0, 0.5 - ((-sh * 0.68 - sy2) / 48)).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(-sw * 0.24 + Math.sin(t * 3 + sm) * 3, sy2, 2.5, 0, Math.PI * 2); ctx.fill();
          }
          // Stacked red mugs & gingerbread
          ctx.fillStyle = "#e11d48";
          ctx.fillRect(sw * 0.08, -sh * 0.53, 7, 8);
          ctx.fillRect(sw * 0.20, -sh * 0.53, 7, 8);
          ctx.fillStyle = "#d97706";
          ctx.beginPath(); ctx.arc(sw * 0.34, -sh * 0.49, 5, 0, Math.PI * 2); ctx.fill();
        } else {
          // Colorful gift boxes, ornaments & plush toys on display
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-sw * 0.34, -sh * 0.58, 14, 14);
          ctx.fillStyle = "#fde68a"; ctx.fillRect(-sw * 0.34 + 6, -sh * 0.58, 2.5, 14);
          ctx.fillStyle = "#10b981"; ctx.fillRect(-sw * 0.14, -sh * 0.55, 12, 11);
          ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(sw * 0.12, -sh * 0.51, 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(sw * 0.26, -sh * 0.52, 6, 0, Math.PI * 2); ctx.fill();
        }

        // Striped Festive Awning Roof
        const stripes = 8;
        const stW = (sw + 18) / stripes;
        for (let i = 0; i < stripes; i++) {
          ctx.fillStyle = i % 2 === 0 ? stripeCol : "#fffbeb";
          ctx.beginPath();
          ctx.moveTo(-sw / 2 - 9 + i * stW, -sh + 12);
          ctx.lineTo(-sw / 2 - 9 + (i + 1) * stW, -sh + 12);
          ctx.lineTo(-sw / 2 - 5 + (i + 1) * (sw + 10) / stripes, -sh - 14);
          ctx.lineTo(-sw / 2 - 5 + i * (sw + 10) / stripes, -sh - 14);
          ctx.closePath(); ctx.fill();
          // Scallop bottom edge
          ctx.beginPath();
          ctx.arc(-sw / 2 - 9 + (i + 0.5) * stW, -sh + 12, stW / 2, 0, Math.PI);
          ctx.fill();
        }
        // Snow drift on roof ridge
        ctx.strokeStyle = "rgba(240, 253, 250, 0.88)"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-sw / 2 - 4, -sh - 14); ctx.lineTo(sw / 2 + 4, -sh - 14); ctx.stroke();

        // Warm twinkling bulbs under awning
        for (let b = 0; b <= 6; b++) {
          const bx = -sw / 2 + (b / 6) * sw;
          const tw = 0.6 + 0.4 * Math.sin(t * 3.5 + b + sx);
          ctx.fillStyle = `rgba(254, 240, 138, ${tw.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(bx, -sh + 16, 2.3, 0, Math.PI * 2); ctx.fill();
        }

        // Wooden Signboard
        ctx.fillStyle = "#29140c";
        ctx.fillRect(-sw * 0.36, -sh - 30, sw * 0.72, 16);
        ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1;
        ctx.strokeRect(-sw * 0.36, -sh - 30, sw * 0.72, 16);
        ctx.fillStyle = "#fef3c7";
        ctx.font = "600 9.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(title, 0, -sh - 19);
        ctx.restore();
      }

      const stallW = Math.min(148, Math.max(96, w * 0.145));
      const stallH = Math.min(98, Math.max(76, h * 0.165));
      const stallY = g.foliageBottomY + 12;

      if (w >= 540) {
        drawStall(Math.max(stallW * 0.62, w * 0.13), stallY, stallW, stallH, "КАКАО И ПРЯНИКИ", "#be123c", "sweets");
        drawStall(Math.min(w - stallW * 0.62, w * 0.87), stallY, stallW, stallH, "ИГРУШКИ И ДАРЫ", "#0f766e", "gifts");
      } else {
        drawStall(w * 0.15, stallY, 92, 74, "ЯРМАРКА", "#be123c", "sweets");
        drawStall(w * 0.85, stallY, 92, 74, "ПОДАРКИ", "#0f766e", "gifts");
      }
    }

    /* ---------------- LOCATION 2: DED MOROZ RESIDENCE (ТЕРЕМ ДЕДА МОРОЗА) ---------------- */
    function drawDedMorozScenery(g, horizonY) {
      // Majestic Snowy Pine Forest behind the Terem
      bgTrees.forEach((bt) => {
        const baseY = horizonY + 6;
        ctx.fillStyle = bt.layer === 0 ? "#0d2a34" : "#071d22";
        ctx.beginPath(); ctx.moveTo(bt.x, baseY - bt.h); ctx.lineTo(bt.x + bt.w, baseY); ctx.lineTo(bt.x - bt.w, baseY); ctx.closePath(); ctx.fill();
      });

      // Carved Russian Terem Palace on the right side!
      const tx = w >= 540 ? w * 0.81 : w * 0.82;
      const ty = g.foliageBottomY + 6;
      const sc = Math.min(1.12, Math.max(0.68, w / 980));
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(sc, sc);
      // Warm Palace Halo
      const pg = ctx.createRadialGradient(0, -68, 16, 0, -68, 145);
      pg.addColorStop(0, "rgba(253, 224, 71, 0.36)"); pg.addColorStop(1, "transparent");
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, -68, 145, 0, Math.PI * 2); ctx.fill();
      // Main wooden palace walls
      ctx.fillStyle = "#5c2c16"; ctx.fillRect(-78, -74, 156, 74);
      ctx.fillStyle = "#7c3a1d"; ctx.fillRect(-46, -110, 92, 38);
      // Decorative golden carved trim
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.6;
      ctx.strokeRect(-78, -74, 156, 74); ctx.strokeRect(-46, -110, 92, 38);
      // Steep fairy-tale snow-covered roofs & side turrets
      const roofs = [
        { x: 0, y: -110, rw: 58, rh: 48, col: "#9f1239" },
        { x: -64, y: -74, rw: 30, rh: 36, col: "#0f766e" },
        { x: 64, y: -74, rw: 30, rh: 36, col: "#0f766e" }
      ];
      roofs.forEach((rf) => {
        ctx.fillStyle = rf.col;
        ctx.beginPath(); ctx.moveTo(rf.x - rf.rw, rf.y); ctx.lineTo(rf.x, rf.y - rf.rh); ctx.lineTo(rf.x + rf.rw, rf.y); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(240, 253, 250, 0.88)"; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(rf.x - rf.rw, rf.y); ctx.lineTo(rf.x, rf.y - rf.rh); ctx.lineTo(rf.x + rf.rw, rf.y); ctx.stroke();
        // Golden star finial
        ctx.save(); ctx.translate(rf.x, rf.y - rf.rh - 8); drawStarShape(7, 3, 5, "#fde047"); ctx.restore();
      });
      // Glowing arched Terem windows
      [-52, -20, 20, 52].forEach((wx) => {
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(wx, -44, 8, Math.PI, 0); ctx.lineTo(wx + 8, -28); ctx.lineTo(wx - 8, -28); ctx.closePath(); ctx.fill();
      });
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(0, -90, 11, Math.PI, 0); ctx.lineTo(11, -76); ctx.lineTo(-11, -76); ctx.closePath(); ctx.fill();
      ctx.restore();

      // Snowy Palace Courtyard Floor
      const snowG = ctx.createLinearGradient(0, horizonY, 0, h);
      snowG.addColorStop(0, "rgba(214, 240, 250, 0.34)");
      snowG.addColorStop(0.4, "rgba(16, 48, 56, 0.88)");
      snowG.addColorStop(1, "rgba(4, 15, 22, 0.98)");
      ctx.fillStyle = snowG;
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 8); ctx.quadraticCurveTo(w * 0.5, horizonY - 10, w, horizonY + 6);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      // LIVING ANIMATED DED MOROZ & SNEGUROCHKA on the left side!
      const dx = Math.max(72, g.cx - g.maxHalfW - 96);
      const dy = g.foliageBottomY + 26;
      dedMagicBoost *= 0.95;

      // 1. DED MOROZ (Crimson embroidered coat, white beard, glowing crystal staff!)
      ctx.save();
      ctx.translate(dx, dy);
      const dmScale = Math.min(1.08, Math.max(0.75, w / 920));
      ctx.scale(dmScale, dmScale);
      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.34)"; ctx.beginPath(); ctx.ellipse(0, 4, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Long crimson velvet coat
      const coatG = ctx.createLinearGradient(0, -68, 0, 2);
      coatG.addColorStop(0, "#e11d48"); coatG.addColorStop(1, "#881337");
      ctx.fillStyle = coatG;
      ctx.beginPath(); ctx.moveTo(-13, -58); ctx.lineTo(13, -58); ctx.lineTo(22, 2); ctx.lineTo(-22, 2); ctx.closePath(); ctx.fill();
      // White fur trim & golden sash
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-22, -4, 44, 6); ctx.fillRect(-4, -56, 8, 56);
      ctx.fillStyle = "#fde047"; ctx.fillRect(-16, -32, 32, 4.5);
      // Face & majestic fluffy white beard
      ctx.fillStyle = "#fed7aa"; ctx.beginPath(); ctx.arc(0, -67, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-10, -65); ctx.quadraticCurveTo(0, -42, 10, -65); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(-4, -64, 3.5, 0, Math.PI * 2); ctx.arc(4, -64, 3.5, 0, Math.PI * 2); ctx.fill();
      // Crimson fur hat
      ctx.fillStyle = "#be123c"; ctx.beginPath(); ctx.arc(0, -72, 10, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(-11, -74, 22, 5);
      // Glowing Crystal Staff (pulses magic light!)
      const staffPulse = 0.7 + 0.3 * Math.sin(t * 3.8) + dedMagicBoost * 0.8;
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(22, 3); ctx.lineTo(24, -84); ctx.stroke();
      const stg = ctx.createRadialGradient(24, -88, 2, 24, -88, 24 * staffPulse);
      stg.addColorStop(0, "rgba(186, 230, 253, 0.95)"); stg.addColorStop(0.5, "rgba(56, 189, 248, 0.45)"); stg.addColorStop(1, "transparent");
      ctx.fillStyle = stg; ctx.beginPath(); ctx.arc(24, -88, 24 * staffPulse, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(24, -88); drawStarShape(8, 3, 6, "#e0f2fe"); ctx.restore();
      ctx.restore();

      // 2. SNEGUROCHKA right beside Ded Moroz!
      if (w >= 480) {
        ctx.save();
        ctx.translate(dx - 46 * dmScale, dy + 4);
        ctx.scale(dmScale * 0.86, dmScale * 0.86);
        ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(0, 4, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
        // Sky-blue silver fur coat
        const sg = ctx.createLinearGradient(0, -54, 0, 2);
        sg.addColorStop(0, "#38bdf8"); sg.addColorStop(1, "#1d4ed8");
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.moveTo(-10, -52); ctx.lineTo(10, -52); ctx.lineTo(18, 2); ctx.lineTo(-18, 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f0f9ff"; ctx.fillRect(-18, -3, 36, 5); ctx.fillRect(-3, -50, 6, 50);
        // Waving arm
        const wave = Math.sin(t * 3.4) * 0.25;
        ctx.save(); ctx.translate(10, -44); ctx.rotate(-0.7 + wave);
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -8); ctx.stroke();
        ctx.restore();
        // Head, golden braid & silver kokoshnik crown
        ctx.fillStyle = "#fde68a"; ctx.fillRect(-10, -60, 4, 20);
        ctx.fillStyle = "#fed7aa"; ctx.beginPath(); ctx.arc(0, -61, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath(); ctx.moveTo(-10, -66); ctx.quadraticCurveTo(0, -82, 10, -66); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.restore();
      }

      // Automatic periodic magic frost ring pulsing from Ded Moroz's staff!
      if (Math.random() < 0.015 || dedMagicBoost > 0.7) {
        if (staffRings.length < 3) {
          staffRings.push({ x: dx + 24 * dmScale, y: dy - 88 * dmScale, r: 8, maxR: 92, life: 0 });
        }
      }
      for (let i = staffRings.length - 1; i >= 0; i--) {
        const sr = staffRings[i]; sr.r += 1.6; sr.life++;
        const a = Math.max(0, 1 - sr.r / sr.maxR);
        ctx.strokeStyle = `rgba(186, 230, 253, ${(a * 0.72).toFixed(2)})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2); ctx.stroke();
        if (sr.r >= sr.maxR) staffRings.splice(i, 1);
      }

      // Two bustling little gift-carrying helpers running between Terem Palace and the Tree!
      const minX = g.cx + g.maxHalfW * 0.48, maxX = Math.min(w - 36, tx - 14);
      if (maxX > minX + 30) {
        palaceHelpers.forEach((hlp) => {
          hlp.ph += 0.14;
          hlp.x += hlp.dir * 0.72;
          if (hlp.x < minX) { hlp.x = minX; hlp.dir = 1; }
          if (hlp.x > maxX) { hlp.x = maxX; hlp.dir = -1; }
          const hy = g.foliageBottomY + 28 - Math.abs(Math.sin(hlp.ph)) * 3;
          ctx.save();
          ctx.translate(hlp.x, hy);
          ctx.scale(hlp.dir, 1);
          // Helper elf tunic
          ctx.fillStyle = hlp.col;
          ctx.beginPath(); ctx.moveTo(-5, -16); ctx.lineTo(5, -16); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#fed7aa"; ctx.beginPath(); ctx.arc(0, -20, 4.2, 0, Math.PI * 2); ctx.fill();
          // Pointed elf cap
          ctx.fillStyle = hlp.col; ctx.beginPath(); ctx.moveTo(-5, -22); ctx.lineTo(1, -31); ctx.lineTo(5, -22); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(1, -31, 1.8, 0, Math.PI * 2); ctx.fill();
          // Glowing gift box in hands!
          ctx.fillStyle = hlp.bag; ctx.fillRect(4, -14, 9, 9);
          ctx.fillStyle = "#fffbeb"; ctx.fillRect(7.5, -14, 2, 9);
          ctx.restore();
        });
      }
    }

    /* ---------------- LOCATION 3: SNOWY SIBERIAN TAIGA (СНЕЖНАЯ ТАЙГА) ---------------- */
    function drawTaigaScenery(g, horizonY) {
      // Towering Siberian snow-capped mountains
      ctx.fillStyle = "#0b2430";
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 12);
      ctx.lineTo(w * 0.14, horizonY - 125); ctx.lineTo(w * 0.28, horizonY - 40);
      ctx.lineTo(w * 0.44, horizonY - 148); ctx.lineTo(w * 0.62, horizonY - 52);
      ctx.lineTo(w * 0.80, horizonY - 135); ctx.lineTo(w, horizonY - 35);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      // Moonlit snowy ridge caps on mountains
      ctx.fillStyle = "rgba(224, 242, 254, 0.22)";
      [[w * 0.14, horizonY - 125], [w * 0.44, horizonY - 148], [w * 0.80, horizonY - 135]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 26, py + 42); ctx.lineTo(px - 18, py + 34); ctx.closePath(); ctx.fill();
      });

      // Dense Multi-Layer Snow-Laden Taiga Spruce Forest
      bgTrees.forEach((bt) => {
        const baseY = horizonY + (bt.layer === 0 ? -2 : 14);
        const th = bt.h * 1.28;
        ctx.fillStyle = bt.layer === 0 ? "#092528" : "#05191a";
        ctx.beginPath(); ctx.moveTo(bt.x, baseY - th); ctx.lineTo(bt.x + bt.w * 1.05, baseY); ctx.lineTo(bt.x - bt.w * 1.05, baseY); ctx.closePath(); ctx.fill();
        // Snow-dusted pine tips
        ctx.fillStyle = "rgba(224, 250, 255, 0.28)";
        ctx.beginPath(); ctx.moveTo(bt.x, baseY - th); ctx.lineTo(bt.x + bt.w * 0.42, baseY - th * 0.68); ctx.lineTo(bt.x - bt.w * 0.42, baseY - th * 0.68); ctx.closePath(); ctx.fill();
      });

      // Drifting silvery Taiga valley mist
      const mistG = ctx.createLinearGradient(0, horizonY - 24, 0, horizonY + 34);
      mistG.addColorStop(0, "transparent");
      mistG.addColorStop(0.5, "rgba(186, 230, 253, 0.14)");
      mistG.addColorStop(1, "transparent");
      ctx.fillStyle = mistG;
      ctx.fillRect(0, horizonY - 24, w, 58);

      // Deep rolling snowdrifts
      const snowG = ctx.createLinearGradient(0, horizonY, 0, h);
      snowG.addColorStop(0, "rgba(186, 230, 253, 0.30)");
      snowG.addColorStop(0.35, "rgba(12, 46, 52, 0.88)");
      snowG.addColorStop(1, "rgba(3, 13, 18, 0.98)");
      ctx.fillStyle = snowG;
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 6);
      ctx.quadraticCurveTo(w * 0.25, horizonY - 14, w * 0.5, horizonY + 8);
      ctx.quadraticCurveTo(w * 0.78, horizonY + 22, w, horizonY - 8);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      // Animated White Winter Hare hopping along the snowdrifts!
      taigaHare.hop += 0.09;
      taigaHare.x += taigaHare.dir * 0.85;
      if (taigaHare.x > w * 0.34) taigaHare.dir = -1;
      if (taigaHare.x < w * 0.08) taigaHare.dir = 1;
      const hy = g.foliageBottomY + 26 - Math.abs(Math.sin(taigaHare.hop)) * 12;
      ctx.save();
      ctx.translate(taigaHare.x, hy);
      ctx.scale(taigaHare.dir, 1);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -5, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, -12, 2, 5.5, -0.2, 0, Math.PI * 2); ctx.ellipse(9, -12, 2, 5.5, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-9, -1, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(9.5, -5.5, 1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Trotting Red Taiga Fox on the right snowy ridge!
      taigaFox.ph += 0.1;
      taigaFox.x += taigaFox.dir * 0.78;
      if (taigaFox.x > w * 0.92) taigaFox.dir = -1;
      if (taigaFox.x < w * 0.66) taigaFox.dir = 1;
      const fy = g.foliageBottomY + 24 - Math.abs(Math.sin(taigaFox.ph)) * 3.5;
      ctx.save();
      ctx.translate(taigaFox.x, fy);
      ctx.scale(taigaFox.dir, 1);
      // Fluffy bushy tail with white tip
      ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.ellipse(-12, -2, 8, 3.8, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(-18, -3.5, 3, 0, Math.PI * 2); ctx.fill();
      // Body, legs & pointed head
      ctx.strokeStyle = "#451a03"; ctx.lineWidth = 2;
      const fLeg = Math.sin(taigaFox.ph) * 4;
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-5 - fLeg, 7); ctx.moveTo(5, 0); ctx.lineTo(5 + fLeg, 7); ctx.stroke();
      ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.ellipse(0, -3, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -7); ctx.lineTo(15, -5); ctx.lineTo(8, -1); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(7, -7); ctx.lineTo(8, -12); ctx.lineTo(10, -7); ctx.fill();
      ctx.restore();

      // Soaring Snowy Owl gracefully gliding across the moonlit Taiga sky!
      taigaOwl.x += taigaOwl.dir * 1.15;
      if (taigaOwl.x > w + 70) { taigaOwl.dir = -1; taigaOwl.y = Math.max(72, h * (0.14 + Math.random() * 0.14)); }
      if (taigaOwl.x < -70) { taigaOwl.dir = 1; taigaOwl.y = Math.max(72, h * (0.14 + Math.random() * 0.14)); }
      const flap = Math.sin(t * 4.6) * 10;
      const oy = taigaOwl.y + Math.sin(t * 1.6) * 8;
      ctx.save();
      ctx.translate(taigaOwl.x, oy);
      ctx.scale(taigaOwl.dir, 1);
      ctx.fillStyle = "rgba(240, 253, 250, 0.9)";
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      // Graceful flapping wings
      ctx.strokeStyle = "rgba(240, 253, 250, 0.92)"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, -1); ctx.quadraticCurveTo(-11, -10 + flap, -22, -4 + flap * 1.3);
      ctx.moveTo(2, -1);  ctx.quadraticCurveTo(10, -10 + flap, 18, -5 + flap * 1.2);
      ctx.stroke();
      ctx.restore();

      // Dynamic wind-swept snow gusts racing diagonally over the Taiga!
      windGusts.forEach((wg) => {
        wg.x += wg.spd; wg.y += wg.spd * 0.22;
        if (wg.x > w + wg.len) { wg.x = -wg.len; wg.y = Math.random() * h * 0.72; }
        const gg = ctx.createLinearGradient(wg.x, wg.y, wg.x + wg.len, wg.y + wg.len * 0.18);
        gg.addColorStop(0, "transparent");
        gg.addColorStop(0.5, `rgba(224, 242, 254, ${wg.a.toFixed(2)})`);
        gg.addColorStop(1, "transparent");
        ctx.strokeStyle = gg; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(wg.x, wg.y); ctx.lineTo(wg.x + wg.len, wg.y + wg.len * 0.18); ctx.stroke();
      });
    }

    /* ---------------- LOCATION 4: COZY RUSSIAN WINTER VILLAGE (ЗИМНЯЯ ДЕРЕВНЯ) ---------------- */
    function drawVillageScenery(g, horizonY) {
      // Gentle snowy hills & background trees
      ctx.fillStyle = "#0a2229";
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 14);
      ctx.quadraticCurveTo(w * 0.3, horizonY - 62, w * 0.55, horizonY - 14);
      ctx.quadraticCurveTo(w * 0.8, horizonY - 72, w, horizonY - 12);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      bgTrees.forEach((bt) => {
        ctx.fillStyle = bt.layer === 0 ? "#082124" : "#05171a";
        ctx.beginPath(); ctx.moveTo(bt.x, horizonY + 6 - bt.h * 0.85); ctx.lineTo(bt.x + bt.w, horizonY + 6); ctx.lineTo(bt.x - bt.w, horizonY + 6); ctx.closePath(); ctx.fill();
      });

      // Traditional Russian Wooden Log Izbas with Carved Window Frames (Наличники) & Chimney Smoke!
      function drawIzba(ix, iy, sc) {
        ctx.save();
        ctx.translate(ix, iy);
        ctx.scale(sc, sc);
        // Log cabin body
        ctx.fillStyle = "#4a2715"; ctx.fillRect(-46, -42, 92, 42);
        // Horizontal log lines
        ctx.strokeStyle = "rgba(25, 12, 6, 0.45)"; ctx.lineWidth = 1.4;
        for (let ly = -34; ly < 0; ly += 8) {
          ctx.beginPath(); ctx.moveTo(-46, ly); ctx.lineTo(46, ly); ctx.stroke();
        }
        // Steep snow-covered gable roof
        ctx.fillStyle = "#2b160c";
        ctx.beginPath(); ctx.moveTo(-56, -40); ctx.lineTo(0, -76); ctx.lineTo(56, -40); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(240, 253, 250, 0.92)"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-54, -40); ctx.lineTo(0, -76); ctx.lineTo(54, -40); ctx.stroke();
        // Brick chimney + cozy curling smoke
        ctx.fillStyle = "#7f1d1d"; ctx.fillRect(18, -72, 11, 20);
        for (let sm = 0; sm < 4; sm++) {
          const sy = -76 - ((t * 15 + sm * 14) % 52);
          const sx = 23 + Math.sin(t * 2.2 + sm) * 6;
          const sa = Math.max(0, 0.4 - (-sy - 76) / 130);
          ctx.fillStyle = `rgba(224, 242, 254, ${sa.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(sx, sy, 4 + sm * 1.6, 0, Math.PI * 2); ctx.fill();
        }
        // Glowing warm windows with carved white/blue Russian frames!
        [-22, 18].forEach((wx) => {
          const wg = ctx.createRadialGradient(wx, -21, 2, wx, -21, 32);
          wg.addColorStop(0, "rgba(253, 224, 71, 0.55)"); wg.addColorStop(1, "transparent");
          ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(wx, -21, 32, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e0f2fe"; ctx.fillRect(wx - 11, -32, 22, 22);
          ctx.fillStyle = "#fde047"; ctx.fillRect(wx - 8, -29, 16, 16);
          ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(wx, -29); ctx.lineTo(wx, -13); ctx.moveTo(wx - 8, -21); ctx.lineTo(wx + 8, -21); ctx.stroke();
        });
        ctx.restore();
      }

      const izbaY = g.foliageBottomY + 4;
      drawIzba(w * 0.14, izbaY, Math.min(1.05, Math.max(0.66, w / 940)));
      if (w >= 460) drawIzba(w * 0.86, izbaY + 4, Math.min(0.98, Math.max(0.62, w / 980)));

      // Rustic snowy wooden picket fence along the village edge
      ctx.strokeStyle = "rgba(120, 66, 36, 0.78)"; ctx.lineWidth = 2.4;
      for (let fx = 10; fx < w; fx += 18) {
        if (Math.abs(fx - g.cx) < g.maxHalfW * 0.95) continue;
        ctx.beginPath(); ctx.moveTo(fx, izbaY + 8); ctx.lineTo(fx, izbaY - 8); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, izbaY + 2); ctx.lineTo(g.cx - g.maxHalfW * 0.95, izbaY + 2);
      ctx.moveTo(g.cx + g.maxHalfW * 0.95, izbaY + 2); ctx.lineTo(w, izbaY + 2);
      ctx.stroke();

      // Snowy Village Road & Drifts
      const snowG = ctx.createLinearGradient(0, horizonY, 0, h);
      snowG.addColorStop(0, "rgba(204, 232, 240, 0.30)");
      snowG.addColorStop(0.4, "rgba(15, 48, 52, 0.88)");
      snowG.addColorStop(1, "rgba(4, 15, 19, 0.98)");
      ctx.fillStyle = snowG;
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 8); ctx.quadraticCurveTo(w * 0.5, horizonY - 8, w, horizonY + 8);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      // Rustic Snowy Wooden Well on the right village yard!
      if (w >= 500) {
        const wx = w * 0.75, wy = izbaY + 18;
        ctx.save(); ctx.translate(wx, wy);
        ctx.fillStyle = "#5c3422"; ctx.fillRect(-13, -12, 26, 14);
        ctx.fillStyle = "#3b1d12"; ctx.fillRect(-11, -34, 3, 22); ctx.fillRect(8, -34, 3, 22);
        ctx.fillStyle = "#2b160c";
        ctx.beginPath(); ctx.moveTo(-19, -32); ctx.lineTo(0, -47); ctx.lineTo(19, -32); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(240, 253, 250, 0.9)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-18, -32); ctx.lineTo(0, -47); ctx.lineTo(18, -32); ctx.stroke();
        ctx.restore();
      }

      // Gliding Horse-Drawn Russian Troika Sleigh along the snowy road!
      villageTroika.x += villageTroika.dir * 1.05;
      if (villageTroika.x > w + 160) villageTroika.dir = -1;
      if (villageTroika.x < -160) villageTroika.dir = 1;
      const trY = izbaY + 16;
      ctx.save();
      ctx.translate(villageTroika.x, trY);
      ctx.scale(villageTroika.dir, 1);
      // Warm sleigh lantern halo
      const trG = ctx.createRadialGradient(-2, -16, 2, -2, -16, 30);
      trG.addColorStop(0, "rgba(254, 240, 138, 0.72)"); trG.addColorStop(1, "transparent");
      ctx.fillStyle = trG; ctx.beginPath(); ctx.arc(-2, -16, 30, 0, Math.PI * 2); ctx.fill();
      // Carved ruby sleigh + golden runners
      ctx.fillStyle = "#9f1239";
      ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(4, -12); ctx.quadraticCurveTo(10, -20, 14, -17); ctx.lineTo(6, -2); ctx.lineTo(-22, -2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-28, 1); ctx.lineTo(14, 1); ctx.quadraticCurveTo(20, 0, 19, -5); ctx.stroke();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(4, -16, 2.5, 0, Math.PI * 2); ctx.fill();
      // Galloping white winter horse in front!
      const hBob = Math.sin(t * 7.5) * 2.5;
      ctx.strokeStyle = "#d6d3d1"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(28, -8); ctx.lineTo(25 + hBob, 2); ctx.moveTo(39, -8); ctx.lineTo(42 - hBob, 2); ctx.stroke();
      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath(); ctx.ellipse(34, -12 + hBob * 0.3, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(45, -19 + hBob * 0.4, 4, 0, Math.PI * 2); ctx.fill();
      // Reins & traditional Troika arch (дуга)
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(41, -14, 8, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(42, -18); ctx.stroke();
      ctx.restore();

      // Two playful kids tossing arcing snowballs in the left snowy yard!
      if (w >= 480) {
        const k1x = w * 0.21, k2x = w * 0.30, ky = izbaY + 26;
        // Kid 1 & Kid 2 silhouettes
        [
          { x: k1x, col: "#e11d48", dir: 1 },
          { x: k2x, col: "#0284c7", dir: -1 }
        ].forEach((kd) => {
          ctx.save(); ctx.translate(kd.x, ky);
          ctx.fillStyle = kd.col; ctx.fillRect(-4.5, -14, 9, 10);
          ctx.fillStyle = "#fed7aa"; ctx.beginPath(); ctx.arc(0, -18, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, -20, 4, Math.PI, 0); ctx.fill();
          ctx.restore();
        });
        // Arcing snowball flying back and forth
        const sb = snowballs[0];
        sb.u += 0.028;
        if (sb.u >= 1) { sb.u = 0; sb.dir *= -1; }
        const sbx = sb.dir === 1 ? k1x + (k2x - k1x) * sb.u : k2x - (k2x - k1x) * sb.u;
        const sby = ky - 14 - Math.sin(sb.u * Math.PI) * 26;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(sbx, sby, 2.8, 0, Math.PI * 2); ctx.fill();
      }
    }

    /* ---------------- UNIFIED SKY + LOCATION RENDERER ---------------- */
    function drawAtmosphericWorld(g) {
      const sky = SKY_THEMES[getActiveSkyKey()];
      const locId = LOCATIONS[locIdx].id;
      const horizonY = g.foliageBottomY - 12;

      // 1. Live Time-of-Day Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
      skyGrad.addColorStop(0, sky.top);
      skyGrad.addColorStop(0.55, sky.mid);
      skyGrad.addColorStop(1, sky.hor);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Twinkling stars
      if (sky.starAlpha > 0.05) {
        skyStars.forEach((st) => {
          const a = sky.starAlpha * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 25 * st.sp + st.ph)));
          ctx.fillStyle = `rgba(240, 253, 250, ${a.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
        });
      }

      // 3. Polar Aurora (extra lush in Taiga & Ded Moroz, or when magic-aurora is bought!)
      const hasAuroraShop = opts.isEquipped("magic-aurora");
      const locAurBonus = (locId === "taiga" || locId === "dedmoroz") ? 0.65 : 0.28;
      const aurStrength = hasAuroraShop ? 1.0 : (sky.auroraBoost * locAurBonus);
      if (aurStrength > 0.08) {
        const bands = [
          { y: h * 0.16, col: `rgba(52, 211, 153, ${(0.22 * aurStrength).toFixed(2)})`, freq: 0.0028, sp: 0.9 },
          { y: h * 0.25, col: `rgba(56, 189, 248, ${(0.18 * aurStrength).toFixed(2)})`, freq: 0.0021, sp: -0.7 },
          { y: h * 0.12, col: `rgba(253, 224, 71, ${(0.12 * aurStrength).toFixed(2)})`, freq: 0.0033, sp: 0.6 }
        ];
        bands.forEach((rb, idx) => {
          ctx.beginPath(); ctx.moveTo(0, 0);
          for (let x = 0; x <= w + 32; x += 32) ctx.lineTo(x, rb.y + Math.sin(x * rb.freq + t * rb.sp + idx * 1.8) * 32);
          ctx.lineTo(w, rb.y + 120); ctx.lineTo(0, rb.y + 120); ctx.closePath();
          const ag = ctx.createLinearGradient(0, rb.y - 34, 0, rb.y + 120);
          ag.addColorStop(0, "transparent"); ag.addColorStop(0.45, rb.col); ag.addColorStop(1, "transparent");
          ctx.fillStyle = ag; ctx.fill();
        });
      }

      // 4. Moon / Winter Sun
      ctx.save();
      const mg = ctx.createRadialGradient(g.moonX, g.moonY, 6, g.moonX, g.moonY, 72);
      mg.addColorStop(0, "rgba(254, 249, 195, 0.95)");
      mg.addColorStop(0.35, "rgba(253, 230, 138, 0.30)");
      mg.addColorStop(1, "transparent");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(g.moonX, g.moonY, 72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef9c3"; ctx.beginPath(); ctx.arc(g.moonX, g.moonY, 22, 0, Math.PI * 2); ctx.fill();
      if (sky.moonMode === "moon-bright" || sky.moonMode === "moon-warm") {
        ctx.fillStyle = "rgba(217, 179, 100, 0.22)";
        ctx.beginPath(); ctx.arc(g.moonX - 6, g.moonY - 4, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(g.moonX + 7, g.moonY + 6, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 5. Quiet Distant Sky Fireworks (Shop item: magic-fireworks-sky)
      if (opts.isEquipped("magic-fireworks-sky")) {
        if (Math.random() < 0.025 && bgFireworks.length < 4) {
          const fxX = Math.random() < 0.5 ? w * (0.12 + Math.random() * 0.22) : w * (0.66 + Math.random() * 0.22);
          const fxY = h * (0.10 + Math.random() * 0.22);
          const pal = ["#fde68a", "#5eead4", "#fb7185", "#38bdf8", "#a7f3d0"];
          const col = pal[Math.floor(Math.random() * pal.length)];
          const sparks = Array.from({ length: 24 }, (_, k) => {
            const a = (Math.PI * 2 * k) / 24 + (Math.random() - 0.5) * 0.16;
            const s = 0.9 + Math.random() * 1.9;
            return { x: fxX, y: fxY, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 1.2 + Math.random() * 1.2 };
          });
          bgFireworks.push({ sparks, col, life: 0, maxLife: 62 });
        }
        for (let i = bgFireworks.length - 1; i >= 0; i--) {
          const fw = bgFireworks[i]; fw.life++;
          ctx.fillStyle = fw.col; ctx.globalAlpha = Math.max(0, 1 - fw.life / fw.maxLife) * 0.85;
          fw.sparks.forEach((sp) => { sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.025; sp.vx *= 0.97; ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill(); });
          ctx.globalAlpha = 1;
          if (fw.life >= fw.maxLife) bgFireworks.splice(i, 1);
        }
      }

      // 6. Star Constellation Arch (Shop item: magic-moon-bridge)
      if (opts.isEquipped("magic-moon-bridge")) {
        const archRx = Math.min(w * 0.44, g.maxHalfW * 1.58), archRy = g.foliageH * 0.86, archCy = g.foliageBottomY + 12;
        ctx.save();
        ctx.strokeStyle = "rgba(253, 230, 138, 0.26)"; ctx.lineWidth = 1.4; ctx.setLineDash([4, 6]);
        ctx.beginPath(); ctx.ellipse(g.cx, archCy, archRx, archRy, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        ctx.setLineDash([]);
        for (let s = 0; s <= 12; s++) {
          const ang = Math.PI * (1.08 + (s / 12) * 0.84);
          const sx = g.cx + Math.cos(ang) * archRx, sy = archCy + Math.sin(ang) * archRy;
          const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + s * 0.9);
          const sg = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, 12 * tw);
          sg.addColorStop(0, s % 2 === 0 ? "rgba(253,224,71,0.85)" : "rgba(94,234,212,0.78)"); sg.addColorStop(1, "transparent");
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 12 * tw, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(sx, sy, 1.8 + tw, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 7. Shooting Stars & Flying Golden Sleigh
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i]; s.x += s.vx; s.y += s.vy; s.life++;
        const a = Math.max(0, 1 - s.life / s.maxLife);
        const sg = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8);
        sg.addColorStop(0, `rgba(255,251,235,${a.toFixed(2)})`); sg.addColorStop(0.4, `rgba(253,224,71,${(a * 0.6).toFixed(2)})`); sg.addColorStop(1, "transparent");
        ctx.strokeStyle = sg; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8); ctx.stroke();
        if (s.life >= s.maxLife) shootingStars.splice(i, 1);
      }

      if (sleigh) {
        sleigh.x += sleigh.vx; sleigh.y = sleigh.baseY + Math.sin(sleigh.x * 0.015) * 18;
        ctx.save(); ctx.translate(sleigh.x, sleigh.y);
        const slg = ctx.createRadialGradient(0, 0, 6, 0, 0, 70);
        slg.addColorStop(0, "rgba(253,230,138,0.55)"); slg.addColorStop(1, "transparent");
        ctx.fillStyle = slg; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e11d48";
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(12, 0); ctx.quadraticCurveTo(18, -12, 24, -8); ctx.lineTo(14, 10); ctx.lineTo(-22, 10); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-28, 13); ctx.lineTo(24, 13); ctx.quadraticCurveTo(32, 11, 30, 4); ctx.stroke();
        ctx.strokeStyle = "rgba(253,230,138,0.65)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(16, 2); ctx.lineTo(54, -2); ctx.stroke();
        [44, 66].forEach((rx, ri) => {
          const ry = -2 + Math.sin(t * 9 + ri * 2) * 3;
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.ellipse(rx, ry, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(rx + 6, ry - 5, 3, 0, Math.PI * 2); ctx.fill();
          if (ri === 1) { ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(rx + 9.5, ry - 5, 1.8, 0, Math.PI * 2); ctx.fill(); }
        });
        ctx.restore();
        for (let k = 0; k < 2; k++) sleighSparks.push({ x: sleigh.x - 20 + (Math.random() - 0.5) * 14, y: sleigh.y + 8, vx: -0.6 + (Math.random() - 0.5) * 0.8, vy: 0.4 + Math.random() * 1.1, r: 1.4 + Math.random() * 2.2, life: 0, maxLife: 46 });
        if (sleigh.x > w + 140) sleigh = null;
      }
      for (let i = sleighSparks.length - 1; i >= 0; i--) {
        const sp = sleighSparks[i]; sp.x += sp.vx; sp.y += sp.vy; sp.life++;
        ctx.fillStyle = `rgba(253,230,138,${Math.max(0, 1 - sp.life / sp.maxLife).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
        if (sp.life >= sp.maxLife) sleighSparks.splice(i, 1);
      }

      // 8. RENDER ACTIVE LOCATION WORLD!
      if (locId === "bazaar") drawBazaarScenery(g, horizonY);
      else if (locId === "dedmoroz") drawDedMorozScenery(g, horizonY);
      else if (locId === "taiga") drawTaigaScenery(g, horizonY);
      else drawVillageScenery(g, horizonY);

      // 9. Vintage Brass Street Lanterns (Shop item: magic-lanterns)
      if (opts.isEquipped("magic-lanterns")) {
        const offset = Math.min(w * 0.34, g.maxHalfW + 86);
        [g.cx - offset, g.cx + offset].forEach((lx) => {
          if (lx < 24 || lx > w - 24) return;
          const baseY = g.foliageBottomY + 26, topLampY = baseY - 120;
          const lg = ctx.createRadialGradient(lx, topLampY, 4, lx, topLampY, 76);
          lg.addColorStop(0, "rgba(254,240,138,0.68)"); lg.addColorStop(0.4, "rgba(245,158,11,0.22)"); lg.addColorStop(1, "transparent");
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, topLampY, 76, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#44403c"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx, baseY); ctx.lineTo(lx, topLampY + 8); ctx.stroke();
          ctx.fillStyle = "#292524"; ctx.fillRect(lx - 8, baseY - 6, 16, 6);
          ctx.fillStyle = "#fef08a";
          ctx.beginPath(); ctx.moveTo(lx - 7, topLampY + 8); ctx.lineTo(lx - 10, topLampY - 8); ctx.lineTo(lx + 10, topLampY - 8); ctx.lineTo(lx + 7, topLampY + 8); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#292524";
          ctx.beginPath(); ctx.moveTo(lx - 13, topLampY - 8); ctx.lineTo(lx, topLampY - 18); ctx.lineTo(lx + 13, topLampY - 8); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(240,253,250,0.88)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(lx - 11, topLampY - 9); ctx.lineTo(lx, topLampY - 18); ctx.lineTo(lx + 11, topLampY - 9); ctx.stroke();
        });
      }
    }

    /* ---------------- MONUMENTAL CHRISTMAS TREE & COMPANIONS ---------------- */
    function drawPineTree(g) {
      const sway = Math.sin(t * 14) * shakeEnergy * 4.5;
      const hasFireplace = opts.isEquipped("magic-fireplace");

      const halo = ctx.createRadialGradient(g.cx, g.topY + g.foliageH * 0.5, 16, g.cx, g.topY + g.foliageH * 0.52, g.maxHalfW * 1.55);
      halo.addColorStop(0, hasFireplace ? "rgba(251,146,60,0.26)" : "rgba(252,211,77,0.16)");
      halo.addColorStop(0.55, "rgba(16,185,129,0.08)"); halo.addColorStop(1, "transparent");
      ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);

      if (hasFireplace) {
        const flick = 0.78 + 0.22 * Math.sin(t * 8.5) * Math.cos(t * 5.2);
        const fg = ctx.createRadialGradient(g.cx, g.foliageBottomY + 44, 14, g.cx, g.foliageBottomY + 28, g.maxHalfW * 1.45);
        fg.addColorStop(0, `rgba(251,146,60,${(0.48 * flick).toFixed(2)})`);
        fg.addColorStop(0.45, `rgba(245,158,11,${(0.22 * flick).toFixed(2)})`); fg.addColorStop(1, "transparent");
        ctx.fillStyle = fg; ctx.fillRect(0, g.foliageBottomY - 120, w, 220);
      }

      const skirtGrad = ctx.createRadialGradient(g.cx, g.foliageBottomY + 32, 8, g.cx, g.foliageBottomY + 32, g.maxHalfW * 1.1);
      skirtGrad.addColorStop(0, "rgba(159,18,57,0.62)"); skirtGrad.addColorStop(0.55, "rgba(13,59,54,0.45)"); skirtGrad.addColorStop(1, "transparent");
      ctx.fillStyle = skirtGrad; ctx.beginPath(); ctx.ellipse(g.cx, g.foliageBottomY + 32, g.maxHalfW * 1.06, 26, 0, 0, Math.PI * 2); ctx.fill();

      if (opts.isEquipped("magic-train")) {
        ctx.save(); ctx.strokeStyle = "rgba(253,230,138,0.38)"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.ellipse(g.cx, g.foliageBottomY + 36, g.maxHalfW * 0.94, 21, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }

      const trunkW = Math.max(22, g.maxHalfW * 0.16);
      const trunkGrad = ctx.createLinearGradient(g.cx - trunkW / 2, 0, g.cx + trunkW / 2, 0);
      trunkGrad.addColorStop(0, "#2c1810"); trunkGrad.addColorStop(0.5, "#5c3422"); trunkGrad.addColorStop(1, "#24130c");
      ctx.fillStyle = trunkGrad; ctx.fillRect(g.cx - trunkW / 2, g.foliageBottomY - 8, trunkW, 42);

      // 6 Lush Evergreen Bough Tiers
      const tiers = 6;
      for (let i = 0; i < tiers; i++) {
        const progress = i / (tiers - 1);
        const tierBotY = g.foliageBottomY - progress * (g.foliageH * 0.78);
        const tierTopY = tierBotY - g.foliageH * (0.28 - progress * 0.03);
        const tierHalfW = g.maxHalfW * (1.0 - progress * 0.70);
        const tierSway = sway * (0.3 + progress * 0.7);

        const pGrad = ctx.createLinearGradient(g.cx, tierTopY, g.cx, tierBotY);
        pGrad.addColorStop(0, "#105c46"); pGrad.addColorStop(0.55, "#08382c"); pGrad.addColorStop(1, "#041c17");

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(g.cx + tierSway, tierTopY);
        ctx.quadraticCurveTo(g.cx + tierHalfW * 0.62 + tierSway * 0.6, (tierTopY + tierBotY) * 0.54, g.cx + tierHalfW + tierSway * 0.3, tierBotY);
        const scallops = Math.max(3, 6 - Math.floor(i / 2));
        for (let s = scallops - 1; s >= 0; s--) {
          const sx1 = g.cx - tierHalfW + ((s + 1) / scallops) * (tierHalfW * 2);
          const sx0 = g.cx - tierHalfW + (s / scallops) * (tierHalfW * 2);
          ctx.quadraticCurveTo((sx0 + sx1) / 2 + tierSway * 0.25, tierBotY + 12, sx0 + tierSway * 0.3, tierBotY);
        }
        ctx.quadraticCurveTo(g.cx - tierHalfW * 0.62 + tierSway * 0.6, (tierTopY + tierBotY) * 0.54, g.cx + tierSway, tierTopY);
        ctx.closePath(); ctx.fillStyle = pGrad; ctx.fill();
        ctx.strokeStyle = "rgba(110,231,183,0.18)"; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(g.cx - tierHalfW * 0.92 + tierSway * 0.3, tierBotY - 1);
        ctx.quadraticCurveTo(g.cx + tierSway * 0.25, tierBotY + 9, g.cx + tierHalfW * 0.92 + tierSway * 0.3, tierBotY - 1);
        ctx.strokeStyle = "rgba(224,250,255,0.28)"; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.restore();
      }

      // Garlands
      const palette = GARLAND_MODES[modeIdx].colors;
      [
        { y1: 0.22, y2: 0.30, w: 0.34, bulbs: 6 },
        { y1: 0.38, y2: 0.48, w: 0.54, bulbs: 9 },
        { y1: 0.55, y2: 0.67, w: 0.72, bulbs: 12 },
        { y1: 0.74, y2: 0.87, w: 0.88, bulbs: 15 }
      ].forEach((gl, gi) => {
        const leftX = g.cx - g.maxHalfW * gl.w, rightX = g.cx + g.maxHalfW * gl.w;
        const yLeft = g.topY + gl.y1 * g.foliageH, yRight = g.topY + gl.y2 * g.foliageH, ctrlY = (yLeft + yRight) / 2 + 24;
        ctx.beginPath(); ctx.moveTo(leftX, yLeft); ctx.quadraticCurveTo(g.cx, ctrlY, rightX, yRight);
        ctx.strokeStyle = "rgba(252,211,77,0.32)"; ctx.lineWidth = 1.3; ctx.stroke();
        for (let b = 0; b <= gl.bulbs; b++) {
          const u = b / gl.bulbs, inv = 1 - u;
          const bx = inv * inv * leftX + 2 * inv * u * g.cx + u * u * rightX;
          const by = inv * inv * yLeft + 2 * inv * u * ctrlY + u * u * yRight;
          const col = palette[(b + gi) % palette.length];
          const tw = 0.55 + 0.45 * Math.sin(t * 3.2 + b * 1.1 + gi * 2.0);
          const bg = ctx.createRadialGradient(bx, by, 0.5, bx, by, 9.5 * tw);
          bg.addColorStop(0, col); bg.addColorStop(1, "transparent");
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 9.5 * tw, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(bx, by, 2.0, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Presents under tree
      const openedCount = opts.getOpenedCount();
      [
        { dx: -0.56, w: 32, h: 25, body: "#be123c", rib: "#fde68a", min: 1 },
        { dx:  0.46, w: 36, h: 28, body: "#0f766e", rib: "#fcd34d", min: 5 },
        { dx: -0.30, w: 28, h: 22, body: "#b45309", rib: "#fffbeb", min: 10 },
        { dx:  0.22, w: 30, h: 23, body: "#1d4ed8", rib: "#fde68a", min: 15 },
        { dx: -0.78, w: 24, h: 19, body: "#047857", rib: "#fb7185", min: 22 },
        { dx:  0.74, w: 27, h: 21, body: "#9f1239", rib: "#fcd34d", min: 28 }
      ].forEach((gf) => {
        if (openedCount < gf.min) return;
        const gx = g.cx + gf.dx * g.maxHalfW - gf.w / 2, gy = g.foliageBottomY + 30 - gf.h;
        ctx.save();
        ctx.fillStyle = gf.body; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(gx, gy, gf.w, gf.h, 3) : ctx.rect(gx, gy, gf.w, gf.h); ctx.fill();
        ctx.fillStyle = gf.rib; ctx.fillRect(gx + gf.w / 2 - 2, gy, 4, gf.h); ctx.fillRect(gx, gy + gf.h / 2 - 2, gf.w, 4);
        ctx.strokeStyle = gf.rib; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(gx + gf.w / 2 - 4, gy - 2, 4, 2.5, -0.3, 0, Math.PI * 2); ctx.ellipse(gx + gf.w / 2 + 4, gy - 2, 4, 2.5, 0.3, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });

      // Companion 1: Cozy Sleeping Cat
      if (opts.isEquipped("magic-cat")) {
        const cxCat = g.cx - g.maxHalfW * 0.14, cyCat = g.foliageBottomY + 36;
        ctx.save(); ctx.translate(cxCat, cyCat);
        ctx.fillStyle = "#881337"; ctx.beginPath(); ctx.ellipse(0, 6, 23, 8.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1; ctx.stroke();
        ctx.scale(1, 1 + Math.sin(t * 2.2) * 0.04);
        ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.ellipse(-2, 0, 15, 9.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(10, -2, 6.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(8, -12.5); ctx.lineTo(11, -7); ctx.moveTo(11, -7); ctx.lineTo(14, -12.5); ctx.lineTo(15, -5); ctx.fill();
        ctx.strokeStyle = "#451a03"; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(8.5, -1.5, 1.8, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.beginPath(); ctx.arc(13, -1.5, 1.8, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(-18, 9, -8 + Math.sin(t * 2.4) * 2, 8); ctx.stroke();
        ctx.restore();
      }

      // Companion 2: Waving Snowman
      if (opts.isEquipped("magic-snowman-friend")) {
        const smX = g.cx + Math.min(w * 0.30, g.maxHalfW + 52), smY = g.foliageBottomY + 26;
        if (smX < w - 24) {
          snowmanWaveBoost *= 0.96;
          const wave = Math.sin(t * (3.2 + snowmanWaveBoost * 10)) * (0.28 + snowmanWaveBoost * 0.4);
          ctx.save(); ctx.translate(smX, smY);
          ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(0, 10, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#f1f5f9"; ctx.beginPath(); ctx.arc(0, -6, 21, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(0, -33, 15, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(0, -54, 11.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-12, -44, 24, 6); ctx.fillRect(5, -42, 5, 14);
          ctx.fillStyle = "#1e293b"; [-36, -29, -22].forEach((by) => { ctx.beginPath(); ctx.arc(0, by, 2, 0, Math.PI * 2); ctx.fill(); });
          ctx.beginPath(); ctx.arc(-4, -56, 1.6, 0, Math.PI * 2); ctx.arc(4, -56, 1.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(10, -52); ctx.lineTo(0, -50); ctx.fill();
          ctx.fillStyle = "#1c1917"; ctx.fillRect(-13, -65, 26, 3.5); ctx.fillRect(-8.5, -78, 17, 14);
          ctx.fillStyle = "#fde047"; ctx.fillRect(-8.5, -68, 17, 2.5);
          ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(-27, -26); ctx.stroke();
          ctx.save(); ctx.translate(14, -34); ctx.rotate(-0.6 + wave); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, -10); ctx.stroke(); ctx.restore();
          ctx.restore();
        }
      }

      // Companion 3: Snow Candles
      if (opts.isEquipped("magic-hearth-candles")) {
        [-0.96, -0.68, -0.44, 0.44, 0.68, 0.96].forEach((ox, ci) => {
          const cxC = g.cx + ox * g.maxHalfW, cyC = g.foliageBottomY + 34 + (ci % 2 === 0 ? 4 : -2);
          if (cxC < 18 || cxC > w - 18) return;
          const flick = 0.82 + 0.18 * Math.sin(t * 9 + ci * 2.1), ch = 13 + (ci % 3) * 4;
          const cg = ctx.createRadialGradient(cxC, cyC - ch - 4, 1, cxC, cyC - ch - 4, 24 * flick);
          cg.addColorStop(0, "rgba(253,224,71,0.75)"); cg.addColorStop(0.5, "rgba(249,115,22,0.25)"); cg.addColorStop(1, "transparent");
          ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cxC, cyC - ch - 4, 24 * flick, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.fillRect(cxC - 3.5, cyC - ch, 7, ch);
          ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.ellipse(cxC, cyC - ch - 4, 2.2 * flick, 4.2 * flick, 0, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Companion 4: Northern Reindeer Friend (always drawn in Taiga OR when bought!)
      if (opts.isEquipped("magic-deer-friend") || LOCATIONS[locIdx].id === "taiga") {
        const drX = g.cx - Math.min(w * 0.30, g.maxHalfW + 58), drY = g.foliageBottomY + 28;
        if (drX > 32) {
          deerHopBoost *= 0.94;
          const hopY = -Math.abs(Math.sin(t * 7)) * deerHopBoost * 10;
          ctx.save(); ctx.translate(drX, drY + hopY);
          const ag = ctx.createRadialGradient(12, -52, 2, 12, -52, 28);
          ag.addColorStop(0, "rgba(253,230,138,0.48)"); ag.addColorStop(1, "transparent");
          ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(12, -52, 28, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#92400e"; ctx.lineWidth = 3; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(-15, 6); ctx.moveTo(-5, -18); ctx.lineTo(-4, 6); ctx.moveTo(8, -18); ctx.lineTo(7, 6); ctx.moveTo(14, -18); ctx.lineTo(17, 6); ctx.stroke();
          ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.ellipse(0, -24, 20, 11, -0.05, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(10, -28); ctx.lineTo(19, -46); ctx.lineTo(25, -44); ctx.lineTo(18, -22); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#fef3c7"; ctx.beginPath(); ctx.ellipse(0, -18, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(-20, -28, 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(10, -34, 13, 4.5);
          ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.ellipse(24, -47, 9, 5.5, 0.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#1c1917"; ctx.beginPath(); ctx.arc(24, -49, 1.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(32, -46, 2.4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(19, -52); ctx.lineTo(14, -67); ctx.moveTo(16, -60); ctx.lineTo(9, -63); ctx.moveTo(22, -52); ctx.lineTo(26, -68); ctx.moveTo(24, -60); ctx.lineTo(31, -62); ctx.stroke();
          ctx.restore();
        }
      }

      for (let i = catHearts.length - 1; i >= 0; i--) {
        const ch = catHearts[i]; ch.y -= 0.9; ch.x += Math.sin(t * 4 + i) * 0.4; ch.life++;
        ctx.fillStyle = `rgba(251,113,133,${Math.max(0, 1 - ch.life / 48).toFixed(2)})`;
        ctx.font = "14px serif"; ctx.textAlign = "center"; ctx.fillText("♥", ch.x, ch.y);
        if (ch.life >= 48) catHearts.splice(i, 1);
      }
    }

    function drawToyTrain(g) {
      if (!opts.isEquipped("magic-train")) return;
      const rx = g.maxHalfW * 0.94, ry = 21, cy = g.foliageBottomY + 36, ang = t * 0.62;
      [0, -0.22, -0.44].forEach((offset, idx) => {
        const a = ang + offset, x = g.cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        ctx.save(); ctx.translate(x, y); ctx.globalAlpha = Math.sin(a) >= -0.15 ? 1.0 : 0.45;
        const dir = -Math.sin(a) >= 0 ? 1 : -1; ctx.scale(dir, 1);
        if (idx === 0) {
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-11, -11, 22, 11);
          ctx.fillStyle = "#fde68a"; ctx.fillRect(-11, -14, 9, 4);
          ctx.fillStyle = "#1c1917"; ctx.fillRect(5, -16, 4, 6);
          const lg = ctx.createRadialGradient(13, -6, 1, 16, -6, 13); lg.addColorStop(0, "rgba(254,240,138,0.95)"); lg.addColorStop(1, "transparent");
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(14, -6, 13, 0, Math.PI * 2); ctx.fill();
          if (Math.random() < 0.22) trainSteam.push({ x: x + dir * 7, y: y - 18, vx: (Math.random() - 0.5) * 0.4, vy: -0.7 - Math.random() * 0.4, r: 2.5, life: 0, maxLife: 32 });
        } else {
          ctx.fillStyle = idx === 1 ? "#0f766e" : "#b45309"; ctx.fillRect(-9, -9, 18, 9);
          ctx.fillStyle = "#fde68a"; ctx.fillRect(-5, -13, 10, 4);
        }
        ctx.fillStyle = "#fcd34d"; ctx.beginPath(); ctx.arc(-6, 1, 2.6, 0, Math.PI * 2); ctx.arc(6, 1, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      for (let i = trainSteam.length - 1; i >= 0; i--) {
        const s = trainSteam[i]; s.x += s.vx; s.y += s.vy; s.r += 0.1; s.life++;
        ctx.fillStyle = `rgba(240,253,250,${(Math.max(0, 1 - s.life / s.maxLife) * 0.55).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        if (s.life >= s.maxLife) trainSteam.splice(i, 1);
      }
    }

    /* ---------------- 7 ROYAL TOPPERS ---------------- */
    function drawTopper(node, isLit, isHover) {
      const topperId = opts.getEquippedTopper() || "topper-star";
      const bright = isLit || topperId !== "topper-star";
      const glowR = bright ? 40 : 20, scale = isHover ? 1.24 : 1.06;
      ctx.save(); ctx.translate(node.x, node.y);
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, glowR);
      if (topperId === "topper-aurora") { sg.addColorStop(0, "rgba(94,234,212,0.95)"); sg.addColorStop(0.5, "rgba(56,189,248,0.4)"); sg.addColorStop(1, "transparent"); }
      else { sg.addColorStop(0, bright ? "rgba(253,224,71,0.92)" : "rgba(253,224,71,0.35)"); sg.addColorStop(1, "transparent"); }
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();
      ctx.scale(scale, scale);

      if (topperId === "topper-heart-crown") {
        ctx.strokeStyle = "rgba(253,224,71,0.75)"; ctx.lineWidth = 1.4;
        for (let a = 0; a < 8; a++) { const ang = (a * Math.PI) / 4 + t * 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * 11, Math.sin(ang) * 11); ctx.lineTo(Math.cos(ang) * 17, Math.sin(ang) * 17); ctx.stroke(); }
        ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.moveTo(0, 11); ctx.bezierCurveTo(-17, -2, -14, -15, 0, -6); ctx.bezierCurveTo(14, -15, 17, -2, 0, 11); ctx.fill();
        ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.6; ctx.stroke();
      } else if (topperId === "topper-snowflake-queen") {
        ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 2.1; ctx.lineCap = "round";
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3 + t * 0.16;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 16, Math.sin(ang) * 16); ctx.stroke();
          const bx = Math.cos(ang) * 10, by = Math.sin(ang) * 10;
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang + 0.7) * 5, by + Math.sin(ang + 0.7) * 5); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang - 0.7) * 5, by + Math.sin(ang - 0.7) * 5); ctx.stroke();
        }
        ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      } else if (topperId === "topper-aurora") {
        const dg = ctx.createLinearGradient(-12, -16, 12, 16); dg.addColorStop(0, "#e0f2fe"); dg.addColorStop(0.5, "#5eead4"); dg.addColorStop(1, "#fde047");
        ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(12, 0); ctx.lineTo(0, 15); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.3; ctx.stroke();
      } else if (topperId === "topper-crown") {
        ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.moveTo(-14, 7); ctx.lineTo(-16, -6); ctx.lineTo(-7, 0); ctx.lineTo(0, -12); ctx.lineTo(7, 0); ctx.lineTo(16, -6); ctx.lineTo(14, 7); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#fffbeb"; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = "#e11d48"; [-8, 0, 8].forEach((rx) => { ctx.beginPath(); ctx.arc(rx, 2.5, 2.3, 0, Math.PI * 2); ctx.fill(); });
      } else if (topperId === "topper-angel") {
        ctx.fillStyle = "rgba(240,253,250,0.92)"; ctx.beginPath(); ctx.ellipse(-9, 1, 8, 4.5, -0.45, 0, Math.PI * 2); ctx.ellipse(9, 1, 8, 4.5, 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(7, 11); ctx.lineTo(-7, 11); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(0, -7, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, -13, 5.5, 2, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (topperId === "topper-moon") {
        ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0, 12, 0.45, Math.PI * 1.75); ctx.arc(5, -2.5, 9.5, Math.PI * 1.65, 0.55, true); ctx.fill();
        ctx.save(); ctx.translate(8, -5); drawStarShape(4.5, 1.8, 4, "#fffbeb"); ctx.restore();
      } else {
        drawStarShape(isLit ? 16 : 12, isLit ? 5.8 : 4.2, 8, isLit ? "#fde047" : "rgba(253,224,71,0.48)");
        if (isLit) drawStarShape(8.5, 3, 4, "#fffbeb");
      }
      ctx.restore();
    }

    /* ---------------- 31 CALENDAR ORNAMENTS ---------------- */
    function drawCalendarOrnament(node, isLit, isToday, isHover) {
      if (node.isPeak) { drawTopper(node, isLit, isHover); return; }
      const swayAng = Math.sin(t * 2.1 + node.day * 0.8) * (0.065 + shakeEnergy * 0.30);
      ctx.save(); ctx.translate(node.x, node.y);
      if (!isLit) {
        const p = 0.45 + 0.55 * Math.sin(t * 2.8 + node.day);
        if (isToday) {
          const hg = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
          hg.addColorStop(0, `rgba(252,211,77,${(0.84 * p).toFixed(2)})`); hg.addColorStop(1, "transparent");
          ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
          drawStarShape(7, 2.8, 4, "#fde68a");
        } else {
          ctx.strokeStyle = "rgba(252,211,77,0.32)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(0, 0, isHover ? 5 : 3.2, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore(); return;
      }
      ctx.rotate(swayAng); ctx.scale(isHover ? 1.3 : 1.0, isHover ? 1.3 : 1.0);
      const og = ctx.createRadialGradient(0, 0, 1, 0, 0, 16);
      og.addColorStop(0, "rgba(253,230,138,0.36)"); og.addColorStop(1, "transparent");
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();

      switch (node.ornament.type) {
        case "bauble-ruby":     drawBauble(8.2, "#fb7185", "#881337", true, node.day); break;
        case "bauble-gold":     drawBauble(8.2, "#fde047", "#b45309", true, node.day); break;
        case "bauble-emerald":  drawBauble(8.2, "#34d399", "#064e3b", true, node.day); break;
        case "bauble-sapphire": drawBauble(8.2, "#38bdf8", "#1e3a8a", true, node.day); break;
        case "bauble-pearl":    drawBauble(8.0, "#f8fafc", "#94a3b8", false, node.day); break;
        case "star-gold":       drawStarShape(9.5, 4.2, 5, "#fcd34d"); drawStarShape(5, 2.2, 5, "#fffbeb"); break;
        case "snowflake":
          ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 1.6;
          for (let a = 0; a < 6; a++) { const ang = (a * Math.PI) / 3 + t * 0.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 8.5, Math.sin(ang) * 8.5); ctx.stroke(); }
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill(); break;
        case "bell":
          ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.moveTo(0, -7); ctx.bezierCurveTo(6, -6, 7, 3, 9, 6); ctx.lineTo(-9, 6); ctx.bezierCurveTo(-7, 3, -6, -6, 0, -7); ctx.fill();
          ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(Math.sin(t * 4) * 1.5, 7, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-3.5, -8, 7, 2.5); break;
        case "candy":
          ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(1, -4, 4, Math.PI, 0, false); ctx.lineTo(5, 7); ctx.stroke();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4; ctx.setLineDash([2.5, 2.5]); ctx.stroke(); ctx.setLineDash([]); break;
        case "gift-mini":
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-7, -6, 14, 13);
          ctx.fillStyle = "#fde68a"; ctx.fillRect(-1.5, -6, 3, 13); ctx.fillRect(-7, -1, 14, 3); break;
        case "heart-ruby": {
          const beat = 1 + Math.sin(t * 3.8) * 0.08;
          ctx.scale(beat, beat);
          ctx.fillStyle = "#f43f5e"; ctx.beginPath(); ctx.moveTo(0, 7); ctx.bezierCurveTo(-11, -1, -9, -10, 0, -4); ctx.bezierCurveTo(9, -10, 11, -1, 0, 7); ctx.fill();
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1; ctx.stroke(); break;
        }
        case "moon":
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0.4, Math.PI * 1.75); ctx.arc(3.5, -1.5, 6, Math.PI * 1.65, 0.5, true); ctx.fill(); break;
        case "lantern": {
          const flick = 0.75 + 0.25 * Math.sin(t * 7 + node.day);
          ctx.fillStyle = `rgba(253,224,71,${flick.toFixed(2)})`; ctx.fillRect(-4.5, -5, 9, 10);
          ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.5; ctx.strokeRect(-4.5, -5, 9, 10);
          ctx.fillStyle = "#78350f"; ctx.fillRect(-6, -7, 12, 2.2); ctx.fillRect(-6, 5, 12, 2.2); break;
        }
        case "bow-ruby":
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.ellipse(-5, -1, 5.5, 3.5, -0.3, 0, Math.PI * 2); ctx.ellipse(5, -1, 5.5, 3.5, 0.3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, -1, 2.5, 0, Math.PI * 2); ctx.fill(); break;
        default: drawBauble(8.0, "#fde047", "#b45309", true, node.day);
      }
      ctx.restore();
    }

    /* ---------------- 38 LIVELY ANIMATED SHOP ORNAMENTS ---------------- */
    function drawShopOrnament(sn, isHover) {
      const swayAng = Math.sin(t * 2.3 + sn.x * 0.05) * (0.08 + shakeEnergy * 0.34);
      const isPB = sn.id === "toy-photo-ball" || sn.id === "toy-photo-ball-2";
      const scale = isHover ? 1.34 : 1.08;

      ctx.save();
      ctx.translate(sn.x, sn.y);
      ctx.rotate(sn.id === "toy-horse" ? Math.sin(t * 3.2) * 0.24 : swayAng);
      ctx.scale(scale, scale);

      // Living warm shimmer halo
      const pulse = 0.82 + 0.18 * Math.sin(t * 3.1 + sn.y * 0.07);
      const gl = ctx.createRadialGradient(0, 0, 2, 0, 0, (isPB ? 27 : 19) * pulse);
      gl.addColorStop(0, isPB ? "rgba(251,113,133,0.58)" : "rgba(253,224,71,0.48)");
      gl.addColorStop(1, "transparent");
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, (isPB ? 27 : 19) * pulse, 0, Math.PI * 2); ctx.fill();

      // Golden thread + hanging ring
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, isPB ? -16.5 : -10.8, 2.2, 0, Math.PI * 2); ctx.stroke();

      const blink = Math.sin(t * 1.4 + sn.x) > 0.96; // Cute natural eye-blink on animals!

      switch (sn.id) {
        case "toy-photo-ball":
        case "toy-photo-ball-2": {
          const isSecond = sn.id === "toy-photo-ball-2";
          const imgObj = isSecond ? photoBaubleImg2 : photoBaubleImg;
          const ok = isSecond ? photoBaubleLoaded2 : photoBaubleLoaded;
          ctx.fillStyle = isSecond ? "#5eead4" : "#fcd34d"; ctx.fillRect(-4, -15, 8, 4);
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.clip();
          if (ok) {
            const iw = imgObj.naturalWidth, ih = imgObj.naturalHeight, side = Math.min(iw, ih);
            ctx.drawImage(imgObj, (iw - side) / 2, (ih - side) * 0.25, side, side, -14, -14, 28, 28);
          } else { ctx.fillStyle = isSecond ? "#0f766e" : "#be123c"; ctx.fillRect(-14, -14, 28, 28); }
          ctx.fillStyle = "rgba(255,255,255,0.32)"; ctx.beginPath(); ctx.ellipse(-5, -5, 6, 3.2, -0.6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = isSecond ? "#e0f2fe" : "#fde68a"; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
          break;
        }
        case "toy-pinecone": {
          // Vintage Soviet ribbed amber-gold glass pinecone
          ctx.fillStyle = "#fcd34d"; ctx.fillRect(-3, -11, 6, 3);
          const pcG = ctx.createRadialGradient(-3, -3, 1, 0, 1, 10);
          pcG.addColorStop(0, "#fef08a"); pcG.addColorStop(0.55, "#b45309"); pcG.addColorStop(1, "#451a03");
          ctx.fillStyle = pcG;
          ctx.beginPath(); ctx.ellipse(0, 1, 6.2, 9.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(254, 240, 138, 0.6)"; ctx.lineWidth = 0.9;
          for (let ry = -5; ry <= 6; ry += 3.5) {
            ctx.beginPath(); ctx.moveTo(-5, ry); ctx.quadraticCurveTo(0, ry + 2.5, 5, ry); ctx.stroke();
          }
          break;
        }
        case "toy-clock-5min": {
          // Live ticking "5 Minutes to Midnight" Carnival Night Clock!
          ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(0, 0, 9.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(0, 0, 7.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#1c1917"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
          // Hour hand at 12, ticking minute hand oscillating at 11:55..11:59!
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -4.5); ctx.stroke();
          const minAng = -Math.PI / 2 - 0.52 + Math.sin(t * 2.4) * 0.12;
          ctx.strokeStyle = "#e11d48"; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minAng) * 5.8, Math.sin(minAng) * 5.8); ctx.stroke();
          ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(0, 0, 1.3, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "toy-samovar": {
          // Gleaming Brass Russian Samovar with rising animated steam!
          const smG = ctx.createRadialGradient(-2, -1, 1, 0, 1, 8);
          smG.addColorStop(0, "#fef08a"); smG.addColorStop(0.55, "#d97706"); smG.addColorStop(1, "#78350f");
          ctx.fillStyle = smG;
          ctx.beginPath(); ctx.ellipse(0, 1, 6.5, 7.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillRect(-3, -8.5, 6, 3); ctx.fillRect(-5, 7.5, 10, 2);
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(-7, 0, 2.5, Math.PI / 2, Math.PI * 1.5); ctx.arc(7, 0, 2.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
          // Tiny rising steam curl
          const sy = -10 - ((t * 8) % 8);
          ctx.fillStyle = `rgba(255,251,235,${Math.max(0, 0.7 - ((-10 - sy) / 10)).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(Math.sin(t * 4) * 2, sy, 1.6, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "toy-matryoshka": {
          // Painted Ruby-and-Gold Russian Matryoshka Doll
          ctx.fillStyle = "#e11d48";
          ctx.beginPath(); ctx.ellipse(0, 3.5, 6.8, 6.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, -4, 4.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.ellipse(0, 4.5, 4.4, 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fed7aa"; ctx.beginPath(); ctx.arc(0, -4.2, 3.3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#1c1917";
          if (!blink) { ctx.beginPath(); ctx.arc(-1.2, -4.5, 0.7, 0, Math.PI * 2); ctx.arc(1.2, -4.5, 0.7, 0, Math.PI * 2); ctx.fill(); }
          ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(-2.1, -3.5, 0.7, 0, Math.PI * 2); ctx.arc(2.1, -3.5, 0.7, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "toy-cosmonaut": {
          // Retro Soviet Glass Cosmonaut + orbiting star!
          ctx.fillStyle = "#e2e8f0"; ctx.fillRect(-4.5, -1, 9, 8);
          ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(0, -5, 4.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.ellipse(0, -5, 3.4, 2.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-4.5, 1.5, 9, 1.8);
          ctx.fillStyle = "#cbd5e1"; ctx.fillRect(-4, 7, 3, 3.5); ctx.fillRect(1, 7, 3, 3.5);
          // Orbiting tiny golden star
          const ox = Math.cos(t * 2.8) * 9, oy = Math.sin(t * 2.8) * 4 - 4;
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(ox, oy, 1.5, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "toy-troika": {
          // Trio of Gleaming Bells on Ruby Ribbon
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-7, -7, 14, 2.6);
          [[-5, 2], [0, 4], [5, 2]].forEach(([bx, by], i) => {
            ctx.fillStyle = i === 1 ? "#fde047" : "#e2e8f0";
            ctx.beginPath(); ctx.arc(bx, by + Math.sin(t * 4 + i) * 0.8, 3.6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx - 1, by - 1, 1.1, 0, Math.PI * 2); ctx.fill();
          });
          break;
        }
        case "toy-cocoa": {
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-6, -4, 11, 11);
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(5.5, 1.5, 3.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
          ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(-3, -5, 2.2, 0, Math.PI * 2); ctx.arc(0.5, -5.5, 2.3, 0, Math.PI * 2); ctx.arc(3.5, -4.8, 2, 0, Math.PI * 2); ctx.fill();
          // Animated hot cocoa steam!
          const cy2 = -8 - ((t * 7) % 8);
          ctx.fillStyle = `rgba(255,251,235,${Math.max(0, 0.72 - ((-8 - cy2) / 9)).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(Math.sin(t * 3.5) * 2.2, cy2, 1.5, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "toy-castle": {
          // Crystal Castle with Twinkling Golden Windows!
          ctx.fillStyle = "#38bdf8"; ctx.fillRect(-6, -2, 12, 9);
          ctx.fillStyle = "#5eead4"; ctx.fillRect(-7, -6, 3.5, 13); ctx.fillRect(3.5, -6, 3.5, 13); ctx.fillRect(-2, -8, 4, 15);
          ctx.fillStyle = "#fde047";
          ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(-5.2, -10); ctx.lineTo(-3.5, -6); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-2, -8); ctx.lineTo(0, -12.5); ctx.lineTo(2, -8); ctx.fill();
          ctx.beginPath(); ctx.moveTo(3.5, -6); ctx.lineTo(5.2, -10); ctx.lineTo(7, -6); ctx.fill();
          if (Math.sin(t * 4) > -0.2) { ctx.fillStyle = "#fef08a"; ctx.fillRect(-1, 1, 2, 3); ctx.fillRect(-5.8, 0, 1.5, 2); ctx.fillRect(4.5, 0, 1.5, 2); }
          break;
        }
        case "toy-owl":
          ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.ellipse(0, 1, 6.2, 7.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.ellipse(0, 3, 4, 4.5, 0, 0, Math.PI * 2); ctx.fill();
          if (!blink) {
            ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(-2.5, -2.5, 2.2, 0, Math.PI * 2); ctx.arc(2.5, -2.5, 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(-2.5, -2.5, 1.1, 0, Math.PI * 2); ctx.arc(2.5, -2.5, 1.1, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-4, -2.5); ctx.lineTo(-1, -2.5); ctx.moveTo(1, -2.5); ctx.lineTo(4, -2.5); ctx.stroke();
          }
          ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(-1.2, -0.5); ctx.lineTo(1.2, -0.5); ctx.lineTo(0, 2); ctx.fill();
          break;
        case "toy-bullfinch": {
          const wingY = Math.sin(t * 5.5) * 1.1;
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.ellipse(0, 2, 6.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(-3, -3.5, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(4, wingY, 4.6, 2.6, 0.3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.moveTo(-6.5, -3.5); ctx.lineTo(-9.5, -2.5); ctx.lineTo(-6.5, -1.5); ctx.fill();
          break;
        }
        case "toy-vinyl": {
          ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(148,163,184,0.5)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
          // Spinning vinyl gloss reflection
          ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(0, 0, 6.2, t * 2, t * 2 + 0.9); ctx.stroke();
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "toy-hourglass": {
          ctx.fillStyle = "#d97706"; ctx.fillRect(-5.5, -8, 11, 2); ctx.fillRect(-5.5, 6, 11, 2);
          ctx.fillStyle = "rgba(224,242,254,0.85)";
          ctx.beginPath(); ctx.moveTo(-4.5, -6); ctx.lineTo(4.5, -6); ctx.lineTo(0, 0); ctx.lineTo(4.5, 6); ctx.lineTo(-4.5, 6); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
          const fillH = 1.5 + ((t * 0.8) % 3.5);
          ctx.fillStyle = "#fde047";
          ctx.beginPath(); ctx.moveTo(-3, 5.6); ctx.lineTo(3, 5.6); ctx.lineTo(0, 5.6 - fillH); ctx.closePath(); ctx.fill();
          break;
        }
        case "toy-gingerbread":
          ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(0, -5, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-3.8, -1, 7.6, 8);
          ctx.lineWidth = 2.6; ctx.strokeStyle = "#b45309"; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-7, 1); ctx.lineTo(7, 1); ctx.moveTo(-2.5, 7); ctx.lineTo(-4, 10); ctx.moveTo(2.5, 7); ctx.lineTo(4, 10); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-1.5, -5.5, 0.9, 0, Math.PI * 2); ctx.arc(1.5, -5.5, 0.9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(0, 2, 1.3, 0, Math.PI * 2); ctx.arc(0, 5, 1.3, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-deer":
          ctx.fillStyle = "#fcd34d"; ctx.beginPath(); ctx.ellipse(0, 2, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(4, -4, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(3, -7); ctx.lineTo(0, -11); ctx.moveTo(5, -7); ctx.lineTo(8, -11); ctx.stroke();
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(7.5, -4, 1.4 + Math.sin(t * 4) * 0.3, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-jazz-note":
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.ellipse(-3, 5, 4, 3, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0.5, 4); ctx.lineTo(0.5, -8); ctx.quadraticCurveTo(7, -6, 6, -1); ctx.stroke();
          break;
        case "toy-snowman":
          ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(0, 4.5, 5.5, 0, Math.PI * 2); ctx.arc(0, -3.5, 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-4.5, -0.5, 9, 2.2);
          ctx.fillStyle = "#1e293b"; ctx.fillRect(-3.5, -9, 7, 3.5); ctx.fillRect(-5, -6, 10, 1.3);
          ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(4.5, -2.8); ctx.lineTo(0, -2.2); ctx.fill();
          break;
        case "toy-skates":
          ctx.fillStyle = "#f8fafc"; ctx.fillRect(-4, -7, 5, 10); ctx.beginPath(); ctx.ellipse(1, 3, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-5, 7.5); ctx.lineTo(7, 7.5); ctx.quadraticCurveTo(9.5, 7, 9, 4.5); ctx.stroke();
          break;
        case "toy-nutcracker":
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-4.5, -1, 9, 8); ctx.fillStyle = "#fde68a"; ctx.fillRect(-4.5, -5.5, 9, 4.5);
          ctx.fillStyle = "#1e293b"; ctx.fillRect(-5, -10, 10, 5); ctx.fillStyle = "#fde047"; ctx.fillRect(-4.5, 2, 9, 1.8);
          ctx.fillStyle = "#1d4ed8"; ctx.fillRect(-4.2, 7, 3.5, 4); ctx.fillRect(0.7, 7, 3.5, 4);
          break;
        case "toy-key":
          ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, -5, 4.2, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 9); ctx.moveTo(0, 5); ctx.lineTo(4.5, 5); ctx.moveTo(0, 8); ctx.lineTo(3.5, 8); ctx.stroke();
          break;
        case "toy-angel":
          ctx.fillStyle = "#f0fdfa"; ctx.beginPath(); ctx.ellipse(-6, 0, 5, 3, -0.4 + Math.sin(t * 4) * 0.12, 0, Math.PI * 2); ctx.ellipse(6, 0, 5, 3, 0.4 - Math.sin(t * 4) * 0.12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(5, 8); ctx.lineTo(-5, 8); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(0, -5, 3, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-crown":
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.moveTo(-7, 5); ctx.lineTo(-8, -4); ctx.lineTo(-3, 0); ctx.lineTo(0, -7); ctx.lineTo(3, 0); ctx.lineTo(8, -4); ctx.lineTo(7, 5); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(0, 2, 1.8, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-polar-bear":
          ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(-4.5, -7, 2.2, 0, Math.PI * 2); ctx.arc(4.5, -7, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, -3.5, 5, 0, Math.PI * 2); ctx.arc(0, 4, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-5, 0, 10, 2.5);
          ctx.fillStyle = "#1e293b"; if (!blink) { ctx.beginPath(); ctx.arc(-1.8, -4.5, 0.9, 0, Math.PI * 2); ctx.arc(1.8, -4.5, 0.9, 0, Math.PI * 2); ctx.fill(); }
          ctx.beginPath(); ctx.arc(0, -2.5, 1.2, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-mitten":
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-5, -5, 9, 13, 4) : ctx.rect(-5, -5, 9, 13); ctx.fill();
          ctx.beginPath(); ctx.ellipse(5, 1, 3.5, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.fillRect(-5.5, -7.5, 10, 3);
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(-0.5, 1.5, 1.8, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-violin":
          ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.ellipse(0, 4, 4.8, 4.2, 0, 0, Math.PI * 2); ctx.ellipse(0, -1.5, 3.6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.lineTo(0, -9.5); ctx.stroke();
          ctx.fillStyle = "#451a03"; ctx.fillRect(-1.2, 0, 2.4, 5);
          break;
        case "toy-wreath-mini":
          ctx.strokeStyle = "#10b981"; ctx.lineWidth = 3.8; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(0, -6.5, 2.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(5, 3, 1.3, 0, Math.PI * 2); ctx.arc(-5, 3, 1.3, 0, Math.PI * 2); ctx.arc(0, 6.5, 1.3, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-crystal":
          ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6.5, -1); ctx.lineTo(0, 9.5); ctx.lineTo(-6.5, -1); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 1.2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 9.5); ctx.stroke();
          break;
        case "toy-balloon":
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(0, -2.5, 6.8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(0, -2.5, 3, 6.8, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "#b45309"; ctx.fillRect(-2.5, 6, 5, 3.5);
          break;
        case "toy-teddy":
          ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(-4.5, -7, 2.3, 0, Math.PI * 2); ctx.arc(4.5, -7, 2.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, -3.5, 4.8, 0, Math.PI * 2); ctx.arc(0, 4, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, 4, 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-3.5, -0.5, 7, 2.2);
          ctx.fillStyle = "#1c1917"; if (!blink) { ctx.beginPath(); ctx.arc(-1.6, -4.5, 0.9, 0, Math.PI * 2); ctx.arc(1.6, -4.5, 0.9, 0, Math.PI * 2); ctx.fill(); }
          break;
        case "toy-fox":
          ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-4, -9); ctx.lineTo(-1, -5); ctx.lineTo(1, -5); ctx.lineTo(4, -9); ctx.lineTo(6, -3); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.ellipse(0, 5, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(5.5, 5, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#1c1917"; if (!blink) { ctx.beginPath(); ctx.arc(-2, -3, 0.9, 0, Math.PI * 2); ctx.arc(2, -3, 0.9, 0, Math.PI * 2); ctx.fill(); }
          ctx.beginPath(); ctx.arc(0, 1.5, 1.1, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-penguin":
          ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.ellipse(0, 1, 6, 7.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.ellipse(0, 2.5, 3.8, 5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde047"; ctx.fillRect(-5, -2.5, 10, 2.2);
          ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.moveTo(-1.5, -4); ctx.lineTo(1.5, -4); ctx.lineTo(0, -1.8); ctx.fill();
          ctx.fillStyle = "#fff"; if (!blink) { ctx.beginPath(); ctx.arc(-2, -5.2, 1, 0, Math.PI * 2); ctx.arc(2, -5.2, 1, 0, Math.PI * 2); ctx.fill(); }
          break;
        case "toy-croissant":
          ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 4.5, -0.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-3, -3.5); ctx.lineTo(-1, 3.5); ctx.moveTo(2, -3.5); ctx.lineTo(3, 3.5); ctx.stroke();
          break;
        case "toy-cupcake":
          ctx.fillStyle = "#be123c"; ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(5.5, 1); ctx.lineTo(4, 7.5); ctx.lineTo(-4, 7.5); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.arc(-3, -1, 3.2, 0, Math.PI * 2); ctx.arc(3, -1, 3.2, 0, Math.PI * 2); ctx.arc(0, -3.5, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(0, -7, 1.8, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-camera":
          ctx.fillStyle = "#f8fafc"; ctx.fillRect(-7, -5, 14, 11);
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-7, 0, 14, 2.2);
          ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(0, 0.5, 3.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(0, 0.5, 1.7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde047"; ctx.fillRect(3.5, -4, 2.5, 2);
          break;
        case "toy-ticket":
          ctx.fillStyle = "#fbbf24"; ctx.fillRect(-7.5, -4.5, 15, 9);
          ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1.2; ctx.strokeRect(-6, -3, 12, 6);
          ctx.fillStyle = "#be123c"; ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
          break;
        case "toy-horse":
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 3, 8, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
          ctx.fillStyle = "#e11d48"; ctx.fillRect(-5, -3, 10, 5.5); ctx.beginPath(); ctx.arc(5, -5.5, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-4, 2.5); ctx.lineTo(-5, 8); ctx.moveTo(4, 2.5); ctx.lineTo(5, 8); ctx.stroke();
          break;
        case "toy-rose":
          ctx.fillStyle = "rgba(224,242,254,0.28)"; ctx.beginPath(); ctx.arc(0, -1, 8, Math.PI, 0); ctx.lineTo(8, 7); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(224,242,254,0.68)"; ctx.lineWidth = 1.1; ctx.stroke();
          ctx.strokeStyle = "#10b981"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -1); ctx.stroke();
          ctx.fillStyle = "#e11d48"; ctx.beginPath(); ctx.arc(0, -3, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde68a"; ctx.fillRect(-7, 6.5, 14, 2);
          break;
        default:
          drawStarShape(8, 3.5, 5, "#fde047");
      }
      ctx.restore();
    }

    function drawMagicDust(g) {
      if (!opts.isEquipped("magic-dust")) return;
      magicDust.forEach((d) => {
        d.ang += d.spd;
        const y = g.topY + d.ny * g.foliageH, rad = g.maxHalfW * (0.28 + d.ny * 0.9), x = g.cx + Math.cos(d.ang) * rad;
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 3 + d.ph));
        const gr = ctx.createRadialGradient(x, y, 0.5, x, y, d.r * 3.5);
        gr.addColorStop(0, `rgba(253,230,138,${a.toFixed(2)})`); gr.addColorStop(1, "transparent");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, d.r * 3.5, 0, Math.PI * 2); ctx.fill();
      });
    }

    function drawSceneSnow() {
      sceneSnow.forEach((f) => {
        f.y += f.vy; f.x += f.vx + Math.sin(t * 0.9 + f.ph) * 0.3;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + 8) f.x = -8; if (f.x < -8) f.x = w + 8;
        ctx.fillStyle = f.gold ? "rgba(253,230,138,0.65)" : "rgba(240,253,250,0.62)";
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });
    }

    /* ---------------- INTERACTIVE HIT DETECTION ---------------- */
    function hitTest(mx, my) {
      const g = getTreeGeometry();
      const locId = LOCATIONS[locIdx].id;

      // 1. Equipped shop ornaments
      for (let i = 0; i < shopNodes.length; i++) {
        const sn = shopNodes[i];
        if (!opts.isEquipped(sn.id)) continue;
        const hitR = (sn.id === "toy-photo-ball" || sn.id === "toy-photo-ball-2") ? 20 : 16;
        if (Math.hypot(mx - sn.x, my - sn.y) < hitR) return { kind: "shop", node: sn };
      }

      // 2. 31 Calendar ornaments
      let best = null, bestD = 19;
      for (let i = 0; i < nodes.length; i++) {
        const d = Math.hypot(mx - nodes[i].x, my - nodes[i].y);
        if (d < bestD) { bestD = d; best = { kind: "day", node: nodes[i] }; }
      }
      if (best) return best;

      // 3. Ded Moroz when in Ded Moroz location
      if (locId === "dedmoroz") {
        const dx = Math.max(72, g.cx - g.maxHalfW - 96), dy = g.foliageBottomY - 12;
        if (Math.hypot(mx - dx, my - dy) < 52) return { kind: "companion", id: "dedmoroz", x: dx, y: dy };
      }

      // 4. Companions
      if (opts.isEquipped("magic-cat")) {
        const cxCat = g.cx - g.maxHalfW * 0.14, cyCat = g.foliageBottomY + 36;
        if (Math.hypot(mx - cxCat, my - cyCat) < 28) return { kind: "companion", id: "cat", x: cxCat, y: cyCat };
      }
      if (opts.isEquipped("magic-snowman-friend")) {
        const smX = g.cx + Math.min(w * 0.30, g.maxHalfW + 52), smY = g.foliageBottomY - 8;
        if (Math.hypot(mx - smX, my - smY) < 42) return { kind: "companion", id: "snowman", x: smX, y: smY };
      }
      if (opts.isEquipped("magic-deer-friend") || locId === "taiga") {
        const drX = g.cx - Math.min(w * 0.30, g.maxHalfW + 58), drY = g.foliageBottomY - 8;
        if (Math.hypot(mx - drX, my - drY) < 42) return { kind: "companion", id: "deer", x: drX, y: drY };
      }
      if (opts.isEquipped("magic-train")) {
        const rx = g.maxHalfW * 0.94, ry = 21, cy = g.foliageBottomY + 36;
        const tx = g.cx + Math.cos(t * 0.62) * rx, ty = cy + Math.sin(t * 0.62) * ry;
        if (Math.hypot(mx - tx, my - ty) < 32) return { kind: "companion", id: "train", x: tx, y: ty };
      }
      if (Math.hypot(mx - g.moonX, my - g.moonY) < 32) return { kind: "companion", id: "moon", x: g.moonX, y: g.moonY };

      // 5. Open sky area
      if (my < g.foliageBottomY - 40 && Math.abs(mx - g.cx) > g.maxHalfW * 0.58) {
        return { kind: "sky", x: mx, y: my };
      }
      return null;
    }

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
      if (hit && hit.kind === "shop") {
        hoveredInfo = hit;
        tooltip.textContent = (hit.node.id === "toy-photo-ball" || hit.node.id === "toy-photo-ball-2")
          ? `🔮 ${hit.node.name} — нажми, чтобы открыть кадр!` : `🛍 ${hit.node.name}`;
        tooltip.classList.add("show"); canvas.style.cursor = "pointer";
      } else if (hit && hit.kind === "day") {
        hoveredInfo = hit;
        const n = hit.node, unlocked = n.day <= opts.getUnlockDay(), lit = opts.isOpened(n.day);
        tooltip.textContent = lit ? `${String(n.day).padStart(2, "0")} дек · ${n.ornament.name}`
          : unlocked ? `${String(n.day).padStart(2, "0")} дек · Нажми, чтобы повесить` : `${String(n.day).padStart(2, "0")} дек · Откроется позже`;
        tooltip.classList.add("show"); canvas.style.cursor = unlocked ? "pointer" : "default";
      } else if (hit && hit.kind === "companion") {
        hoveredInfo = hit;
        const names = { cat: "🐱 Спящий котик", snowman: "⛄ Друг-снеговик", deer: "🦌 Северный олень", train: "🚂 Паровозик", moon: "🌕 Зимняя луна", dedmoroz: "🎅 Дед Мороз и Снегурочка" };
        tooltip.textContent = names[hit.id] || "✦ Секрет";
        tooltip.classList.add("show"); canvas.style.cursor = "pointer";
      } else {
        hoveredInfo = null; tooltip.classList.remove("show");
        canvas.style.cursor = (hit && hit.kind === "sky") ? "crosshair" : "default";
      }
    });

    canvas.addEventListener("mouseleave", () => { hoveredInfo = null; tooltip.classList.remove("show"); });

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const hit = hitTest(mx, my);
      if (hit && hit.kind === "shop") {
        shakeTree(); if (opts.onTapShopToy) opts.onTapShopToy(hit.node);
      } else if (hit && hit.kind === "day") {
        if (hit.node.isPeak && opts.onTapPeak) opts.onTapPeak();
        opts.onSelectDay(hit.node.day);
      } else if (hit && hit.kind === "companion") {
        if (hit.id === "cat") for (let k = 0; k < 5; k++) catHearts.push({ x: hit.x + (Math.random() - 0.5) * 24, y: hit.y - 8, life: 0 });
        else if (hit.id === "snowman") snowmanWaveBoost = 1.0;
        else if (hit.id === "deer") deerHopBoost = 1.0;
        else if (hit.id === "dedmoroz") dedMagicBoost = 1.0;
        else if (hit.id === "train") for (let k = 0; k < 8; k++) trainSteam.push({ x: hit.x, y: hit.y - 16, vx: (Math.random() - 0.5) * 1.4, vy: -1.4 - Math.random(), r: 3.5, life: 0, maxLife: 40 });
        else if (hit.id === "moon") spawnShootingStar(hit.x + 20, hit.y - 10);
        if (opts.onTapCompanion) opts.onTapCompanion(hit.id);
      } else if (hit && hit.kind === "sky") {
        spawnShootingStar(mx, my); if (opts.onTapSky) opts.onTapSky();
      } else {
        shakeTree(); if (opts.onShakeTree) opts.onShakeTree();
      }
    });

    function animate() {
      t += 0.025; shakeEnergy *= 0.94;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);
        const g = getTreeGeometry();
        const locId = LOCATIONS[locIdx].id;

        drawAtmosphericWorld(g);
        drawPineTree(g);

        const unlockDay = opts.getUnlockDay(), isAuthor = opts.isAuthorMode();
        nodes.forEach((n) => {
          const isLit = opts.isOpened(n.day), isToday = !isAuthor && n.day === unlockDay && !isLit;
          const isHov = hoveredInfo && hoveredInfo.kind === "day" && hoveredInfo.node.day === n.day;
          drawCalendarOrnament(n, isLit, isToday, isHov);
        });
        shopNodes.forEach((sn) => {
          if (!opts.isEquipped(sn.id)) return;
          const isHov = hoveredInfo && hoveredInfo.kind === "shop" && hoveredInfo.node.id === sn.id;
          drawShopOrnament(sn, isHov);
        });

        drawToyTrain(g);
        drawMagicDust(g);

        // Foreground strolling people at the Bazaar & Village!
        if (locId === "bazaar") updateAndDrawWalkers(g, false);
        else if (locId === "village") updateAndDrawWalkers(g, true);

        drawSceneSnow();

        for (let i = puffSnow.length - 1; i >= 0; i--) {
          const p = puffSnow[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life++;
          ctx.fillStyle = `rgba(240,253,250,${Math.max(0, 1 - p.life / p.maxLife).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          if (p.life >= p.maxLife) puffSnow.splice(i, 1);
        }
      }
      requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener("resize", resize);
    animate();

    return {
      resize, shakeTree, cycleGarlandMode, unlockSecretGarland,
      cycleSkyMode, getSkyLabel,
      setLocation, cycleLocation, getLocationObj,
      triggerSleigh, triggerMeteorShower,
      getModeName: () => GARLAND_MODES[modeIdx].name
    };
  }

  window.createTreeController = createTreeController;
})();
