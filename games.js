/* ==========================================================================
   WINTER ARCADE MINI-GAMES ENGINE (games.js)
   4 увлекательные мини-игры для заработка Зимних Токенов (✦) на игрушки для ёлки:
   1. «Ловец подарков» (Canvas-аркада, 30 сек, мышь + палец)
   2. «Огоньки гирлянды» (реакция 3x3, 25 сек)
   3. «Новогодние пары» (игра памяти с вашими фото, 2 сложности)
   4. «Зимняя правда или миф?» (викторина из 16 фактов)
   ========================================================================== */
(function () {
  "use strict";

  function createArcadeController(opts) {
    const stage = opts.stage;
    const switcher = opts.switcher;
    let activeCleanup = null;
    let currentGame = "catcher";

    function stopActive() {
      if (activeCleanup) {
        try { activeCleanup(); } catch (e) {}
        activeCleanup = null;
      }
    }

    function selectGame(gameId) {
      stopActive();
      currentGame = gameId;
      switcher.querySelectorAll(".arcade-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.game === gameId);
      });
      if (gameId === "catcher") mountCatcher();
      else if (gameId === "lights") mountLights();
      else if (gameId === "memory") mountMemory();
      else if (gameId === "trivia") mountTrivia();
    }

    /* ======================================================================
       GAME 1: «ЛОВЕЦ ПОДАРКОВ И СНЕЖИНОК» (Canvas 30s)
       ====================================================================== */
    function mountCatcher() {
      stage.innerHTML = `
        <div class="game-header">
          <div>
            <div class="game-kicker">АРКАДА · 30 СЕКУНД</div>
            <h3 class="game-title">Ловец подарков и звёзд</h3>
            <p class="game-desc">Двигай золотые сани мышкой или пальцем: лови ❄ (+2), ★ (+4), 🎁 (+8) и уворачивайся от сосулек 🧊!</p>
          </div>
          <div class="game-hud-row">
            <div class="ghud"><span>Очки</span><strong id="cg-score">0</strong></div>
            <div class="ghud"><span>Время</span><strong id="cg-time">30</strong></div>
          </div>
        </div>
        <div class="catcher-wrap">
          <canvas id="catcher-canvas" width="640" height="360"></canvas>
          <div class="game-overlay" id="cg-overlay">
            <div class="game-ov-title" id="cg-ov-title">Готова ловить подарки? 🎁</div>
            <div class="game-ov-sub" id="cg-ov-sub">За каждый раунд ты получаешь Зимние Токены ✦ на игрушки для ёлки!</div>
            <button type="button" class="action-gold-btn" id="cg-start">✦ Начать раунд (30 сек)</button>
          </div>
        </div>
      `;

      const canvas = stage.querySelector("#catcher-canvas");
      const ctx = canvas.getContext("2d");
      const scoreEl = stage.querySelector("#cg-score");
      const timeEl = stage.querySelector("#cg-time");
      const overlay = stage.querySelector("#cg-overlay");
      const ovTitle = stage.querySelector("#cg-ov-title");
      const ovSub = stage.querySelector("#cg-ov-sub");
      const startBtn = stage.querySelector("#cg-start");

      const W = 640, H = 360;
      let running = false;
      let rafId = null, secTimer = null;
      let score = 0, timeLeft = 30;
      let sleighX = W / 2, targetX = W / 2;
      const sleighW = 92;
      let items = [], floats = [];
      let spawnCooldown = 0;

      function updatePointer(clientX) {
        const r = canvas.getBoundingClientRect();
        const x = ((clientX - r.left) / r.width) * W;
        targetX = Math.max(sleighW / 2 + 8, Math.min(W - sleighW / 2 - 8, x));
      }

      const onPointerMove = (e) => { updatePointer(e.clientX); };
      const onPointerDown = (e) => { updatePointer(e.clientX); };
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerdown", onPointerDown);

      function spawnItem() {
        const rnd = Math.random();
        let kind = "snow", emoji = "❄", pts = 2, spd = 2.5 + Math.random() * 1.4, col = "#bae6fd";
        if (rnd > 0.80) { kind = "icicle"; emoji = "🧊"; pts = -3; spd = 3.5 + Math.random() * 1.7; col = "#94a3b8"; }
        else if (rnd > 0.64) { kind = "gift"; emoji = "🎁"; pts = 8; spd = 3.2 + Math.random() * 1.5; col = "#fb7185"; }
        else if (rnd > 0.42) { kind = "star"; emoji = "★"; pts = 4; spd = 2.9 + Math.random() * 1.4; col = "#fde047"; }
        items.push({
          x: 34 + Math.random() * (W - 68),
          y: -22,
          vy: spd,
          kind, emoji, pts, col,
          rot: (Math.random() - 0.5) * 0.4
        });
      }

      function finishGame() {
        running = false;
        clearInterval(secTimer);
        cancelAnimationFrame(rafId);
        const earned = Math.max(8, Math.min(45, Math.round(score * 0.45)));
        opts.awardTokens(earned, `Ловец подарков: +${earned} ✦`, "catcher");
        ovTitle.textContent = `Раунд завершён! Очков: ${score}`;
        ovSub.textContent = `Ты заработала +${earned} ✦ в копилку — можно идти за новой игрушкой в Магазин!`;
        startBtn.textContent = "✦ Сыграть ещё раз";
        overlay.classList.remove("hidden");
      }

      function drawFrame() {
        ctx.clearRect(0, 0, W, H);
        // Festive starry night sky inside canvas
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#051920");
        g.addColorStop(1, "#092a29");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Snow floor
        ctx.fillStyle = "rgba(224, 250, 255, 0.14)";
        ctx.fillRect(0, H - 16, W, 16);

        // Smooth sleigh follow
        sleighX += (targetX - sleighX) * 0.24;

        // Spawn falling holiday items
        spawnCooldown--;
        if (spawnCooldown <= 0) {
          spawnItem();
          spawnCooldown = 19 + Math.floor(Math.random() * 14);
        }

        // Update & draw falling items
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.y += it.vy;
          // Catch detection
          if (it.y >= H - 56 && it.y <= H - 16 && Math.abs(it.x - sleighX) <= sleighW * 0.56) {
            score = Math.max(0, score + it.pts);
            scoreEl.textContent = score;
            floats.push({
              x: it.x, y: H - 62,
              text: it.pts > 0 ? `+${it.pts}` : `${it.pts}`,
              col: it.pts > 0 ? "#fde047" : "#fb7185",
              life: 0
            });
            if (it.pts >= 8 && window.JazzEngine) window.JazzEngine.playChime();
            items.splice(i, 1);
            continue;
          }
          if (it.y > H + 26) {
            items.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(it.x, it.y);
          ctx.rotate(it.rot);
          ctx.font = "28px serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = it.col;
          ctx.fillText(it.emoji, 0, 0);
          ctx.restore();
        }

        // Draw Golden Festive Sleigh
        ctx.save();
        ctx.translate(sleighX, H - 30);
        // Sleigh glow
        const sg = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
        sg.addColorStop(0, "rgba(253, 230, 138, 0.3)");
        sg.addColorStop(1, "transparent");
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
        // Ruby sleigh body
        ctx.fillStyle = "#be123c";
        ctx.beginPath();
        ctx.moveTo(-sleighW / 2, -12);
        ctx.lineTo(sleighW / 2, -12);
        ctx.quadraticCurveTo(sleighW / 2 - 6, 10, sleighW / 2 - 16, 10);
        ctx.lineTo(-sleighW / 2 + 16, 10);
        ctx.quadraticCurveTo(-sleighW / 2 + 6, 10, -sleighW / 2, -12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Golden runners
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-sleighW / 2 - 6, 14);
        ctx.lineTo(sleighW / 2 + 6, 14);
        ctx.stroke();
        ctx.restore();

        // Floating score popups
        for (let i = floats.length - 1; i >= 0; i--) {
          const fl = floats[i];
          fl.y -= 1.3;
          fl.life++;
          ctx.globalAlpha = Math.max(0, 1 - fl.life / 32);
          ctx.font = "700 18px 'JetBrains Mono', monospace";
          ctx.fillStyle = fl.col;
          ctx.textAlign = "center";
          ctx.fillText(fl.text, fl.x, fl.y);
          if (fl.life >= 32) floats.splice(i, 1);
        }
        ctx.globalAlpha = 1;

        if (running) rafId = requestAnimationFrame(drawFrame);
      }

      startBtn.addEventListener("click", () => {
        score = 0; timeLeft = 30; items = []; floats = [];
        scoreEl.textContent = "0"; timeEl.textContent = "30";
        overlay.classList.add("hidden");
        running = true;
        drawFrame();
        clearInterval(secTimer);
        secTimer = setInterval(() => {
          timeLeft--;
          timeEl.textContent = timeLeft;
          if (timeLeft <= 0) finishGame();
        }, 1000);
      });

      activeCleanup = () => {
        running = false;
        clearInterval(secTimer);
        cancelAnimationFrame(rafId);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerdown", onPointerDown);
      };
    }

    /* ======================================================================
       GAME 2: «ОГОНЬКИ ГИРЛЯНДЫ» (3x3 Reaction Tap, 25s)
       ====================================================================== */
    function mountLights() {
      stage.innerHTML = `
        <div class="game-header">
          <div>
            <div class="game-kicker">РЕАКЦИЯ · 25 СЕКУНД</div>
            <h3 class="game-title">Поймай праздничные огоньки</h3>
            <p class="game-desc">Нажимай на зажигающиеся игрушки (🔔, ♥, 🎁, ★), пока они не погасли — но не трогай ледяную сосульку 🧊!</p>
          </div>
          <div class="game-hud-row">
            <div class="ghud"><span>Счёт</span><strong id="lg-score">0</strong></div>
            <div class="ghud"><span>Время</span><strong id="lg-time">25</strong></div>
          </div>
        </div>
        <div class="lights-board" id="lg-board"></div>
        <div style="text-align:center;margin-top:16px;">
          <button type="button" class="action-gold-btn" id="lg-start">✦ Запустить гирлянду (25 сек)</button>
        </div>
      `;

      const board = stage.querySelector("#lg-board");
      const scoreEl = stage.querySelector("#lg-score");
      const timeEl = stage.querySelector("#lg-time");
      const startBtn = stage.querySelector("#lg-start");

      const cells = [];
      let score = 0, timeLeft = 25, running = false;
      let popTimer = null, secTimer = null;

      for (let i = 0; i < 9; i++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "light-cell";
        btn.innerHTML = `<span class="light-em">·</span>`;
        btn.dataset.pts = "0";
        btn.addEventListener("click", () => {
          if (!running || !btn.classList.contains("lit")) return;
          const pts = parseInt(btn.dataset.pts, 10) || 0;
          score = Math.max(0, score + pts);
          scoreEl.textContent = score;
          btn.classList.remove("lit", "bad");
          btn.querySelector(".light-em").textContent = pts > 0 ? `+${pts}` : "ой!";
          btn.dataset.pts = "0";
          if (pts >= 5 && window.JazzEngine) window.JazzEngine.playChime();
        });
        board.appendChild(btn);
        cells.push(btn);
      }

      function clearCells() {
        cells.forEach((c) => {
          c.classList.remove("lit", "bad");
          c.dataset.pts = "0";
          c.querySelector(".light-em").textContent = "·";
        });
      }

      function popRandom() {
        if (!running) return;
        clearCells();
        const count = Math.random() < 0.45 ? 2 : 1;
        const chosen = new Set();
        while (chosen.size < count) chosen.add(Math.floor(Math.random() * 9));

        chosen.forEach((idx) => {
          const cell = cells[idx];
          const r = Math.random();
          let em = "🔔", pts = 2, isBad = false;
          if (r > 0.80) { em = "🧊"; pts = -3; isBad = true; }
          else if (r > 0.60) { em = "🎁"; pts = 5; }
          else if (r > 0.35) { em = "♥"; pts = 3; }
          else { em = "★"; pts = 2; }
          cell.classList.add("lit");
          if (isBad) cell.classList.add("bad");
          cell.dataset.pts = String(pts);
          cell.querySelector(".light-em").textContent = em;
        });
      }

      function stopGame(award) {
        running = false;
        clearInterval(popTimer);
        clearInterval(secTimer);
        clearCells();
        startBtn.disabled = false;
        startBtn.textContent = "✦ Сыграть ещё раз";
        if (award) {
          const earned = Math.max(8, Math.min(40, Math.round(score * 0.7)));
          opts.awardTokens(earned, `Огоньки гирлянды: +${earned} ✦`, "lights");
        }
      }

      startBtn.addEventListener("click", () => {
        score = 0; timeLeft = 25; running = true;
        scoreEl.textContent = "0"; timeEl.textContent = "25";
        startBtn.disabled = true;
        startBtn.textContent = "Идёт игра…";
        popRandom();
        popTimer = setInterval(popRandom, 760);
        secTimer = setInterval(() => {
          timeLeft--;
          timeEl.textContent = timeLeft;
          if (timeLeft <= 0) stopGame(true);
        }, 1000);
      });

      activeCleanup = () => stopGame(false);
    }

    /* ======================================================================
       GAME 3: «НОВОГОДНИЕ ПАРЫ» (Photo Memory — Easy 6 pairs / Pro 8 pairs)
       ====================================================================== */
    function mountMemory() {
      stage.innerHTML = `
        <div class="game-header">
          <div>
            <div class="game-kicker">ПАМЯТЬ · ВАШИ КАДРЫ</div>
            <h3 class="game-title">Новогодние пары из ваших фото</h3>
            <p class="game-desc">Открой все пары наших снимков! Можно играть сколько угодно раз — каждый раз выпадают новые фото.</p>
          </div>
          <div class="game-hud-row">
            <div class="ghud"><span>Ходов</span><strong id="mg-moves">0</strong></div>
            <div class="ghud"><span>Пары</span><strong id="mg-pairs">0 / 6</strong></div>
          </div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;margin-bottom:16px;flex-wrap:wrap;">
          <button type="button" class="tree-mini-btn active" id="mg-easy">Лёгкий (6 пар · +18 ✦)</button>
          <button type="button" class="tree-mini-btn" id="mg-pro">Профи (8 пар · +30 ✦)</button>
        </div>
        <div class="arcade-mem-grid" id="mg-grid"></div>
      `;

      const grid = stage.querySelector("#mg-grid");
      const movesEl = stage.querySelector("#mg-moves");
      const pairsEl = stage.querySelector("#mg-pairs");
      const easyBtn = stage.querySelector("#mg-easy");
      const proBtn = stage.querySelector("#mg-pro");

      let pairCount = 6;
      const allPhotos = Array.from({ length: 46 }, (_, i) => `photos/${String(i + 1).padStart(2, "0")}.jpg`);

      function buildBoard(nPairs) {
        pairCount = nPairs;
        easyBtn.classList.toggle("active", nPairs === 6);
        proBtn.classList.toggle("active", nPairs === 8);
        grid.innerHTML = "";

        const picked = [...allPhotos].sort(() => Math.random() - 0.5).slice(0, nPairs);
        const deck = [...picked, ...picked].sort(() => Math.random() - 0.5);

        let first = null, lock = false, moves = 0, matched = 0;
        movesEl.textContent = "0";
        pairsEl.textContent = `0 / ${nPairs}`;

        deck.forEach((src) => {
          const card = document.createElement("div");
          card.className = "mem-card";
          card.innerHTML = `
            <div class="mem-inner">
              <div class="mem-face mem-back">★</div>
              <div class="mem-face mem-front"><img src="${src}" alt="Наш кадр" /></div>
            </div>
          `;
          card.addEventListener("click", () => {
            if (lock || card.classList.contains("open") || card.classList.contains("matched")) return;
            card.classList.add("open");
            if (!first) { first = { card, src }; return; }
            moves++;
            movesEl.textContent = moves;
            if (first.src === src) {
              card.classList.add("matched");
              first.card.classList.add("matched");
              first = null;
              matched++;
              pairsEl.textContent = `${matched} / ${nPairs}`;
              if (window.JazzEngine) window.JazzEngine.playChime();
              if (matched === nPairs) {
                const reward = nPairs === 8 ? 30 : 18;
                opts.awardTokens(reward, `Новогодние пары пройдены: +${reward} ✦`, "memory");
                setTimeout(() => buildBoard(pairCount), 1800);
              }
            } else {
              lock = true;
              const prev = first.card;
              first = null;
              setTimeout(() => {
                card.classList.remove("open");
                prev.classList.remove("open");
                lock = false;
              }, 680);
            }
          });
          grid.appendChild(card);
        });
      }

      easyBtn.addEventListener("click", () => buildBoard(6));
      proBtn.addEventListener("click", () => buildBoard(8));
      buildBoard(6);
      activeCleanup = () => {};
    }

    /* ======================================================================
       GAME 4: «ЗИМНЯЯ ПРАВДА ИЛИ МИФ?» (6 questions per round)
       ====================================================================== */
    function mountTrivia() {
      const pool = [...(opts.getTrivia() || [])].sort(() => Math.random() - 0.5).slice(0, 6);
      let idx = 0, right = 0;

      function renderStep() {
        if (idx >= pool.length) {
          const earned = Math.max(6, right * 6);
          opts.awardTokens(earned, `Зимняя викторина (${right}/${pool.length}): +${earned} ✦`, "trivia");
          stage.innerHTML = `
            <div style="text-align:center;padding:24px 10px;">
              <div class="game-kicker">РАУНД ЗАВЕРШЁН ★</div>
              <h3 class="game-title" style="margin:8px 0;">Верных ответов: ${right} из ${pool.length}</h3>
              <p class="game-desc" style="margin-bottom:20px;">В копилку начислено <strong>+${earned} ✦</strong> — можно порадовать нашу ёлку новой игрушкой!</p>
              <button type="button" class="action-gold-btn" id="tr-again">✦ Новый раунд вопросов</button>
            </div>
          `;
          stage.querySelector("#tr-again").addEventListener("click", mountTrivia);
          return;
        }

        const item = pool[idx];
        stage.innerHTML = `
          <div class="game-header">
            <div>
              <div class="game-kicker">ВОПРОС ${idx + 1} ИЗ ${pool.length} · +6 ✦ ЗА ВЕРНЫЙ ОТВЕТ</div>
              <h3 class="game-title">Зимняя правда или миф?</h3>
            </div>
            <div class="game-hud-row">
              <div class="ghud"><span>Верно</span><strong>${right}</strong></div>
            </div>
          </div>
          <div class="trivia-card">
            <div class="trivia-q">${item.q}</div>
            <div class="trivia-btns">
              <button type="button" class="trivia-btn" id="tr-true">✦ Это правда</button>
              <button type="button" class="trivia-btn" id="tr-false">❄ Это миф</button>
            </div>
            <div class="trivia-fb" id="tr-fb"></div>
          </div>
        `;

        const bTrue = stage.querySelector("#tr-true");
        const bFalse = stage.querySelector("#tr-false");
        const fb = stage.querySelector("#tr-fb");

        function answer(val) {
          bTrue.disabled = true; bFalse.disabled = true;
          const ok = val === item.answer;
          if (ok) {
            right++;
            (val ? bTrue : bFalse).classList.add("correct");
            fb.innerHTML = `<span style="color:#34d399;">✓ Верно!</span> ${item.info}`;
            if (window.JazzEngine) window.JazzEngine.playChime();
          } else {
            (val ? bTrue : bFalse).classList.add("wrong");
            (item.answer ? bTrue : bFalse).classList.add("correct");
            fb.innerHTML = `<span style="color:#fb7185;">Почти!</span> ${item.info}`;
          }
          const nextBtn = document.createElement("button");
          nextBtn.type = "button";
          nextBtn.className = "action-gold-btn";
          nextBtn.textContent = idx + 1 < pool.length ? "Следующий вопрос →" : "Забрать токены ★";
          nextBtn.addEventListener("click", () => { idx++; renderStep(); });
          stage.querySelector(".trivia-card").appendChild(nextBtn);
        }

        bTrue.addEventListener("click", () => answer(true));
        bFalse.addEventListener("click", () => answer(false));
      }

      renderStep();
      activeCleanup = () => {};
    }

    switcher.querySelectorAll(".arcade-pill").forEach((btn) => {
      btn.addEventListener("click", () => selectGame(btn.dataset.game));
    });

    return {
      selectGame,
      stopActive,
      ensureMounted: () => {
        if (!stage.innerHTML.trim()) selectGame(currentGame);
      }
    };
  }

  window.createArcadeController = createArcadeController;
})();
