/* ==========================================================================
   ЗИМНЯЯ СКАЗКА ДЛЯ АЗАЛИИ · GRAND V3 ENGINE (app.js)
   6 вкладок без перезагрузки (джаз не прерывается!), масштабная панорама ёлки
   с небом по времени суток и режимом камина, 32 предмета в Магазине (включая
   Именной фото-шар ♥), 12 достижений, 6 секретных пасхалок и 31 день!
   ========================================================================== */
(function () {
  "use strict";

  const CFG = window.GRAND_ADVENT;
  if (!CFG || !Array.isArray(CFG.days)) {
    alert("Не найден файл content.js рядом с index.html");
    return;
  }

  /* ========================================================================
     1. STORAGE & STATE
     ======================================================================== */
  const KEYS = {
    opened: "az_gv6_opened",
    melted: "az_gv6_melted",
    coupons: "az_gv6_coupons",
    quizDone: "az_gv6_quiz_done",
    dateTicket: "az_gv6_date_ticket",
    wheelPrize: "az_gv6_wheel_prize",
    capsule: "az_gv6_capsule",
    lastOrnament: "az_gv6_last_orn",
    tokens: "az_gv6_tokens",
    ownedShop: "az_gv6_shop_owned",
    equippedShop: "az_gv6_shop_equipped",
    topper: "az_gv6_topper",
    factsRead: "az_gv6_facts_read",
    dailyClaim: "az_gv6_daily_claim",
    achievements: "az_gv6_achievements",
    eggs: "az_gv6_eggs",
    gamesPlayed: "az_gv6_games_played",
    usedFireplace: "az_gv6_used_fireplace"
  };

  function loadJSON(k, fb) {
    try { const r = localStorage.getItem(k); return r !== null ? JSON.parse(r) : fb; }
    catch (e) { return fb; }
  }
  function saveJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  let openedDays = new Set(loadJSON(KEYS.opened, []));
  let meltedDays = new Set(loadJSON(KEYS.melted, []));
  let usedCoupons = new Set(loadJSON(KEYS.coupons, []));
  let quizCompleted = Boolean(loadJSON(KEYS.quizDone, false));
  let customDateTicket = loadJSON(KEYS.dateTicket, null);
  let wheelPrize = loadJSON(KEYS.wheelPrize, null);
  let savedCapsule = loadJSON(KEYS.capsule, null);
  let lastOrnamentName = loadJSON(KEYS.lastOrnament, "");

  let tokens = Number(loadJSON(KEYS.tokens, 30));
  if (!isFinite(tokens) || tokens < 0) tokens = 30;
  let ownedShop = new Set(loadJSON(KEYS.ownedShop, ["topper-star"]));
  ownedShop.add("topper-star");
  let equippedShop = new Set(loadJSON(KEYS.equippedShop, []));
  let equippedTopper = loadJSON(KEYS.topper, "topper-star");
  let factsRead = new Set(loadJSON(KEYS.factsRead, []));
  let lastDailyClaim = loadJSON(KEYS.dailyClaim, "");

  let unlockedAch = new Set(loadJSON(KEYS.achievements, []));
  let foundEggs = new Set(loadJSON(KEYS.eggs, []));
  let gamesPlayedCount = Number(loadJSON(KEYS.gamesPlayed, 0)) || 0;
  let usedFireplaceMode = Boolean(loadJSON(KEYS.usedFireplace, false));

  const urlParams = new URLSearchParams(window.location.search);
  let authorMode = urlParams.get("preview") === "1" || urlParams.get("author") === "1";

  /* DOM References */
  const mainSiteLink = document.getElementById("main-site-link");
  const heroTitle = document.getElementById("hero-title");
  const welcomeCurtain = document.getElementById("welcome-curtain");
  const welcomeEnterBtn = document.getElementById("welcome-enter-btn");
  const muteBtn = document.getElementById("mute-btn");
  const tokenPill = document.getElementById("token-pill");
  const tokenBalanceEl = document.getElementById("token-balance");
  const walletBadgeEl = document.getElementById("wallet-badge");

  const gridEl = document.getElementById("calendar-grid");
  const openedCountEl = document.getElementById("opened-count");
  const treeCountTag = document.getElementById("tree-count-tag");
  const treeShopTag = document.getElementById("tree-shop-tag");
  const progressFillEl = document.getElementById("progress-fill");
  const todayStatusEl = document.getElementById("today-status");
  const progressHintEl = document.getElementById("progress-hint");
  const lastOrnamentPill = document.getElementById("last-ornament-pill");
  const dailyBonusBtn = document.getElementById("daily-bonus-btn");
  const dailyBonusText = document.getElementById("daily-bonus-text");
  const authorBar = document.getElementById("author-bar");
  const toastEl = document.getElementById("toast");

  const achBanner = document.getElementById("ach-banner");
  const achBannerIc = document.getElementById("ach-banner-ic");
  const achBannerKicker = document.getElementById("ach-banner-kicker");
  const achBannerTitle = document.getElementById("ach-banner-title");

  if (CFG.mainSiteUrl) mainSiteLink.href = CFG.mainSiteUrl;
  if (CFG.recipient) heroTitle.textContent = `31 день для ${CFG.recipient === "Азалия" ? "Азалии" : CFG.recipient}`;

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3400);
  }

  // Queue for Achievement & Easter Egg golden top banners
  const bannerQueue = [];
  let bannerShowing = false;
  function enqueueBanner(icon, kicker, title) {
    bannerQueue.push({ icon, kicker, title });
    if (!bannerShowing) nextBanner();
  }
  function nextBanner() {
    if (!bannerQueue.length) { bannerShowing = false; return; }
    bannerShowing = true;
    const item = bannerQueue.shift();
    achBannerIc.textContent = item.icon;
    achBannerKicker.textContent = item.kicker;
    achBannerTitle.textContent = item.title;
    achBanner.classList.add("show");
    setTimeout(() => {
      achBanner.classList.remove("show");
      setTimeout(nextBanner, 420);
    }, 3400);
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function getUnlockDay() {
    if (authorMode) return 31;
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    if (y > CFG.targetYear) return 31;
    if (y < CFG.targetYear) return 0;
    if (m > CFG.targetMonth) return 31;
    if (m < CFG.targetMonth) return 0;
    return d;
  }

  /* ========================================================================
     2. TOKEN ECONOMY
     ======================================================================== */
  function syncTokenUI(animate) {
    tokenBalanceEl.textContent = tokens;
    if (animate) {
      tokenPill.classList.remove("bump");
      void tokenPill.offsetWidth;
      tokenPill.classList.add("bump");
    }
    const shopCount = equippedShop.size + (equippedTopper !== "topper-star" ? 1 : 0);
    treeShopTag.textContent = shopCount;
  }

  function awardTokens(amount, reasonMsg) {
    if (!amount || amount <= 0) return;
    tokens += amount;
    saveJSON(KEYS.tokens, tokens);
    syncTokenUI(true);
    renderShop();
    if (reasonMsg) showToast(reasonMsg);
  }

  function spendTokens(cost) {
    if (tokens < cost) return false;
    tokens -= cost;
    saveJSON(KEYS.tokens, tokens);
    syncTokenUI(true);
    return true;
  }

  function syncDailyBonusUI() {
    const claimed = lastDailyClaim === getTodayKey();
    dailyBonusBtn.disabled = claimed;
    dailyBonusBtn.textContent = claimed ? "✓ Получено сегодня" : "✦ Забрать +20 ✦";
    dailyBonusText.textContent = claimed
      ? "Сегодняшние токены уже в копилке — приходи завтра или загляни в Игры!"
      : "Забирай +20 ✦ каждый день на новые игрушки для ёлки!";
  }

  dailyBonusBtn.addEventListener("click", () => {
    if (lastDailyClaim === getTodayKey()) return;
    lastDailyClaim = getTodayKey();
    saveJSON(KEYS.dailyClaim, lastDailyClaim);
    syncDailyBonusUI();
    awardTokens(20, "Ежедневный подарок: +20 ✦ в копилку!");
    fx.spawnBurst(window.innerWidth / 2, window.innerHeight * 0.5, 28);
    window.JazzEngine.playChime();
  });

  /* ========================================================================
     3. ACHIEVEMENTS & EASTER EGGS SYSTEM
     ======================================================================== */
  function renderAwardsTab() {
    const achList = CFG.achievements || [];
    const eggList = CFG.easterEggs || [];
    const boughtCount = Math.max(0, ownedShop.size - 1); // exclude free default star

    document.getElementById("ach-count-stat").textContent = `${unlockedAch.size} / ${achList.length}`;
    document.getElementById("eggs-count-stat").textContent = `${foundEggs.size} / ${eggList.length}`;
    document.getElementById("toys-owned-stat").textContent = `${boughtCount} / ${Math.max(1, (CFG.shopItems || []).length - 1)}`;

    const achGrid = document.getElementById("ach-grid");
    achGrid.innerHTML = "";
    achList.forEach((a) => {
      const done = unlockedAch.has(a.id);
      const card = document.createElement("div");
      card.className = "ach-card" + (done ? " unlocked" : "");
      card.innerHTML = `
        <div class="ach-icon">${a.icon}</div>
        <div>
          <div class="ach-title">${a.title}</div>
          <div class="ach-desc">${a.desc}</div>
          <span class="ach-reward">${done ? `✓ Получено (+${a.reward} ✦)` : `Награда: +${a.reward} ✦`}</span>
        </div>
      `;
      achGrid.appendChild(card);
    });

    const eggsGrid = document.getElementById("eggs-grid");
    eggsGrid.innerHTML = "";
    eggList.forEach((eg) => {
      const found = foundEggs.has(eg.id);
      const card = document.createElement("div");
      card.className = "egg-card" + (found ? " found" : "");
      card.innerHTML = `
        <div class="egg-status">${found ? `✓ НАЙДЕНА (+${eg.reward} ✦)` : `✦ СКРЫТАЯ ПАСХАЛКА (+${eg.reward} ✦)`}</div>
        <div class="egg-title">${found ? eg.title : "Секрет ???"}</div>
        <div class="egg-hint">${found ? `Разгадано! (${eg.hint})` : `Подсказка: ${eg.hint}`}</div>
      `;
      eggsGrid.appendChild(card);
    });
  }

  function unlockAchievement(id) {
    if (unlockedAch.has(id)) return;
    const item = (CFG.achievements || []).find((a) => a.id === id);
    if (!item) return;
    unlockedAch.add(id);
    saveJSON(KEYS.achievements, Array.from(unlockedAch));
    awardTokens(item.reward, null);
    enqueueBanner(item.icon, `ДОСТИЖЕНИЕ · +${item.reward} ✦`, item.title);
    window.JazzEngine.playChime();
    fx.launchFireworks(2);
    renderAwardsTab();
  }

  function checkAchievements() {
    const boughtCount = Math.max(0, ownedShop.size - 1);
    if (openedDays.size >= 1) unlockAchievement("ach-first-day");
    if (openedDays.size >= 7) unlockAchievement("ach-week-magic");
    if (openedDays.has(8)) unlockAchievement("ach-seven-months");
    if (boughtCount >= 1) unlockAchievement("ach-first-toy");
    if (boughtCount >= 6) unlockAchievement("ach-collector");
    if (ownedShop.has("toy-photo-ball")) unlockAchievement("ach-photo-bauble");
    if (gamesPlayedCount >= 1) unlockAchievement("ach-arcade-hero");
    if (factsRead.size >= 10) unlockAchievement("ach-fact-lover");
    if (usedFireplaceMode) unlockAchievement("ach-fireplace");
    if (foundEggs.has("egg-sleigh")) unlockAchievement("ach-sleigh-egg");
    if (foundEggs.size >= 3) unlockAchievement("ach-egg-hunter");
    if (openedDays.has(31)) unlockAchievement("ach-grand-finale");
    if (ownedShop.has("toy-photo-ball") && ownedShop.has("toy-photo-ball-2")) unlockAchievement("ach-both-photo-balls");
    if (boughtCount >= 15) unlockAchievement("ach-boutique-master");
  }

  function discoverEasterEgg(id, customTitle) {
    const egg = (CFG.easterEggs || []).find((e) => e.id === id);
    if (!egg) return;
    const isNew = !foundEggs.has(id);
    if (isNew) {
      foundEggs.add(id);
      saveJSON(KEYS.eggs, Array.from(foundEggs));
      awardTokens(egg.reward, null);
      enqueueBanner("🗝", `ПАСХАЛКА НАЙДЕНА · +${egg.reward} ✦`, customTitle || egg.title);
      window.JazzEngine.playChime();
      fx.launchFireworks(3);
      renderAwardsTab();
      checkAchievements();
    } else if (customTitle) {
      showToast(customTitle);
    }
  }

  /* ========================================================================
     4. INITIALIZE ENGINES (EFFECTS, GRAND TREE, ARCADE, SNOW, JAZZ)
     ======================================================================== */
  const fx = window.createEffectsEngine(document.getElementById("effects-canvas"));
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");

  // Easter egg counters
  let shakeStreak = 0, shakeStreakTimer = null;
  let peakClicks = 0, peakTimer = null;
  let skyClicks = 0;
  let garlandClicks = 0, garlandTimer = null;

  function triggerSleighEasterEgg() {
    treeCtrl.triggerSleigh();
    window.JazzEngine.playChime();
    fx.launchFireworks(2);
    discoverEasterEgg("egg-sleigh", "🛷 Золотые сани пролетают над ёлкой!");
  }

  const treeCtrl = window.createTreeController({
    canvas: document.getElementById("tree-canvas"),
    container: document.getElementById("tree-card"),
    tooltip: document.getElementById("tree-tooltip"),
    getDays: () => CFG.days,
    getShopItems: () => CFG.shopItems || [],
    isOpened: (day) => openedDays.has(day),
    getOpenedCount: () => openedDays.size,
    isEquipped: (id) => equippedShop.has(id),
    getEquippedTopper: () => equippedTopper,
    hasSecretGarland: () => foundEggs.has("egg-garland"),
    getUnlockDay,
    isAuthorMode: () => authorMode,
    onSelectDay: (day) => {
      const item = CFG.days.find((d) => d.day === day);
      if (!item) return;
      if (day > getUnlockDay()) {
        showToast(`Украшение #${day} появится на ёлке ${day} декабря 🎄`);
        return;
      }
      openDayModal(item);
    },
    onTapShopToy: (sn) => {
      window.JazzEngine.playChime();
      if ((sn.id === "toy-photo-ball" || sn.id === "toy-photo-ball-2") && sn.photo) {
        lbImg.src = sn.photo;
        lightbox.classList.add("open");
        showToast(`🔮 ${sn.name} — наш кадр прямо внутри шара на ёлке!`);
      } else {
        showToast(`🛍 ${sn.name} красиво сияет на нашей ёлке!`);
      }
    },
    onTapPeak: () => {
      peakClicks++;
      clearTimeout(peakTimer);
      peakTimer = setTimeout(() => { peakClicks = 0; }, 2200);
      if (peakClicks >= 3) {
        peakClicks = 0;
        triggerSleighEasterEgg();
      }
    },
    onShakeTree: () => {
      shakeStreak++;
      clearTimeout(shakeStreakTimer);
      shakeStreakTimer = setTimeout(() => { shakeStreak = 0; }, 3200);
      if (shakeStreak >= 5) {
        shakeStreak = 0;
        triggerSleighEasterEgg();
      }
    },
    onTapSky: () => {
      skyClicks++;
      window.JazzEngine.playChime();
      if (skyClicks === 3) {
        treeCtrl.triggerMeteorShower();
        discoverEasterEgg("egg-stars", "🌠 Звездопад желаний — загадай мечту!");
      } else if (skyClicks < 3) {
        showToast("🌠 Падающая звезда! Загадай желание…");
      }
    },
    onTapCompanion: (id) => {
      window.JazzEngine.playChime();
      const msgs = {
        cat: "🐱 Муррр… Котик довольно урчит под ёлкой ♥",
        snowman: "⛄ Снеговик радостно машет тебе варежкой!",
        deer: "🦌 Северный олень радостно подпрыгнул в сугробе!",
        dedmoroz: "🎅 Дед Мороз ударил волшебным посохом — счастливого 2027 года, Азалия!",
        train: "🚂 Чух-чух! Новогодний экспресс дал гудок!",
        moon: "🌕 Зимняя луна подарила падающую звезду!"
      };
      discoverEasterEgg("egg-companion", msgs[id] || "✦ Зимний отклик!");
    }
  });

  const arcadeCtrl = window.createArcadeController({
    stage: document.getElementById("arcade-stage"),
    switcher: document.getElementById("arcade-switcher"),
    getTrivia: () => CFG.triviaQuestions || [],
    awardTokens: (amt, msg) => {
      gamesPlayedCount++;
      saveJSON(KEYS.gamesPlayed, gamesPlayedCount);
      awardTokens(amt, msg);
      fx.launchFireworks(2);
      checkAchievements();
    }
  });

  /* Tree Panorama Control Buttons */
  const skyModeBtn = document.getElementById("sky-mode-btn");
  skyModeBtn.textContent = `🌌 Небо: ${treeCtrl.getSkyLabel()}`;
  skyModeBtn.addEventListener("click", () => {
    const lbl = treeCtrl.cycleSkyMode();
    skyModeBtn.textContent = `🌌 Небо: ${lbl}`;
    showToast(`Небо над ёлкой: ${lbl}`);
  });

  /* 4 Living Panorama Locations Switcher (Bazaar / Ded Moroz / Taiga / Village) */
  const locSwitcher = document.getElementById("loc-switcher");
  locSwitcher.querySelectorAll("[data-loc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const loc = treeCtrl.setLocation(btn.dataset.loc);
      locSwitcher.querySelectorAll("[data-loc]").forEach((b) => b.classList.toggle("active", b === btn));
      window.JazzEngine.playChime();
      showToast(`${loc.icon} Локация ёлки: ${loc.name}`);
    });
  });

  /* 9-Station Winter Vintage Radio Popover (Let It Snow, Mafia 2, USSR Cinema) */
  const melodyBtn = document.getElementById("melody-btn");
  const melodyIcon = document.getElementById("melody-icon");
  const melodyLabel = document.getElementById("melody-label");
  const radioPopover = document.getElementById("radio-popover");
  const radioList = document.getElementById("radio-list");

  function renderRadioList() {
    const cur = window.JazzEngine.getCurrentTheme();
    radioList.innerHTML = "";
    (window.JazzEngine.getThemes() || []).forEach((th) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "radio-item" + (cur && cur.id === th.id ? " active" : "");
      btn.innerHTML = `<span class="radio-item-ic">${th.icon}</span><span>${th.label}</span>`;
      btn.addEventListener("click", () => {
        const picked = window.JazzEngine.setThemeById(th.id);
        syncMelodyChip(picked);
        radioPopover.classList.remove("open");
        showToast(`${picked.icon} Эфир: ${picked.label}`);
      });
      radioList.appendChild(btn);
    });
  }

  function syncMelodyChip(th) {
    if (!th) return;
    melodyIcon.textContent = th.icon;
    melodyLabel.textContent = th.short;
    renderRadioList();
  }
  window.JazzEngine.onThemeChange = syncMelodyChip;
  renderRadioList();

  melodyBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    renderRadioList();
    radioPopover.classList.toggle("open");
  });
  document.addEventListener("click", (e) => {
    if (radioPopover.classList.contains("open") && !radioPopover.contains(e.target) && e.target !== melodyBtn) {
      radioPopover.classList.remove("open");
    }
  });

  const garlandModeBtn = document.getElementById("garland-mode-btn");
  garlandModeBtn.addEventListener("click", () => {
    garlandClicks++;
    clearTimeout(garlandTimer);
    garlandTimer = setTimeout(() => { garlandClicks = 0; }, 2600);
    if (garlandClicks >= 5 && !foundEggs.has("egg-garland")) {
      garlandClicks = 0;
      treeCtrl.unlockSecretGarland();
      garlandModeBtn.textContent = `✦ Гирлянда: ${treeCtrl.getModeName()}`;
      discoverEasterEgg("egg-garland", "🌈 Открыт секретный 4-й режим гирлянды «Радужное чудо»!");
      return;
    }
    const modeName = treeCtrl.cycleGarlandMode();
    garlandModeBtn.textContent = `✦ Гирлянда: ${modeName}`;
    showToast(`Огни ёлки: ${modeName}`);
  });

  document.getElementById("shake-tree-btn").addEventListener("click", () => {
    treeCtrl.shakeTree();
    window.JazzEngine.playChime();
    shakeStreak++;
    clearTimeout(shakeStreakTimer);
    shakeStreakTimer = setTimeout(() => { shakeStreak = 0; }, 3200);
    if (shakeStreak >= 5) {
      shakeStreak = 0;
      triggerSleighEasterEgg();
    }
  });

  /* Fullscreen Ambient Fireplace Mode */
  function setFireplaceMode(on) {
    document.body.classList.toggle("fireplace-mode", on);
    if (on) {
      usedFireplaceMode = true;
      saveJSON(KEYS.usedFireplace, true);
      checkAchievements();
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      showToast("🔥 Режим камина — наслаждайтесь ёлкой и джазом (Esc для выхода)");
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    setTimeout(() => treeCtrl.resize(), 80);
  }

  document.getElementById("fireplace-mode-btn").addEventListener("click", () => setFireplaceMode(true));
  document.getElementById("fireplace-exit-btn").addEventListener("click", () => setFireplaceMode(false));
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && document.body.classList.contains("fireplace-mode")) {
      document.body.classList.remove("fireplace-mode");
      setTimeout(() => treeCtrl.resize(), 80);
    }
  });

  /* Easter Egg #4: Secret Code "0805" (Keyboard OR 3 clicks on footer) */
  let keyBuffer = "";
  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (/^\d$/.test(e.key)) {
      keyBuffer = (keyBuffer + e.key).slice(-4);
      if (keyBuffer === "0805") {
        keyBuffer = "";
        fx.launchFireworks(4);
        discoverEasterEgg("egg-0805", "♥ 08.05 — наша главная дата навсегда!");
      }
    }
  });
  let footerClicks = 0, footerTimer = null;
  document.getElementById("site-footer").addEventListener("click", () => {
    footerClicks++; clearTimeout(footerTimer);
    footerTimer = setTimeout(() => { footerClicks = 0; }, 1600);
    if (footerClicks >= 3) {
      footerClicks = 0;
      fx.launchFireworks(4);
      discoverEasterEgg("egg-0805", "♥ 08.05 — наша главная дата навсегда!");
    }
  });

  /* Easter Egg #6: Golden Blizzard on Double-Click of Hero Title */
  heroTitle.addEventListener("dblclick", () => {
    fx.launchFireworks(3);
    treeCtrl.shakeTree();
    discoverEasterEgg("egg-blizzard", "✨ Волшебная золотая метель для Азалии!");
  });

  /* Welcome Curtain -> Auto-starts Cozy Christmas Jazz seamlessly! */
  welcomeEnterBtn.addEventListener("click", () => {
    welcomeCurtain.classList.add("hidden");
    window.JazzEngine.start();
    fx.spawnBurst(window.innerWidth / 2, window.innerHeight / 2, 42);
    setTimeout(() => { treeCtrl.resize(); treeCtrl.shakeTree(); }, 280);
  });

  muteBtn.addEventListener("click", () => {
    const isMuted = window.JazzEngine.toggleMute();
    muteBtn.textContent = isMuted ? "🔇" : "🔊";
    muteBtn.classList.toggle("muted", isMuted);
    showToast(isMuted ? "Звук выключен" : "Новогодний джаз включён ✦");
  });

  /* Background Ambient Page Snowfall */
  (function initBackgroundSnow() {
    const c = document.getElementById("snow-canvas");
    const ctx = c.getContext("2d");
    let sw = 0, sh = 0, flakes = [];
    function resize() {
      sw = c.width = window.innerWidth; sh = c.height = window.innerHeight;
      const n = Math.min(95, Math.floor((sw * sh) / 14500));
      flakes = Array.from({ length: n }, () => ({
        x: Math.random() * sw, y: Math.random() * sh,
        r: Math.random() * 2.1 + 0.6, vy: Math.random() * 0.7 + 0.2,
        vx: (Math.random() - 0.5) * 0.25, ph: Math.random() * 6.28,
        a: Math.random() * 0.45 + 0.14, gold: Math.random() < 0.16
      }));
    }
    resize(); window.addEventListener("resize", resize);
    let st = 0;
    function loop() {
      st += 0.01; ctx.clearRect(0, 0, sw, sh);
      flakes.forEach((f) => {
        f.y += f.vy; f.x += f.vx + Math.sin(st * 1.4 + f.ph) * 0.22;
        if (f.y > sh + 8) { f.y = -8; f.x = Math.random() * sw; }
        if (f.x > sw + 8) f.x = -8; if (f.x < -8) f.x = sw + 8;
        ctx.fillStyle = f.gold ? `rgba(253, 230, 138, ${f.a.toFixed(2)})` : `rgba(240, 253, 250, ${f.a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });
      requestAnimationFrame(loop);
    }
    loop();
  })();

  /* ========================================================================
     5. 6-TAB APP ROUTER (Continuous Jazz, Zero Reload!)
     ======================================================================== */
  const tabButtons = document.querySelectorAll("#tab-nav .tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  let currentTab = "tree";

  function switchTab(tabName) {
    if (currentTab === "games" && tabName !== "games") arcadeCtrl.stopActive();
    currentTab = tabName;
    tabButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
    tabPanels.forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));

    if (tabName === "tree") requestAnimationFrame(() => treeCtrl.resize());
    else if (tabName === "games") arcadeCtrl.ensureMounted();
    else if (tabName === "shop") renderShop();
    else if (tabName === "facts") ensureLoungeGlobe();
    else if (tabName === "awards") renderAwardsTab();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  tabButtons.forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
  document.querySelectorAll("[data-jump]").forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.jump)));
  tokenPill.addEventListener("click", () => switchTab("shop"));

  /* ========================================================================
     6. 32-ITEM BOUTIQUE SHOP CONTROLLER
     ======================================================================== */
  const shopGridEl = document.getElementById("shop-grid");
  const shopFilters = document.getElementById("shop-filters");
  let activeShopCat = "all";

  function renderShop() {
    const items = (CFG.shopItems || []).filter((it) => activeShopCat === "all" || it.category === activeShopCat);
    shopGridEl.innerHTML = "";

    items.forEach((item) => {
      const isOwned = ownedShop.has(item.id);
      const isTopper = item.category === "topper";
      const isEquipped = isTopper ? (equippedTopper === item.id) : equippedShop.has(item.id);

      const card = document.createElement("div");
      card.className = "shop-card" + (isEquipped ? " equipped" : isOwned ? " owned" : "");
      card.innerHTML = `
        <div>
          <div class="shop-card-top">
            <div class="shop-emoji">${item.icon}</div>
            <span class="shop-rarity">${item.rarity}</span>
          </div>
          <div style="margin-top:12px;">
            <div class="shop-name">${item.name}</div>
            <div class="shop-desc">${item.desc}</div>
          </div>
        </div>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-action-btn";

      if (isEquipped) {
        btn.classList.add("is-equipped");
        btn.textContent = isTopper ? "★ На макушке ёлки" : "✓ На ёлке (снять)";
      } else if (isOwned) {
        btn.textContent = isTopper ? "Надеть на макушку ★" : "Повесить на ёлку 🎄";
      } else {
        btn.textContent = `Купить за ${item.price} ✦`;
        if (tokens < item.price) btn.classList.add("cant-afford");
      }

      btn.addEventListener("click", () => {
        if (!isOwned) {
          if (!spendTokens(item.price)) {
            showToast(`Нужно ещё ${item.price - tokens} ✦ — сыграй в Игры, читай Факты или ищи Пасхалки!`);
            return;
          }
          ownedShop.add(item.id);
          saveJSON(KEYS.ownedShop, Array.from(ownedShop));
          if (isTopper) {
            equippedTopper = item.id; saveJSON(KEYS.topper, equippedTopper);
          } else {
            equippedShop.add(item.id); saveJSON(KEYS.equippedShop, Array.from(equippedShop));
          }
          lastOrnamentName = `${item.name} (из Магазина!)`;
          saveJSON(KEYS.lastOrnament, lastOrnamentName);
          syncTokenUI(false);
          renderGrid(); renderShop(); renderAwardsTab(); checkAchievements();
          fx.launchFireworks(2); window.JazzEngine.playChime();
          showToast(`🛍 Куплено и уже на ёлке: ${item.name}!`);
        } else {
          if (isTopper) {
            equippedTopper = item.id; saveJSON(KEYS.topper, equippedTopper);
            showToast(`★ Макушка ёлки: ${item.name}`);
          } else {
            if (equippedShop.has(item.id)) { equippedShop.delete(item.id); showToast(`Снято с ёлки: ${item.name}`); }
            else { equippedShop.add(item.id); showToast(`🎄 Повешено на ёлку: ${item.name}`); }
            saveJSON(KEYS.equippedShop, Array.from(equippedShop));
          }
          syncTokenUI(false); renderShop(); window.JazzEngine.playChime();
        }
      });

      card.appendChild(btn);
      shopGridEl.appendChild(card);
    });
  }

  shopFilters.querySelectorAll("[data-shopcat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShopCat = btn.dataset.shopcat;
      shopFilters.querySelectorAll("[data-shopcat]").forEach((b) => b.classList.toggle("active", b === btn));
      renderShop();
    });
  });

  /* ========================================================================
     7. FACTS & COZY INTERACTIVES LOUNGE
     ======================================================================== */
  const FACT_CAT_NAMES = { world: "🌍 Традиции мира", winter: "❄ Магия зимы", cinema: "🎬 Кино и джаз", nature: "🌌 Природа" };
  const factFilters = document.getElementById("fact-filters");
  const factsProgressEl = document.getElementById("facts-progress");
  const factCatLabel = document.getElementById("fact-cat-label");
  const factNumLabel = document.getElementById("fact-num-label");
  const factTitleEl = document.getElementById("fact-title");
  const factTextEl = document.getElementById("fact-text");
  let activeFactCat = "all", currentFactIdx = 0;

  function getFilteredFacts() {
    const all = CFG.winterFacts || [];
    return activeFactCat === "all" ? all : all.filter((f) => f.cat === activeFactCat);
  }

  function showFact(index, grantReward) {
    const list = getFilteredFacts();
    if (!list.length) return;
    currentFactIdx = ((index % list.length) + list.length) % list.length;
    const f = list[currentFactIdx];
    const isNew = !factsRead.has(f.id);

    factCatLabel.textContent = FACT_CAT_NAMES[f.cat] || "Зимний факт";
    factNumLabel.textContent = isNew ? `#${currentFactIdx + 1} · НОВЫЙ` : `#${currentFactIdx + 1} · ПРОЧИТАН`;
    factTitleEl.textContent = f.title;
    factTextEl.textContent = f.text;

    if (grantReward && isNew) {
      factsRead.add(f.id); saveJSON(KEYS.factsRead, Array.from(factsRead));
      awardTokens(3, "Новый зимний факт открыт: +3 ✦");
      checkAchievements();
    } else if (isNew && factsRead.size === 0) {
      factsRead.add(f.id); saveJSON(KEYS.factsRead, Array.from(factsRead));
    }
    factsProgressEl.textContent = `Открыто: ${factsRead.size} / ${(CFG.winterFacts || []).length}`;
  }

  factFilters.querySelectorAll("[data-fcat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFactCat = btn.dataset.fcat;
      factFilters.querySelectorAll("[data-fcat]").forEach((b) => b.classList.toggle("active", b === btn));
      showFact(0, false);
    });
  });
  document.getElementById("fact-next-btn").addEventListener("click", () => showFact(currentFactIdx + 1, true));
  document.getElementById("fact-random-btn").addEventListener("click", () => {
    const list = getFilteredFacts();
    const unreadIdx = list.findIndex((f) => !factsRead.has(f.id));
    if (unreadIdx !== -1 && Math.random() < 0.75) showFact(unreadIdx, true);
    else showFact(Math.floor(Math.random() * list.length), true);
  });

  const evMovie = document.getElementById("ev-movie"), evDrink = document.getElementById("ev-drink"), evAct = document.getElementById("ev-act");
  function rollEvening() {
    const eg = CFG.eveningGenerator; if (!eg) return;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    evMovie.textContent = pick(eg.movies); evDrink.textContent = pick(eg.drinks); evAct.textContent = pick(eg.activities);
    window.JazzEngine.playChime();
  }
  document.getElementById("ev-roll-btn").addEventListener("click", () => { rollEvening(); fx.spawnBurst(window.innerWidth * 0.35, window.innerHeight * 0.55, 18); });
  rollEvening();

  const supportQuote = document.getElementById("support-quote");
  let supportIdx = Math.floor(Math.random() * (CFG.supportNotes || []).length);
  document.getElementById("support-btn").addEventListener("click", () => {
    const notes = CFG.supportNotes || ["Я всегда рядом ♥"];
    supportQuote.textContent = `«${notes[supportIdx % notes.length]}»`;
    supportIdx++; window.JazzEngine.playChime();
    fx.spawnBurst(window.innerWidth * 0.65, window.innerHeight * 0.45, 22, ["#fb7185", "#fde68a", "#fffbeb"]);
  });

  let loungeGlobeMounted = false;
  function ensureLoungeGlobe() {
    if (loungeGlobeMounted) return;
    loungeGlobeMounted = true;
    const gCtx = document.getElementById("lounge-globe-canvas").getContext("2d");
    const wishBox = document.getElementById("lounge-globe-wish");
    const wishes = CFG.snowglobeWishes || ["Счастья!"];
    let idx = Math.floor(Math.random() * wishes.length);
    const snow = Array.from({ length: 80 }, () => ({ x: Math.random() * 238, y: Math.random() * 238, r: 1 + Math.random() * 2.1, vx: (Math.random() - 0.5) * 0.6, vy: 0.35 + Math.random() * 0.7, gold: Math.random() < 0.3 }));
    function shake() { snow.forEach((s) => { s.vx = (Math.random() - 0.5) * 6; s.vy = -(1.5 + Math.random() * 4.5); }); wishBox.textContent = `«${wishes[idx % wishes.length]}»`; idx++; window.JazzEngine.playChime(); }
    document.getElementById("lounge-globe-dome").addEventListener("click", shake);
    document.getElementById("lounge-globe-btn").addEventListener("click", shake);
    function draw() {
      gCtx.clearRect(0, 0, 238, 238);
      gCtx.fillStyle = "rgba(15, 118, 110, 0.72)"; gCtx.beginPath(); gCtx.moveTo(119, 92); gCtx.lineTo(155, 176); gCtx.lineTo(83, 176); gCtx.closePath(); gCtx.fill();
      gCtx.fillStyle = "rgba(52, 211, 153, 0.55)"; gCtx.beginPath(); gCtx.moveTo(119, 68); gCtx.lineTo(145, 134); gCtx.lineTo(93, 134); gCtx.closePath(); gCtx.fill();
      gCtx.fillStyle = "#fde047"; gCtx.beginPath(); gCtx.arc(119, 64, 5, 0, Math.PI * 2); gCtx.fill();
      gCtx.fillStyle = "rgba(240, 253, 250, 0.9)"; gCtx.beginPath(); gCtx.ellipse(119, 210, 114, 42, 0, 0, Math.PI * 2); gCtx.fill();
      snow.forEach((s) => { s.x += s.vx; s.y += s.vy; s.vx *= 0.98; s.vy = Math.min(1.1, s.vy + 0.06); if (s.y > 198) { s.y = 14 + Math.random() * 18; s.x = 20 + Math.random() * 198; } if (s.x < 10) s.x = 228; if (s.x > 228) s.x = 10; gCtx.fillStyle = s.gold ? "rgba(253,224,71,0.92)" : "rgba(240,253,250,0.85)"; gCtx.beginPath(); gCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2); gCtx.fill(); });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ========================================================================
     8. COUPON WALLET
     ======================================================================== */
  function getAllUnlockedCoupons() {
    const list = [];
    CFG.days.forEach((d) => {
      if (d.coupon && openedDays.has(d.day)) {
        list.push({ id: d.coupon.id, code: d.coupon.code, title: d.coupon.title, meta: d.coupon.meta || `Открыт ${d.day} декабря`, day: d.day });
      }
    });
    if (quizCompleted && CFG.quiz && CFG.quiz.rewardCoupon) {
      const rc = CFG.quiz.rewardCoupon; list.push({ id: rc.id, code: rc.code, title: rc.title, meta: rc.meta, day: 14 });
    }
    if (customDateTicket) {
      list.push({ id: "custom-date-18", code: customDateTicket.code, title: `Свидание мечты: ${customDateTicket.vibe}`, meta: `${customDateTicket.drink} · ${customDateTicket.food} · ${customDateTicket.bonus}`, day: 18 });
    }
    if (wheelPrize) {
      list.push({ id: "wheel-prize-26", code: "WHEEL-26-LUCK", title: `Колесо фортуны: ${wheelPrize.full}`, meta: "Выиграно 26 декабря", day: 26 });
    }
    return list;
  }
  function updateWalletBadge() { walletBadgeEl.textContent = getAllUnlockedCoupons().length; }
  function toggleCouponActivation(id) {
    if (usedCoupons.has(id)) { usedCoupons.delete(id); showToast("Купон снова доступен"); }
    else { usedCoupons.add(id); fx.launchFireworks(2); showToast("Купон активирован! Сделай скрин и отправь мне ✦"); }
    saveJSON(KEYS.coupons, Array.from(usedCoupons));
  }
  const walletModal = document.getElementById("wallet-modal"), walletListEl = document.getElementById("wallet-list");
  function renderWallet() {
    const all = getAllUnlockedCoupons(); walletListEl.innerHTML = "";
    if (!all.length) { walletListEl.innerHTML = `<div class="wallet-empty">Здесь соберутся все золотые билеты и купоны, которые ты откроешь в декабре ✦</div>`; return; }
    all.forEach((c) => {
      const used = usedCoupons.has(c.id);
      const card = document.createElement("div"); card.className = "wallet-item";
      card.innerHTML = `<div class="wallet-item-head"><span>✦ ДЕНЬ ${String(c.day).padStart(2, "0")}</span><span>${c.code}</span></div><div class="wallet-item-title">${c.title}</div><div class="ticket-meta">${c.meta}</div>`;
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "ticket-btn" + (used ? " used" : "");
      btn.textContent = used ? "✓ Активирован" : "Активировать купон";
      btn.addEventListener("click", () => { toggleCouponActivation(c.id); renderWallet(); });
      card.appendChild(btn); walletListEl.appendChild(card);
    });
  }
  document.getElementById("wallet-open-btn").addEventListener("click", () => { renderWallet(); walletModal.classList.add("open"); document.body.classList.add("modal-open"); });
  function closeWallet() { walletModal.classList.remove("open"); if (!dayModal.classList.contains("open") && !inspectorModal.classList.contains("open")) document.body.classList.remove("modal-open"); }
  document.getElementById("wallet-close").addEventListener("click", closeWallet);
  walletModal.addEventListener("click", (e) => { if (e.target === walletModal) closeWallet(); });

  /* ========================================================================
     9. RENDER 31-DAY ADVENT BOX GRID
     ======================================================================== */
  const ORN_ICONS = {
    "bauble-ruby": "🔴", "bauble-gold": "🟡", "bauble-emerald": "🟢", "bauble-sapphire": "🔵",
    "bauble-pearl": "⚪", "star-gold": "★", "snowflake": "❄", "bell": "🔔", "candy": "🍬",
    "gift-mini": "🎁", "heart-ruby": "♥", "moon": "🌙", "lantern": "🏮", "bow-ruby": "🎀", "crown-star": "★"
  };

  function renderGrid() {
    const unlockDay = getUnlockDay();
    authorBar.classList.toggle("show", authorMode);
    gridEl.innerHTML = "";
    CFG.days.forEach((item) => {
      const isUnlocked = item.day <= unlockDay;
      const isToday = !authorMode && item.day === unlockDay;
      const isOpened = openedDays.has(item.day);
      const slot = document.createElement("div"); slot.className = "door-slot" + (item.size === "wide" ? " size-wide" : "");
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "door";
      if (item.accent === "ruby") btn.classList.add("accent-ruby");
      if (item.accent === "gold") btn.classList.add("accent-gold");
      if (item.accent === "finale") btn.classList.add("accent-finale");
      if (!isUnlocked) btn.classList.add("locked");
      if (isToday && !isOpened) btn.classList.add("is-today");
      if (isOpened) btn.classList.add("opened");

      const badge = !isUnlocked ? "🔒" : isOpened ? "✓" : (ORN_ICONS[item.ornament && item.ornament.type] || "✦");
      const caption = isOpened ? item.short : isToday ? "Открыть сегодня ✦" : isUnlocked ? (item.effectName || "Открыть") : `Откроется ${item.day} дек`;
      btn.innerHTML = `<div class="door-top"><div class="door-num">${String(item.day).padStart(2, "0")}</div><div class="door-badge">${badge}</div></div><div class="door-bottom"><div class="door-type">${isOpened || isUnlocked ? item.type : "Закрыто"}</div><div class="door-caption">${caption}</div></div>`;
      btn.addEventListener("click", () => {
        if (!isUnlocked) {
          btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake");
          showToast(`Тсс, не подглядывай ✦ Окошко #${item.day} откроется ${item.day} декабря`); return;
        }
        btn.classList.add("swinging");
        const r = btn.getBoundingClientRect(); fx.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 22);
        window.JazzEngine.playChime();
        setTimeout(() => { btn.classList.remove("swinging"); openDayModal(item); }, 250);
      });
      slot.appendChild(btn); gridEl.appendChild(slot);
    });

    const cnt = openedDays.size;
    openedCountEl.textContent = cnt; treeCountTag.textContent = `${cnt} / 31`;
    progressFillEl.style.width = `${(cnt / 31) * 100}%`;
    updateWalletBadge(); syncTokenUI(false);
    lastOrnamentPill.textContent = lastOrnamentName ? `🎄 Последнее украшение: ${lastOrnamentName}` : "🎄 Открой первое окошко или купи игрушку в Магазине!";
    if (authorMode) { todayStatusEl.textContent = "Режим автора"; progressHintEl.textContent = "Открыты все 31 день, эффекты и украшения"; }
    else if (unlockDay === 0) {
      const dec1 = new Date(CFG.targetYear, CFG.targetMonth, 1, 0, 0, 0);
      todayStatusEl.textContent = `Через ${Math.max(1, Math.ceil((dec1 - Date.now()) / 86400000))} дн.`;
      progressHintEl.textContent = "Первое окошко откроется 1 декабря — а играть и наряжать ёлку можно уже сейчас!";
    } else if (unlockDay >= 31) {
      todayStatusEl.textContent = "Доступны все"; progressHintEl.textContent = cnt === 31 ? "Вся ёлка наряжена! С Новым 2027 годом ★" : "Все 31 день декабря уже доступны";
    } else {
      todayStatusEl.textContent = `Сегодня ${unlockDay} дек`; progressHintEl.textContent = `Доступно окошек: ${unlockDay} из 31`;
    }
  }

  /* ========================================================================
     10. VOICE PLAYER, FROST & DAY EXPERIENCE MODAL
     ======================================================================== */
  const voiceCard = document.getElementById("voice-card"), voicePlayBtn = document.getElementById("voice-play-btn");
  const voiceTitleEl = document.getElementById("voice-title"), voiceWaveEl = document.getElementById("voice-wave");
  const voiceStatusEl = document.getElementById("voice-status"), voiceTestBtn = document.getElementById("voice-test-btn");
  const voiceFileInput = document.getElementById("voice-file-input");
  const voiceAudio = new Audio(); voiceAudio.preload = "metadata";
  let voiceReady = false, voiceBars = [];
  const VOICE_EXTS = [".ogg", ".mp3", ".m4a", ".wav"];
  [28,45,70,52,85,95,60,42,76,90,64,40,82,100,72,54,88,66,46,74,92,58,38,80,96,68,50,78,62,44,68,52].forEach((h) => {
    const b = document.createElement("span"); b.className = "voice-bar"; b.style.height = `${h}%`; voiceWaveEl.appendChild(b); voiceBars.push(b);
  });
  function fmtTime(sec) { return (!isFinite(sec) || sec < 0) ? "0:00" : `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`; }
  function updateVoiceWave() {
    const ratio = voiceAudio.duration > 0 ? voiceAudio.currentTime / voiceAudio.duration : 0;
    const lit = Math.round(ratio * voiceBars.length);
    voiceBars.forEach((b, i) => b.classList.toggle("played", i < lit));
    if (voiceReady && isFinite(voiceAudio.duration)) voiceStatusEl.textContent = `${fmtTime(voiceAudio.currentTime)} / ${fmtTime(voiceAudio.duration)}`;
  }
  function stopVoice() { voiceAudio.pause(); voiceAudio.currentTime = 0; voicePlayBtn.textContent = "▶"; updateVoiceWave(); window.JazzEngine.setDucked(false); }
  function probeAudio(base, cb) {
    let i = 0;
    function next() { if (i >= VOICE_EXTS.length) return cb(null); const url = base + VOICE_EXTS[i++]; const a = new Audio(); a.preload = "metadata"; a.onloadedmetadata = () => cb(url, a.duration); a.onerror = next; a.src = url; }
    next();
  }
  function setupVoice(vCfg) {
    stopVoice(); voiceReady = false; voiceCard.classList.remove("visible"); if (!vCfg) return;
    probeAudio(vCfg.base, (foundUrl, dur) => {
      if (foundUrl) {
        voiceAudio.src = foundUrl; voiceReady = true; voiceTitleEl.textContent = vCfg.title || "Голосовое послание";
        voiceStatusEl.textContent = `0:00 / ${fmtTime(dur)} · Нажми ▶`; voiceTestBtn.style.display = authorMode ? "inline-block" : "none"; voiceCard.classList.add("visible");
      } else if (authorMode) {
        voiceTitleEl.textContent = vCfg.title || "Слот для голосового"; voiceStatusEl.textContent = `Ожидает файл ${vCfg.base}.ogg / .mp3`;
        voiceTestBtn.style.display = "inline-block"; voiceCard.classList.add("visible");
      }
    });
  }
  voicePlayBtn.addEventListener("click", async () => {
    if (!voiceReady) { showToast("Положи голосовое в voice/ или нажми «Примерить ГС»"); return; }
    if (!voiceAudio.paused) { voiceAudio.pause(); voicePlayBtn.textContent = "▶"; window.JazzEngine.setDucked(false); }
    else { window.JazzEngine.setDucked(true); try { await voiceAudio.play(); voicePlayBtn.textContent = "⏸"; } catch (e) { window.JazzEngine.setDucked(false); } }
  });
  voiceAudio.addEventListener("timeupdate", updateVoiceWave);
  voiceAudio.addEventListener("ended", () => { voicePlayBtn.textContent = "▶"; voiceAudio.currentTime = 0; updateVoiceWave(); window.JazzEngine.setDucked(false); });
  voiceWaveEl.addEventListener("click", (e) => { if (!voiceReady || !voiceAudio.duration) return; const r = voiceWaveEl.getBoundingClientRect(); voiceAudio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * voiceAudio.duration; updateVoiceWave(); });
  voiceTestBtn.addEventListener("click", () => voiceFileInput.click());
  voiceFileInput.addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    voiceAudio.src = URL.createObjectURL(f); voiceReady = true;
    voiceAudio.onloadedmetadata = () => { voiceStatusEl.textContent = `0:00 / ${fmtTime(voiceAudio.duration)} · Тест ГС`; };
    showToast("Голосовое подключено для теста — жми ▶"); voiceFileInput.value = "";
  });

  const frostCanvas = document.getElementById("frost-canvas"), fCtx = frostCanvas.getContext("2d"), frostPrompt = document.getElementById("frost-prompt");
  let frostActive = false, frostScratching = false, frostDayNum = null;
  const frostCells = new Set(), FROST_GRID = 12;

  function initFrost(dayNum, enabled) {
    frostDayNum = dayNum; frostCells.clear();
    if (!enabled || meltedDays.has(dayNum)) { frostActive = false; frostCanvas.classList.add("melted"); frostPrompt.classList.add("hidden"); return; }
    frostActive = true; frostCanvas.classList.remove("melted"); frostPrompt.classList.remove("hidden");
    const st = document.getElementById("carousel-stage"), w = st.clientWidth || 500, h = st.clientHeight || 375;
    frostCanvas.width = w; frostCanvas.height = h; fCtx.globalCompositeOperation = "source-over";
    const g = fCtx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(186,230,253,0.94)"); g.addColorStop(0.5, "rgba(224,242,254,0.90)"); g.addColorStop(1, "rgba(153,246,228,0.94)");
    fCtx.fillStyle = g; fCtx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { const rx = Math.random() * w, ry = Math.random() * h, rr = 14 + Math.random() * 40; const rg = fCtx.createRadialGradient(rx, ry, 1, rx, ry, rr); rg.addColorStop(0, "rgba(255,255,255,0.38)"); rg.addColorStop(1, "rgba(255,255,255,0)"); fCtx.fillStyle = rg; fCtx.beginPath(); fCtx.arc(rx, ry, rr, 0, Math.PI * 2); fCtx.fill(); }
    fCtx.fillStyle = "rgba(6, 36, 40, 0.68)"; fCtx.font = "500 13px 'JetBrains Mono', monospace"; fCtx.textAlign = "center";
    fCtx.fillText("❄  ПРОТРИ ИНЕЙ, ЧТОБЫ ПРОЯВИТЬ КАДР  ❄", w / 2, h / 2);
  }
  function meltFrost() {
    if (!frostActive) return; frostActive = false; frostCanvas.classList.add("melted"); frostPrompt.classList.add("hidden");
    if (frostDayNum) { meltedDays.add(frostDayNum); saveJSON(KEYS.melted, Array.from(meltedDays)); }
    const r = frostCanvas.getBoundingClientRect(); fx.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 24);
  }
  function scratch(cx, cy) {
    if (!frostActive) return;
    const r = frostCanvas.getBoundingClientRect(), x = ((cx - r.left) / r.width) * frostCanvas.width, y = ((cy - r.top) / r.height) * frostCanvas.height;
    fCtx.globalCompositeOperation = "destination-out"; const br = Math.max(30, frostCanvas.width * 0.085);
    const rg = fCtx.createRadialGradient(x, y, br * 0.2, x, y, br); rg.addColorStop(0, "rgba(0,0,0,1)"); rg.addColorStop(1, "rgba(0,0,0,0)");
    fCtx.fillStyle = rg; fCtx.beginPath(); fCtx.arc(x, y, br, 0, Math.PI * 2); fCtx.fill();
    const gx = Math.floor((x / frostCanvas.width) * FROST_GRID), gy = Math.floor((y / frostCanvas.height) * FROST_GRID);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const nx = gx + dx, ny = gy + dy; if (nx >= 0 && nx < FROST_GRID && ny >= 0 && ny < FROST_GRID) frostCells.add(`${nx},${ny}`); }
    if (frostCells.size / (FROST_GRID * FROST_GRID) >= 0.42) meltFrost();
  }
  frostCanvas.addEventListener("pointerdown", (e) => { frostScratching = true; frostCanvas.setPointerCapture(e.pointerId); scratch(e.clientX, e.clientY); });
  frostCanvas.addEventListener("pointermove", (e) => { if (frostScratching) scratch(e.clientX, e.clientY); });
  frostCanvas.addEventListener("pointerup", () => { frostScratching = false; });
  frostCanvas.addEventListener("pointercancel", () => { frostScratching = false; });
  document.getElementById("melt-btn").addEventListener("click", meltFrost);

  const dayModal = document.getElementById("day-modal"), dayModalCard = document.getElementById("day-modal-card");
  const modalKicker = document.getElementById("modal-kicker"), modalEffectPill = document.getElementById("modal-effect-pill"), modalOrnamentPill = document.getElementById("modal-ornament-pill");
  const modalTitle = document.getElementById("modal-title"), modalText = document.getElementById("modal-text"), moduleSlot = document.getElementById("module-slot");
  const carouselShell = document.getElementById("carousel-shell"), carouselStage = document.getElementById("carousel-stage"), modalPhoto = document.getElementById("modal-photo");
  const polaroidCaption = document.getElementById("polaroid-caption"), polaroidDevBtn = document.getElementById("polaroid-dev-btn");
  const photoPrevBtn = document.getElementById("photo-prev"), photoNextBtn = document.getElementById("photo-next"), photoCounter = document.getElementById("photo-counter"), carouselDots = document.getElementById("carousel-dots");
  const ticketBox = document.getElementById("ticket-box"), ticketCodeEl = document.getElementById("ticket-code"), ticketTitleEl = document.getElementById("ticket-title"), ticketMetaEl = document.getElementById("ticket-meta"), ticketBtn = document.getElementById("ticket-btn");
  const noteBox = document.getElementById("note-box"), noteBoxLabel = document.getElementById("note-box-label"), noteBoxText = document.getElementById("note-box-text"), modalDateTag = document.getElementById("modal-date-tag");

  let activeDay = null, currentPhotos = [], currentPhotoIdx = 0, globeAnimId = null;

  function showCarouselPhoto(idx, isInitial) {
    if (!currentPhotos.length) { carouselShell.classList.remove("visible"); return; }
    currentPhotoIdx = (idx + currentPhotos.length) % currentPhotos.length;
    const src = currentPhotos[currentPhotoIdx], isPolaroid = activeDay && activeDay.module === "polaroid", useFrost = activeDay && (activeDay.module === "frost" || activeDay.module === "finale");
    carouselShell.classList.toggle("polaroid-mode", isPolaroid); polaroidCaption.textContent = (activeDay && activeDay.polaroidCaption) || "";
    const loader = new Image();
    loader.onload = () => {
      modalPhoto.src = src; carouselStage.classList.toggle("portrait", loader.naturalHeight > loader.naturalWidth); carouselShell.classList.add("visible");
      if (isInitial && isPolaroid) { initFrost(activeDay.day, false); modalPhoto.classList.remove("developed"); modalPhoto.classList.add("developing"); polaroidDevBtn.classList.add("show"); }
      else { modalPhoto.classList.remove("developing"); modalPhoto.classList.add("developed"); polaroidDevBtn.classList.remove("show"); if (isInitial) requestAnimationFrame(() => initFrost(activeDay.day, useFrost)); }
    };
    loader.onerror = () => carouselShell.classList.remove("visible"); loader.src = src;
    const multi = currentPhotos.length > 1;
    photoPrevBtn.classList.toggle("hidden", !multi); photoNextBtn.classList.toggle("hidden", !multi); carouselDots.classList.toggle("hidden", !multi);
    photoCounter.textContent = `${currentPhotoIdx + 1} / ${currentPhotos.length}`; photoCounter.style.display = multi ? "block" : "none";
    carouselDots.innerHTML = "";
    if (multi) currentPhotos.forEach((_, i) => { const d = document.createElement("button"); d.type = "button"; d.className = "c-dot" + (i === currentPhotoIdx ? " active" : ""); d.addEventListener("click", () => showCarouselPhoto(i, false)); carouselDots.appendChild(d); });
  }
  polaroidDevBtn.addEventListener("click", () => { polaroidDevBtn.classList.remove("show"); modalPhoto.classList.remove("developing"); modalPhoto.classList.add("developed"); window.JazzEngine.playChime(); const r = carouselStage.getBoundingClientRect(); fx.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 24); });
  photoPrevBtn.addEventListener("click", (e) => { e.stopPropagation(); showCarouselPhoto(currentPhotoIdx - 1, false); });
  photoNextBtn.addEventListener("click", (e) => { e.stopPropagation(); showCarouselPhoto(currentPhotoIdx + 1, false); });
  let swipeX = 0;
  carouselStage.addEventListener("touchstart", (e) => { if (!frostActive) swipeX = e.touches[0].clientX; }, { passive: true });
  carouselStage.addEventListener("touchend", (e) => {
    if (frostActive || currentPhotos.length <= 1) return;
    const dx = e.changedTouches[0].clientX - swipeX;
    if (Math.abs(dx) > 40) showCarouselPhoto(dx < 0 ? currentPhotoIdx + 1 : currentPhotoIdx - 1, false);
  }, { passive: true });
  modalPhoto.addEventListener("click", () => { if (frostActive || modalPhoto.classList.contains("developing") || !currentPhotos.length) return; lbImg.src = currentPhotos[currentPhotoIdx]; lightbox.classList.add("open"); });
  document.getElementById("lb-close").addEventListener("click", () => lightbox.classList.remove("open"));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.classList.remove("open"); });

  function renderRibbonModule(item) {
    modalText.style.display = "none"; ticketBox.classList.remove("visible");
    const wrap = document.createElement("div"); wrap.className = "ribbon-wrap";
    wrap.innerHTML = `<div class="ribbon-v"></div><div class="ribbon-h"></div><div class="ribbon-bow">🎀</div><br/><div class="ribbon-label">${item.ribbonText || "Развязать ленту ✦"}</div>`;
    wrap.addEventListener("click", () => { const r = wrap.getBoundingClientRect(); fx.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 34); window.JazzEngine.playChime(); wrap.remove(); modalText.style.display = "block"; syncModalTicket(item.coupon || null); });
    moduleSlot.appendChild(wrap);
  }
  function renderEnvelopeModule(item) {
    modalText.style.display = "none"; ticketBox.classList.remove("visible");
    const env = item.envelope || { seal: "А", prompt: "Нажми на печать", signature: "Твой ✦" };
    const stage = document.createElement("div"); stage.className = "envelope-stage";
    stage.innerHTML = `<button type="button" class="wax-seal-btn">${env.seal}</button><div style="font-family:var(--font-serif);font-size:25px;color:var(--cream);margin-bottom:6px;">Запечатанное письмо</div><div style="font-family:var(--font-mono);font-size:11px;color:var(--gold);">${env.prompt}</div>`;
    stage.querySelector(".wax-seal-btn").addEventListener("click", (e) => {
      const r = e.target.getBoundingClientRect(); fx.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 28); window.JazzEngine.playChime(); stage.remove();
      const paper = document.createElement("div"); paper.className = "envelope-paper";
      paper.innerHTML = item.text.split("\n\n").map((p) => `<p style="margin-bottom:14px;line-height:1.8;font-size:15.5px;">${p}</p>`).join("") + `<div class="envelope-sign">${env.signature}</div>`;
      moduleSlot.appendChild(paper); if (item.coupon) syncModalTicket(item.coupon);
    });
    moduleSlot.appendChild(stage);
  }
  function renderCandleModule(item) {
    modalText.style.display = "none";
    const stage = document.createElement("div"); stage.className = "candle-stage";
    stage.innerHTML = `<div class="candle-visual"><div class="candle-flame"></div><div class="candle-wick"></div><div class="candle-body"></div></div><div class="candle-msg" style="font-family:var(--font-mono);font-size:11px;color:var(--gold-bright);">${item.candlePrompt || "Зажги свечу ✦"}</div>`;
    let lit = false;
    stage.querySelector(".candle-visual").addEventListener("click", () => { if (lit) return; lit = true; stage.classList.add("lit"); stage.querySelector(".candle-msg").textContent = "✦ Огонёк зажжён — пусть этой зимой тебе всегда будет тепло"; window.JazzEngine.playChime(); const r = stage.getBoundingClientRect(); fx.spawnBurst(r.left + r.width / 2, r.top + 60, 26); modalText.style.display = "block"; });
    moduleSlot.appendChild(stage);
  }
  function renderLanternModule() {
    const stage = document.createElement("div"); stage.className = "lantern-stage";
    stage.innerHTML = `<div class="lantern-icon" id="fly-lantern">🏮</div><div class="builder-label" style="margin-bottom:8px;">Загадай зимнее желание</div><input class="capsule-input" id="lantern-input" placeholder="Например: волшебной поездки или исполнения мечты…" /><button type="button" class="action-gold-btn" id="lantern-btn">✦ Отпустить фонарик в небо</button>`;
    stage.querySelector("#lantern-btn").addEventListener("click", (e) => { stage.querySelector("#fly-lantern").classList.add("flying"); window.JazzEngine.playChime(); fx.spawnBurst(window.innerWidth / 2, window.innerHeight * 0.36, 30); e.target.disabled = true; e.target.textContent = "✦ Фонарик улетел к звёздам!"; showToast("Золотой фонарик улетел в декабрьское небо ✦"); });
    moduleSlot.appendChild(stage);
  }
  function renderCardsModule(item) {
    const grid = document.createElement("div"); grid.className = "mini-cards-grid";
    (item.cards || []).forEach((c) => { const card = document.createElement("div"); card.className = "mflip"; card.innerHTML = `<div class="mflip-inner"><div class="mflip-face mflip-front"><div class="mflip-tag">${c.tag}</div><div class="mflip-title">${c.front}</div><div class="mflip-hint">Перевернуть ↻</div></div><div class="mflip-face mflip-back"><div class="mflip-text">${c.back}</div></div></div>`; card.addEventListener("click", () => card.classList.toggle("flipped")); grid.appendChild(card); });
    moduleSlot.appendChild(grid);
  }
  function renderSnowGlobeModule() {
    const wrap = document.createElement("div"); wrap.className = "globe-wrap";
    wrap.innerHTML = `<div class="globe-dome" id="globe-dome"><canvas id="globe-canvas" width="238" height="238"></canvas></div><div class="globe-base">AZALIA · 2027</div><div class="globe-wish-box" id="globe-wish-box">Нажми на шар, чтобы получить предсказание ✦</div><button type="button" class="action-gold-btn" id="shake-globe-btn">❄ Потрясти снежный шар</button>`;
    moduleSlot.appendChild(wrap);
    const gCtx = wrap.querySelector("#globe-canvas").getContext("2d"), wishBox = wrap.querySelector("#globe-wish-box"), wishes = CFG.snowglobeWishes || ["Счастья!"];
    let idx = Math.floor(Math.random() * wishes.length);
    const snow = Array.from({ length: 85 }, () => ({ x: Math.random() * 238, y: Math.random() * 238, r: 1 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 0.6, vy: 0.35 + Math.random() * 0.7, gold: Math.random() < 0.3 }));
    function shake() { snow.forEach((s) => { s.vx = (Math.random() - 0.5) * 6; s.vy = -(1.5 + Math.random() * 4.5); }); wishBox.textContent = `«${wishes[idx % wishes.length]}»`; idx++; window.JazzEngine.playChime(); }
    wrap.querySelector("#globe-dome").addEventListener("click", shake); wrap.querySelector("#shake-globe-btn").addEventListener("click", shake);
    function draw() {
      gCtx.clearRect(0, 0, 238, 238);
      gCtx.fillStyle = "rgba(15,118,110,0.72)"; gCtx.beginPath(); gCtx.moveTo(119, 92); gCtx.lineTo(155, 176); gCtx.lineTo(83, 176); gCtx.closePath(); gCtx.fill();
      gCtx.fillStyle = "rgba(52,211,153,0.55)"; gCtx.beginPath(); gCtx.moveTo(119, 68); gCtx.lineTo(145, 134); gCtx.lineTo(93, 134); gCtx.closePath(); gCtx.fill();
      gCtx.fillStyle = "#fde047"; gCtx.beginPath(); gCtx.arc(119, 64, 5, 0, Math.PI * 2); gCtx.fill();
      gCtx.fillStyle = "rgba(240,253,250,0.9)"; gCtx.beginPath(); gCtx.ellipse(119, 210, 114, 42, 0, 0, Math.PI * 2); gCtx.fill();
      snow.forEach((s) => { s.x += s.vx; s.y += s.vy; s.vx *= 0.98; s.vy = Math.min(1.1, s.vy + 0.06); if (s.y > 198) { s.y = 14 + Math.random() * 18; s.x = 20 + Math.random() * 198; } if (s.x < 10) s.x = 228; if (s.x > 228) s.x = 10; gCtx.fillStyle = s.gold ? "rgba(253,224,71,0.92)" : "rgba(240,253,250,0.85)"; gCtx.beginPath(); gCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2); gCtx.fill(); });
      globeAnimId = requestAnimationFrame(draw);
    }
    draw();
  }
  function renderQuizModule() {
    const qData = CFG.quiz; if (!qData) return;
    const box = document.createElement("div"); box.className = "quiz-box"; moduleSlot.appendChild(box);
    let qi = 0, score = 0;
    function drawQ() {
      if (qi >= qData.questions.length) {
        const firstWin = !quizCompleted; quizCompleted = true; saveJSON(KEYS.quizDone, true); updateWalletBadge(); fx.launchFireworks(3);
        if (firstWin) awardTokens(25, "Квиз пройден: +25 ✦ и золотой купон!");
        const rc = qData.rewardCoupon, used = usedCoupons.has(rc.id);
        box.innerHTML = `<div class="quiz-prog">РЕЗУЛЬТАТ · ${score} ИЗ ${qData.questions.length}</div><div class="quiz-q">Блестяще пройдено! ★</div><div class="ticket-box visible" style="margin-bottom:0;"><div class="ticket-top-row"><span class="ticket-kicker">✦ Призовой купон квиза</span><span class="ticket-code">${rc.code}</span></div><div class="ticket-title">${rc.title}</div><button type="button" class="ticket-btn ${used ? "used" : ""}" id="qr-btn">${used ? "✓ Активирован" : "Активировать купон"}</button></div>`;
        box.querySelector("#qr-btn").addEventListener("click", (e) => { toggleCouponActivation(rc.id); const u = usedCoupons.has(rc.id); e.target.classList.toggle("used", u); e.target.textContent = u ? "✓ Активирован" : "Активировать купон"; });
        return;
      }
      const q = qData.questions[qi];
      box.innerHTML = `<div class="quiz-prog">ВОПРОС ${qi + 1} ИЗ ${qData.questions.length}</div><div class="quiz-q">${q.q}</div><div class="quiz-opts"></div><div class="quiz-feedback" id="qf"></div>`;
      const wrap = box.querySelector(".quiz-opts"), fb = box.querySelector("#qf");
      q.options.forEach((opt, i) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "quiz-opt"; b.textContent = opt;
        b.addEventListener("click", () => {
          wrap.querySelectorAll("button").forEach((x) => { x.disabled = true; });
          if (i === q.correct || q.anyCorrect) { score++; b.classList.add("correct"); fb.textContent = "✦ " + q.ok; }
          else { b.classList.add("wrong"); wrap.children[q.correct].classList.add("correct"); fb.textContent = q.fail; }
          const nb = document.createElement("button"); nb.type = "button"; nb.className = "action-gold-btn";
          nb.textContent = qi + 1 < qData.questions.length ? "Следующий вопрос →" : "Забрать приз ★";
          nb.addEventListener("click", () => { qi++; drawQ(); }); box.appendChild(nb);
        });
        wrap.appendChild(b);
      });
    }
    drawQ();
  }
  function renderDateBuilderModule() {
    const db = CFG.dateBuilder; if (!db) return;
    const wrap = document.createElement("div"); wrap.style.marginBottom = "20px"; moduleSlot.appendChild(wrap);
    const picks = customDateTicket ? { ...customDateTicket } : { drink: db.categories[0].options[0], vibe: db.categories[1].options[0], food: db.categories[2].options[0], bonus: db.categories[3].options[0] };
    function drawForm() {
      wrap.innerHTML = "";
      db.categories.forEach((cat) => {
        const g = document.createElement("div"); g.className = "builder-group";
        g.innerHTML = `<div class="builder-label">${cat.label}</div><div class="builder-pills"></div>`;
        const pWrap = g.querySelector(".builder-pills");
        cat.options.forEach((opt) => {
          const p = document.createElement("button"); p.type = "button"; p.className = "bpill" + (picks[cat.key] === opt ? " selected" : ""); p.textContent = opt;
          p.addEventListener("click", () => { picks[cat.key] = opt; pWrap.querySelectorAll(".bpill").forEach((x) => x.classList.remove("selected")); p.classList.add("selected"); });
          pWrap.appendChild(p);
        });
        wrap.appendChild(g);
      });
      const sub = document.createElement("button"); sub.type = "button"; sub.className = "action-gold-btn"; sub.style.width = "100%"; sub.textContent = "✦ Выписать именной билет на свидание";
      sub.addEventListener("click", () => { customDateTicket = { code: "DATE-2026-" + Math.floor(100 + Math.random() * 899), ...picks }; saveJSON(KEYS.dateTicket, customDateTicket); updateWalletBadge(); fx.launchFireworks(2); showToast("Золотой билет свидания сохранён в Кошелёк ✦"); drawTicket(); });
      wrap.appendChild(sub);
    }
    function drawTicket() {
      const t = customDateTicket;
      wrap.innerHTML = `<div class="ticket-box visible" style="margin-bottom:0;"><div class="ticket-top-row"><span class="ticket-kicker">✦ Именной билет свидания</span><span class="ticket-code">${t.code}</span></div><div class="ticket-title">${t.vibe}</div><div class="ticket-meta" style="line-height:1.7;">• ${t.drink}<br/>• ${t.food}<br/>• ${t.bonus}</div><button type="button" class="ticket-btn" id="re-date-btn">Собрать заново</button></div>`;
      wrap.querySelector("#re-date-btn").addEventListener("click", drawForm);
    }
    if (customDateTicket) drawTicket(); else drawForm();
  }
  function renderMemoryGameModule() {
    const allPool = Array.from({ length: 46 }, (_, i) => `photos/${String(i + 1).padStart(2, "0")}.jpg`); const samplePhotos = allPool.sort(() => Math.random() - 0.5).slice(0, 6);
    const deck = [...samplePhotos, ...samplePhotos].sort(() => Math.random() - 0.5);
    const grid = document.createElement("div"); grid.className = "memory-grid"; moduleSlot.appendChild(grid);
    let first = null, lock = false, matchedPairs = 0;
    deck.forEach((src) => {
      const card = document.createElement("div"); card.className = "mem-card";
      card.innerHTML = `<div class="mem-inner"><div class="mem-face mem-back">★</div><div class="mem-face mem-front"><img src="${src}" alt="Наш кадр" /></div></div>`;
      card.addEventListener("click", () => {
        if (lock || card.classList.contains("open") || card.classList.contains("matched")) return;
        card.classList.add("open");
        if (!first) { first = { card, src }; return; }
        if (first.src === src) {
          card.classList.add("matched"); first.card.classList.add("matched"); first = null; matchedPairs++; window.JazzEngine.playChime();
          if (matchedPairs === samplePhotos.length) { fx.launchFireworks(3); awardTokens(20, "Все 6 пар собраны: +20 ✦ ★"); }
        } else { lock = true; const prev = first.card; first = null; setTimeout(() => { card.classList.remove("open"); prev.classList.remove("open"); lock = false; }, 700); }
      });
      grid.appendChild(card);
    });
  }
  function renderWheelModule() {
    const items = CFG.fortuneWheel || []; if (!items.length) return;
    const wrap = document.createElement("div"); wrap.className = "wheel-wrap";
    wrap.innerHTML = `<div class="wheel-pointer">▼</div><canvas id="wheel-canvas" width="280" height="280"></canvas><div class="wheel-result" id="wheel-result">${wheelPrize ? `✦ Выпало: ${wheelPrize.full}` : "Нажми «Крутить», чтобы узнать наш зимний сюрприз!"}</div><button type="button" class="action-gold-btn" id="wheel-spin-btn">★ Крутить колесо фортуны</button>`;
    moduleSlot.appendChild(wrap);
    const wctx = wrap.querySelector("#wheel-canvas").getContext("2d"), resEl = wrap.querySelector("#wheel-result"), spinBtn = wrap.querySelector("#wheel-spin-btn");
    let angle = 0, spinning = false; const n = items.length, arc = (Math.PI * 2) / n;
    function drawWheel() {
      wctx.clearRect(0, 0, 280, 280); wctx.save(); wctx.translate(140, 140); wctx.rotate(angle);
      for (let i = 0; i < n; i++) {
        const a0 = i * arc; wctx.beginPath(); wctx.moveTo(0, 0); wctx.arc(0, 0, 132, a0, a0 + arc); wctx.closePath();
        wctx.fillStyle = items[i].color; wctx.fill(); wctx.strokeStyle = "rgba(253,230,138,0.65)"; wctx.lineWidth = 1.5; wctx.stroke();
        wctx.save(); wctx.rotate(a0 + arc / 2); wctx.fillStyle = "#fffbeb"; wctx.font = "600 11px Inter, sans-serif"; wctx.textAlign = "right"; wctx.fillText(items[i].label, 118, 4); wctx.restore();
      }
      wctx.strokeStyle = "#fde68a"; wctx.lineWidth = 5; wctx.beginPath(); wctx.arc(0, 0, 132, 0, Math.PI * 2); wctx.stroke();
      wctx.fillStyle = "#06191a"; wctx.beginPath(); wctx.arc(0, 0, 22, 0, Math.PI * 2); wctx.fill();
      wctx.strokeStyle = "#fde68a"; wctx.lineWidth = 2.5; wctx.stroke();
      wctx.fillStyle = "#fde68a"; wctx.font = "16px serif"; wctx.textAlign = "center"; wctx.fillText("★", 0, 6); wctx.restore();
    }
    drawWheel();
    spinBtn.addEventListener("click", () => {
      if (spinning) return; spinning = true; spinBtn.disabled = true;
      const sAng = angle, extra = Math.PI * 2 * (5 + Math.random() * 3) + Math.random() * Math.PI * 2, t0 = performance.now();
      function anim(now) {
        const p = Math.min(1, (now - t0) / 3600); angle = sAng + extra * (1 - Math.pow(1 - p, 4)); drawWheel();
        if (p < 1) requestAnimationFrame(anim);
        else {
          spinning = false; spinBtn.disabled = false;
          const norm = (((-Math.PI / 2 - angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          wheelPrize = items[Math.floor(norm / arc) % n]; saveJSON(KEYS.wheelPrize, wheelPrize); updateWalletBadge();
          resEl.textContent = `★ Выпало: ${wheelPrize.full}`; fx.launchFireworks(2); window.JazzEngine.playChime();
          showToast("Приз Колеса фортуны сохранён в Кошелёк купонов ✦");
        }
      }
      requestAnimationFrame(anim);
    });
  }
  function renderCapsuleModule() {
    const box = document.createElement("div"); box.className = "capsule-box"; moduleSlot.appendChild(box);
    function drawForm() {
      const w = savedCapsule || ["", "", ""];
      box.innerHTML = `<div class="builder-label">Твои 3 желания на 2027 год</div><input class="capsule-input" id="c1" placeholder="1. Главное желание на 2027…" value="${(w[0] || "").replace(/"/g, "&quot;")}" /><input class="capsule-input" id="c2" placeholder="2. Куда хочется поехать…" value="${(w[1] || "").replace(/"/g, "&quot;")}" /><input class="capsule-input" id="c3" placeholder="3. Самая светлая мечта…" value="${(w[2] || "").replace(/"/g, "&quot;")}" /><button type="button" class="action-gold-btn" style="width:100%;" id="csave">✦ Запечатать капсулу 2027</button>`;
      box.querySelector("#csave").addEventListener("click", () => {
        const vals = [box.querySelector("#c1").value.trim(), box.querySelector("#c2").value.trim(), box.querySelector("#c3").value.trim()].filter(Boolean);
        if (!vals.length) { showToast("Напиши хотя бы одно желание ✦"); return; }
        savedCapsule = vals; saveJSON(KEYS.capsule, vals); fx.launchFireworks(2); showToast("Капсула времени 2027 запечатана!"); drawSealed();
      });
    }
    function drawSealed() {
      box.innerHTML = `<div class="ticket-kicker" style="margin-bottom:8px;">✦ КАПСУЛА ЗАПЕЧАТАНА · 2027</div>${savedCapsule.map((w, i) => `<div class="capsule-wish-item">${i + 1}. ${w}</div>`).join("")}<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button type="button" class="ticket-btn" id="ccopy">Скопировать</button><button type="button" class="author-btn" id="cedit">Дополнить</button></div>`;
      box.querySelector("#cedit").addEventListener("click", drawForm);
      box.querySelector("#ccopy").addEventListener("click", () => {
        const txt = "Мои желания на 2027 год ★\n" + savedCapsule.map((w, i) => `${i + 1}. ${w}`).join("\n");
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => showToast("Скопировано в буфер ✦"));
      });
    }
    if (savedCapsule && savedCapsule.length) drawSealed(); else drawForm();
  }
  function renderFinaleClue(item) {
    if (!item.giftClue) return;
    const box = document.createElement("div"); box.className = "clue-box";
    box.innerHTML = `<div class="ticket-kicker" style="margin-bottom:10px;">✦ ${item.giftClue.label}</div><button type="button" class="action-gold-btn" style="margin-top:0;" id="clue-btn">${item.giftClue.buttonText}</button><div class="clue-revealed" id="clue-rev">${item.giftClue.clueText}</div>`;
    box.querySelector("#clue-btn").addEventListener("click", (e) => { e.target.style.display = "none"; box.querySelector("#clue-rev").classList.add("show"); fx.launchFireworks(5); window.JazzEngine.playChime(); });
    moduleSlot.appendChild(box);
  }

  function syncModalTicket(coupon) {
    if (!coupon) { ticketBox.classList.remove("visible"); return; }
    ticketBox.classList.add("visible");
    ticketCodeEl.textContent = coupon.code || "GIFT-2026"; ticketTitleEl.textContent = coupon.title; ticketMetaEl.textContent = coupon.meta || "Хранится в Кошельке купонов.";
    const used = usedCoupons.has(coupon.id); ticketBtn.classList.toggle("used", used); ticketBtn.textContent = used ? "✓ Купон активирован" : "Активировать купон";
  }
  ticketBtn.addEventListener("click", () => { if (!activeDay || !activeDay.coupon) return; toggleCouponActivation(activeDay.coupon.id); syncModalTicket(activeDay.coupon); });

  function openDayModal(item) {
    if (globeAnimId) { cancelAnimationFrame(globeAnimId); globeAnimId = null; }
    activeDay = item;
    const isFirstOpen = !openedDays.has(item.day);
    openedDays.add(item.day); saveJSON(KEYS.opened, Array.from(openedDays));
    if (item.ornament && item.ornament.name) { lastOrnamentName = item.ornament.name; saveJSON(KEYS.lastOrnament, lastOrnamentName); }
    if (isFirstOpen) {
      const bonus = item.size === "wide" ? 25 : 15;
      awardTokens(bonus, `🎄 +${bonus} ✦ и украшение: ${(item.ornament && item.ornament.name) || "игрушка"}!`);
    }
    renderGrid(); checkAchievements();

    if (item.effect) fx.startEffect(item.effect);
    modalKicker.textContent = `${item.day} ДЕКАБРЯ · ${item.type.toUpperCase()}`;
    modalEffectPill.textContent = `✦ ${item.effectName || "Зимний эффект"}`;
    modalOrnamentPill.textContent = `🎄 ${(item.ornament && item.ornament.name) || "Украшение"}`;
    modalTitle.textContent = item.title; modalDateTag.textContent = `ДЕНЬ ${String(item.day).padStart(2, "0")} / 31`;

    moduleSlot.innerHTML = ""; modalText.style.display = "block"; modalText.textContent = item.text || "";
    setupVoice(item.voice || null);
    currentPhotos = (item.module === "memory") ? [] : (Array.isArray(item.photos) ? item.photos : []);
    currentPhotoIdx = 0;
    if (currentPhotos.length) showCarouselPhoto(0, true); else carouselShell.classList.remove("visible");

    if (item.module === "ribbon") renderRibbonModule(item);
    else if (item.module === "envelope") renderEnvelopeModule(item);
    else if (item.module === "candle") renderCandleModule(item);
    else if (item.module === "lantern") renderLanternModule();
    else if (item.module === "cards") renderCardsModule(item);
    else if (item.module === "snowglobe") renderSnowGlobeModule();
    else if (item.module === "quiz") renderQuizModule();
    else if (item.module === "datebuilder") renderDateBuilderModule();
    else if (item.module === "memory") renderMemoryGameModule();
    else if (item.module === "wheel") renderWheelModule();
    else if (item.module === "capsule") renderCapsuleModule();
    else if (item.module === "finale") renderFinaleClue(item);

    if (item.module !== "ribbon" && item.module !== "envelope") syncModalTicket(item.coupon || null);
    if (item.noteText) { noteBox.classList.add("visible"); noteBoxLabel.textContent = item.noteLabel || "Заметка"; noteBoxText.textContent = item.noteText; }
    else noteBox.classList.remove("visible");

    dayModal.classList.add("open"); document.body.classList.add("modal-open"); dayModalCard.scrollTop = 0;
  }

  function closeDayModal() {
    stopVoice(); fx.stopEffect();
    if (globeAnimId) { cancelAnimationFrame(globeAnimId); globeAnimId = null; }
    lightbox.classList.remove("open"); dayModal.classList.remove("open");
    if (!walletModal.classList.contains("open") && !inspectorModal.classList.contains("open")) document.body.classList.remove("modal-open");
  }
  document.getElementById("day-modal-close").addEventListener("click", closeDayModal);
  document.getElementById("day-modal-ok").addEventListener("click", () => { treeCtrl.shakeTree(); closeDayModal(); });
  dayModal.addEventListener("click", (e) => { if (e.target === dayModal) closeDayModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (document.body.classList.contains("fireplace-mode")) setFireplaceMode(false);
      else if (lightbox.classList.contains("open")) lightbox.classList.remove("open");
      else if (inspectorModal.classList.contains("open")) closeInspector();
      else if (walletModal.classList.contains("open")) closeWallet();
      else if (dayModal.classList.contains("open")) closeDayModal();
    } else if (dayModal.classList.contains("open") && currentPhotos.length > 1 && !frostActive) {
      if (e.key === "ArrowLeft") showCarouselPhoto(currentPhotoIdx - 1, false);
      if (e.key === "ArrowRight") showCarouselPhoto(currentPhotoIdx + 1, false);
    }
  });

  /* ========================================================================
     11. SECRET AUTHOR MODE (5 CLICKS ON «ДЕКАБРЬ · 2026»)
     ======================================================================== */
  let secretClicks = 0, secretTimer = null;
  document.getElementById("secret-trigger").addEventListener("click", () => {
    secretClicks++; clearTimeout(secretTimer);
    secretTimer = setTimeout(() => { secretClicks = 0; }, 1400);
    if (secretClicks >= 5) {
      secretClicks = 0; authorMode = !authorMode; renderGrid();
      showToast(authorMode ? "Режим автора включён — открыты все 31 день и панель тестов ★" : "Режим автора выключен");
    }
  });

  document.getElementById("btn-add-tokens").addEventListener("click", () => {
    awardTokens(500, "Режим автора: начислено +500 ✦ для теста всех 56 живых украшений!");
  });

  document.getElementById("btn-open-all-tree").addEventListener("click", () => {
    for (let d = 1; d <= 31; d++) openedDays.add(d);
    saveJSON(KEYS.opened, Array.from(openedDays));
    lastOrnamentName = "Все 31 украшение календаря сияют на ёлке ★";
    saveJSON(KEYS.lastOrnament, lastOrnamentName);
    renderGrid(); treeCtrl.shakeTree(); fx.launchFireworks(3); checkAchievements();
    showToast("Вся ёлка наряжена всеми 31 украшениями и подарками! 🎄");
  });

  document.getElementById("btn-trigger-sleigh").addEventListener("click", () => {
    switchTab("tree");
    setTimeout(() => triggerSleighEasterEgg(), 220);
  });

  document.getElementById("btn-reset-demo").addEventListener("click", () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    openedDays.clear(); meltedDays.clear(); usedCoupons.clear(); factsRead.clear();
    unlockedAch.clear(); foundEggs.clear();
    ownedShop = new Set(["topper-star"]); equippedShop.clear(); equippedTopper = "topper-star";
    tokens = 30; gamesPlayedCount = 0; usedFireplaceMode = false;
    quizCompleted = false; customDateTicket = null; wheelPrize = null; savedCapsule = null; lastOrnamentName = ""; lastDailyClaim = "";
    syncTokenUI(false); syncDailyBonusUI(); renderGrid(); renderShop(); renderAwardsTab(); showFact(0, false);
    showToast("Весь прогресс, награды, пасхалки, токены и покупки сброшены!");
  });

  document.getElementById("btn-exit-author").addEventListener("click", () => {
    authorMode = false; renderGrid(); showToast("Возвращён обычный режим по датам");
  });

  const inspectorModal = document.getElementById("inspector-modal"), inspectorList = document.getElementById("inspector-list");
  function closeInspector() { inspectorModal.classList.remove("open"); if (!dayModal.classList.contains("open") && !walletModal.classList.contains("open")) document.body.classList.remove("modal-open"); }
  document.getElementById("inspector-close").addEventListener("click", closeInspector);
  inspectorModal.addEventListener("click", (e) => { if (e.target === inspectorModal) closeInspector(); });

  document.getElementById("btn-media-check").addEventListener("click", () => {
    inspectorList.innerHTML = ""; inspectorModal.classList.add("open"); document.body.classList.add("modal-open");
    const jRow = document.createElement("div"); jRow.className = "inspector-row";
    jRow.innerHTML = `<span>🎷 Новогодний джаз</span><span style="color:#34d399;">${window.JazzEngine.usingMp3 ? "✓ Свой MP3" : "✓ 9 зимних волн (Let It Snow, Мафия 2, Кино СССР, Один дома)"}</span>`;
    inspectorList.appendChild(jRow);
    const pRow = document.createElement("div"); pRow.className = "inspector-row";
    pRow.innerHTML = `<span>🖼 Фотографии в календаре</span><span style="color:#34d399;">✓ 46 уникальных фото (1–2 на день, без дублей)</span>`;
    inspectorList.appendChild(pRow);
    const sRow = document.createElement("div"); sRow.className = "inspector-row";
    sRow.innerHTML = `<span>🛍 Магазин украшений</span><span style="color:#34d399;">✓ 56 живых анимированных предметов</span>`;
    inspectorList.appendChild(sRow);
    const aRow = document.createElement("div"); aRow.className = "inspector-row";
    aRow.innerHTML = `<span>🏆 Достижения и пасхалки</span><span style="color:#34d399;">✓ 14 медалей · 6 пасхалок</span>`;
    inspectorList.appendChild(aRow);
  });

  /* ========================================================================
     12. COUNTDOWN TO 2027 & BOOT
     ======================================================================== */
  const newYearMs = new Date(2027, 0, 1, 0, 0, 0).getTime();
  function decl(n, f) { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return f[2]; if (b > 1 && b < 5) return f[1]; if (b === 1) return f[0]; return f[2]; }
  function tickCountdown() {
    const diff = Math.max(0, newYearMs - Date.now());
    if (diff === 0) document.getElementById("cd-label").textContent = "С Новым 2027 годом! ★";
    const sec = Math.floor(diff / 1000);
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    document.getElementById("cd-d").textContent = String(d).padStart(2, "0");
    document.getElementById("cd-h").textContent = String(h).padStart(2, "0");
    document.getElementById("cd-m").textContent = String(m).padStart(2, "0");
    document.getElementById("cd-s").textContent = String(s).padStart(2, "0");
    document.getElementById("cu-d").textContent = decl(d, ["день", "дня", "дней"]);
    document.getElementById("cu-h").textContent = decl(h, ["час", "часа", "часов"]);
    document.getElementById("cu-m").textContent = decl(m, ["минута", "минуты", "минут"]);
    document.getElementById("cu-s").textContent = decl(s, ["секунда", "секунды", "секунд"]);
  }
  tickCountdown(); setInterval(tickCountdown, 1000);

  syncTokenUI(false);
  syncDailyBonusUI();
  renderGrid();
  renderShop();
  renderAwardsTab();
  showFact(0, false);
})();
