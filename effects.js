/* ==========================================================================
   31 UNIQUE DAILY EFFECTS ENGINE (effects.js)
   Запускает уникальный атмосферный полноэкранный эффект для каждого из 31 дня!
   Поверх модального окна мягко работают частицы, свет, лепестки, фонарики,
   звездопад, бенгальские огни, салюты и многое другое — не мешая кликам.
   ========================================================================== */
(function () {
  "use strict";

  function createEffectsEngine(canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    let activeEffect = null;
    let t = 0;
    let particles = [];
    let rings = [];
    let bursts = [];
    let fireworkInterval = null;
    let pointerX = -999, pointerY = -999;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    window.addEventListener("pointermove", (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (activeEffect === "pre-midnight-sparklers") {
        spawnSparklerAt(pointerX, pointerY, 5);
      }
    });

    function rand(a, b) { return a + Math.random() * (b - a); }
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    /* One-shot celebratory burst (used for opening doors, coupons, seals) */
    function spawnBurst(cx, cy, count, palette) {
      const cols = palette || ["#fde68a", "#fbbf24", "#5eead4", "#fb7185", "#fffbeb"];
      const n = count || 34;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + rand(-0.18, 0.18);
        const spd = rand(1.6, 5.2);
        bursts.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.3,
          r: rand(1.5, 3.0),
          life: 0,
          maxLife: rand(44, 76),
          color: cols[i % cols.length]
        });
      }
    }

    function launchFireworks(salvos) {
      for (let i = 0; i < salvos; i++) {
        setTimeout(() => {
          spawnBurst(rand(w * 0.18, w * 0.82), rand(h * 0.15, h * 0.48), 44);
        }, i * 320);
      }
    }

    function spawnSparklerAt(x, y, n) {
      const cols = ["#fffbeb", "#fef08a", "#fbbf24", "#f59e0b", "#fb7185"];
      for (let i = 0; i < n; i++) {
        const ang = rand(0, Math.PI * 2);
        const spd = rand(1.2, 5.8);
        bursts.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          r: rand(1.1, 2.3),
          life: 0,
          maxLife: rand(18, 36),
          color: pick(cols)
        });
      }
    }

    function stopEffect() {
      activeEffect = null;
      particles = [];
      rings = [];
      if (fireworkInterval) { clearInterval(fireworkInterval); fireworkInterval = null; }
    }

    function startEffect(name) {
      stopEffect();
      activeEffect = name;
      t = 0;

      if (name === "golden-snowfall") {
        for (let i = 0; i < 65; i++) {
          particles.push({ x: rand(0, w), y: rand(-h, h), r: rand(2, 6), vy: rand(0.7, 2.1), vx: rand(-0.6, 0.6), ph: rand(0, 6.28), gold: Math.random() < 0.55 });
        }
      } else if (name === "cinema-bokeh" || name === "candlelight-glow") {
        const cols = name === "cinema-bokeh"
          ? ["rgba(253,224,71,0.22)", "rgba(245,158,11,0.18)", "rgba(255,251,235,0.16)"]
          : ["rgba(251,191,36,0.24)", "rgba(249,115,22,0.18)", "rgba(254,243,199,0.2)"];
        for (let i = 0; i < 28; i++) {
          particles.push({ x: rand(0, w), y: rand(0, h), r: rand(18, 52), vy: rand(-0.5, -0.15), vx: rand(-0.2, 0.2), col: pick(cols), ph: rand(0, 6.28) });
        }
      } else if (name === "crimson-petals" || name === "autumn-gold-leaves") {
        const cols = name === "crimson-petals"
          ? ["#e11d48", "#be123c", "#fb7185", "#9f1239"]
          : ["#f59e0b", "#d97706", "#fbbf24", "#ea580c"];
        for (let i = 0; i < 42; i++) {
          particles.push({ x: rand(-60, w + 60), y: rand(-h, 0), rx: rand(6, 12), ry: rand(3.5, 6.5), vx: rand(0.5, 1.5), vy: rand(1.1, 2.4), ang: rand(0, 6.28), rot: rand(-0.05, 0.05), col: pick(cols) });
        }
      } else if (name === "fireplace-embers" || name === "cocoa-sparkles") {
        const cols = name === "fireplace-embers"
          ? ["#fb923c", "#f59e0b", "#fde047", "#ef4444"]
          : ["#fde68a", "#fed7aa", "#fbbf24", "#fffbeb"];
        for (let i = 0; i < 65; i++) {
          particles.push({ x: rand(0, w), y: rand(h * 0.4, h + 120), r: rand(1.4, 3.8), vy: rand(-2.8, -0.9), vx: rand(-0.7, 0.7), ph: rand(0, 6.28), col: pick(cols) });
        }
      } else if (name === "shooting-stars" || name === "compass-stars") {
        for (let i = 0; i < 16; i++) {
          particles.push({ x: rand(w * 0.1, w * 1.2), y: rand(-200, h * 0.45), len: rand(60, 140), spd: rand(7, 13), delay: rand(0, 140), life: 0 });
        }
      } else if (name === "crystal-prism" || name === "northern-frost-bloom" || name === "spotlight-glamour") {
        for (let i = 0; i < 46; i++) {
          particles.push({ x: rand(0, w), y: rand(0, h), r: rand(4, 16), ph: rand(0, 6.28), sp: rand(0.03, 0.08), col: pick(["#e0f2fe", "#fde68a", "#5eead4", "#ffffff"]) });
        }
      } else if (name === "ruby-hearts-gold") {
        for (let i = 0; i < 36; i++) {
          particles.push({ x: rand(0, w), y: rand(h * 0.2, h + 180), sz: rand(6, 13), vy: rand(-1.9, -0.7), vx: rand(-0.4, 0.4), ph: rand(0, 6.28), col: pick(["#f43f5e", "#e11d48", "#fbbf24", "#fda4af"]) });
        }
      } else if (name === "fireflies-emerald") {
        for (let i = 0; i < 48; i++) {
          particles.push({ x: rand(0, w), y: rand(0, h), r: rand(2.2, 4.8), vx: rand(-0.7, 0.7), vy: rand(-0.6, 0.6), ph: rand(0, 6.28), col: pick(["#34d399", "#5eead4", "#fde047"]) });
        }
      } else if (name === "warm-steam-gold" || name === "champagne-bubbles") {
        for (let i = 0; i < 58; i++) {
          particles.push({ x: rand(0, w), y: rand(0, h + 120), r: name === "champagne-bubbles" ? rand(2, 6.5) : rand(8, 22), vy: name === "champagne-bubbles" ? rand(-2.8, -1.1) : rand(-1.2, -0.4), ph: rand(0, 6.28) });
        }
      } else if (name === "blizzard-swirl" || name === "genie-magic-swirl") {
        for (let i = 0; i < 75; i++) {
          particles.push({ ang: rand(0, Math.PI * 2), dist: rand(40, Math.max(w, h) * 0.58), spd: rand(0.012, 0.032), r: rand(1.6, 4.2), col: name === "genie-magic-swirl" ? pick(["#5eead4", "#fde047", "#38bdf8"]) : "#f0fdfa" });
        }
      } else if (name === "confetti-ribbon" || name === "christmas-glitter") {
        const cols = name === "christmas-glitter"
          ? ["#e11d48", "#10b981", "#fbbf24", "#fde68a", "#ffffff"]
          : ["#fde047", "#34d399", "#38bdf8", "#fb7185", "#f8fafc"];
        for (let i = 0; i < 72; i++) {
          particles.push({ x: rand(0, w), y: rand(-h, 0), cw: rand(5, 11), ch: rand(3, 6), vy: rand(1.6, 3.8), vx: rand(-0.9, 0.9), ang: rand(0, 6.28), rot: rand(-0.12, 0.12), col: pick(cols) });
        }
      } else if (name === "sky-lanterns") {
        for (let i = 0; i < 20; i++) {
          particles.push({ x: rand(w * 0.05, w * 0.95), y: rand(h * 0.25, h + 220), s: rand(0.65, 1.35), vy: rand(-1.1, -0.45), ph: rand(0, 6.28) });
        }
      } else if (name === "city-rain-lights") {
        for (let i = 0; i < 85; i++) {
          particles.push({ x: rand(0, w), y: rand(0, h), len: rand(14, 34), vy: rand(7, 13), col: pick(["rgba(186,230,253,0.34)", "rgba(253,224,71,0.28)", "rgba(94,234,212,0.28)"]) });
        }
      } else if (name === "velvet-aura" || name === "countdown-rings") {
        for (let i = 0; i < 6; i++) {
          rings.push({ r: i * 95, maxR: Math.max(w, h) * 0.65, col: name === "velvet-aura" ? "#fb7185" : "#fde047" });
        }
      } else if (name === "hourglass-sands") {
        for (let i = 0; i < 90; i++) {
          particles.push({ x: rand(0, w), y: rand(-200, h), r: rand(1.2, 2.8), vy: rand(1.1, 2.8), col: pick(["#fde68a", "#fbbf24", "#fef3c7"]) });
        }
      } else if (name === "pre-midnight-sparklers") {
        spawnSparklerAt(w * 0.16, h * 0.35, 22);
        spawnSparklerAt(w * 0.84, h * 0.35, 22);
      } else if (name === "grand-newyear-fireworks") {
        launchFireworks(4);
        fireworkInterval = setInterval(() => {
          spawnBurst(rand(w * 0.15, w * 0.85), rand(h * 0.14, h * 0.52), 46);
        }, 1250);
      }
    }

    function drawHeart(x, y, sz, col) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, y + sz * 0.6);
      ctx.bezierCurveTo(x - sz, y - sz * 0.1, x - sz * 0.8, y - sz, x, y - sz * 0.35);
      ctx.bezierCurveTo(x + sz * 0.8, y - sz, x + sz, y - sz * 0.1, x, y + sz * 0.6);
      ctx.fill();
    }

    function drawFourStar(x, y, r, col, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.25;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
        else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function animate() {
      t += 0.02;
      ctx.clearRect(0, 0, w, h);

      /* --- Active Daily Effect Rendering --- */
      if (activeEffect === "golden-snowfall") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t * 1.6 + p.ph) * 0.55;
          if (p.y > h + 14) { p.y = -14; p.x = rand(0, w); }
          if (p.gold) drawFourStar(p.x, p.y, p.r * 1.4, "#fde68a", 0.75);
          else {
            ctx.fillStyle = "rgba(240,253,250,0.72)";
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2); ctx.fill();
          }
        });
      } else if (activeEffect === "aurora-curtain") {
        for (let b = 0; b < 3; b++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          for (let x = 0; x <= w + 40; x += 40) {
            const y = h * (0.18 + b * 0.11) + Math.sin(x * 0.003 + t * (1.2 - b * 0.3) + b * 2) * 55;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, 0);
          ctx.closePath();
          const g = ctx.createLinearGradient(0, 0, 0, h * 0.45);
          g.addColorStop(0, "transparent");
          g.addColorStop(0.5, b === 0 ? "rgba(52,211,153,0.16)" : b === 1 ? "rgba(56,189,248,0.14)" : "rgba(253,224,71,0.1)");
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.fill();
        }
      } else if (activeEffect === "cinema-bokeh" || activeEffect === "candlelight-glow") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t + p.ph) * 0.25;
          if (p.y < -p.r * 2) { p.y = h + p.r; p.x = rand(0, w); }
          const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
          g.addColorStop(0, p.col);
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
      } else if (activeEffect === "crimson-petals" || activeEffect === "autumn-gold-leaves") {
        particles.forEach((p) => {
          p.x += p.vx + Math.sin(t * 1.5 + p.ang) * 0.8;
          p.y += p.vy;
          p.ang += p.rot;
          if (p.y > h + 20) { p.y = -20; p.x = rand(-40, w); }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.ang);
          ctx.fillStyle = p.col;
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      } else if (activeEffect === "fireplace-embers" || activeEffect === "cocoa-sparkles") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t * 2.5 + p.ph) * 0.65;
          if (p.y < -10) { p.y = h + rand(10, 60); p.x = rand(0, w); }
          ctx.fillStyle = p.col;
          ctx.globalAlpha = Math.max(0.15, Math.min(0.95, p.y / h));
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      } else if (activeEffect === "shooting-stars" || activeEffect === "compass-stars") {
        particles.forEach((p) => {
          if (p.delay > 0) { p.delay--; return; }
          p.x -= p.spd;
          p.y += p.spd * 0.52;
          const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.len, p.y - p.len * 0.52);
          grad.addColorStop(0, "rgba(255,251,235,0.92)");
          grad.addColorStop(0.35, "rgba(253,224,71,0.5)");
          grad.addColorStop(1, "transparent");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.len, p.y - p.len * 0.52);
          ctx.stroke();
          if (p.x < -150 || p.y > h + 150) {
            p.x = rand(w * 0.2, w * 1.25);
            p.y = rand(-120, h * 0.3);
            p.delay = rand(20, 95);
          }
        });
      } else if (activeEffect === "crystal-prism" || activeEffect === "northern-frost-bloom" || activeEffect === "spotlight-glamour") {
        particles.forEach((p) => {
          const a = Math.max(0, Math.sin(t * 45 * p.sp + p.ph));
          drawFourStar(p.x, p.y, p.r * (0.5 + a * 0.7), p.col, a * 0.85);
        });
      } else if (activeEffect === "ruby-hearts-gold") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t * 1.8 + p.ph) * 0.5;
          if (p.y < -25) { p.y = h + 25; p.x = rand(0, w); }
          ctx.globalAlpha = 0.78;
          drawHeart(p.x, p.y, p.sz, p.col);
        });
        ctx.globalAlpha = 1;
      } else if (activeEffect === "fireflies-emerald") {
        particles.forEach((p) => {
          p.x += p.vx + Math.sin(t + p.ph) * 0.4;
          p.y += p.vy + Math.cos(t * 0.9 + p.ph) * 0.4;
          if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
          const a = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 3 + p.ph));
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r * 3.8);
          g.addColorStop(0, p.col);
          g.addColorStop(1, "transparent");
          ctx.globalAlpha = a;
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      } else if (activeEffect === "warm-steam-gold" || activeEffect === "champagne-bubbles") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += Math.sin(t * 2 + p.ph) * 0.45;
          if (p.y < -30) { p.y = h + 20; p.x = rand(0, w); }
          ctx.strokeStyle = activeEffect === "champagne-bubbles" ? "rgba(253,230,138,0.62)" : "rgba(253,230,138,0.22)";
          ctx.lineWidth = activeEffect === "champagne-bubbles" ? 1.2 : 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
        });
      } else if (activeEffect === "sunbeams-summer" || activeEffect === "solstice-eclipse") {
        ctx.save();
        ctx.translate(w / 2, activeEffect === "sunbeams-summer" ? -40 : h * 0.35);
        for (let r = 0; r < 12; r++) {
          ctx.rotate(Math.PI / 6);
          const g = ctx.createLinearGradient(0, 0, 0, Math.max(w, h) * 0.85);
          g.addColorStop(0, "rgba(253, 224, 71, 0.13)");
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          const sweep = 0.08 + 0.03 * Math.sin(t * 1.4 + r);
          ctx.lineTo(-Math.sin(sweep) * h, h);
          ctx.lineTo(Math.sin(sweep) * h, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (activeEffect === "blizzard-swirl" || activeEffect === "genie-magic-swirl") {
        const cx = w / 2, cy = h / 2;
        particles.forEach((p) => {
          p.ang += p.spd;
          const x = cx + Math.cos(p.ang) * p.dist;
          const y = cy + Math.sin(p.ang) * p.dist * 0.72;
          ctx.fillStyle = p.col;
          ctx.globalAlpha = 0.72;
          ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      } else if (activeEffect === "confetti-ribbon" || activeEffect === "christmas-glitter") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t * 2 + p.ang) * 0.6;
          p.ang += p.rot;
          if (p.y > h + 20) { p.y = -20; p.x = rand(0, w); }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.ang);
          ctx.fillStyle = p.col;
          ctx.fillRect(-p.cw / 2, -p.ch / 2, p.cw, p.ch);
          ctx.restore();
        });
      } else if (activeEffect === "sky-lanterns") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += Math.sin(t + p.ph) * 0.45;
          if (p.y < -50) { p.y = h + 40; p.x = rand(w * 0.08, w * 0.92); }
          const r = 20 * p.s;
          const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r * 1.9);
          g.addColorStop(0, "rgba(254, 240, 138, 0.85)");
          g.addColorStop(0.4, "rgba(245, 158, 11, 0.35)");
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(251, 146, 60, 0.85)";
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(p.x - 8 * p.s, p.y - 11 * p.s, 16 * p.s, 22 * p.s, 4) : ctx.rect(p.x - 8 * p.s, p.y - 11 * p.s, 16 * p.s, 22 * p.s);
          ctx.fill();
        });
      } else if (activeEffect === "city-rain-lights") {
        particles.forEach((p) => {
          p.y += p.vy;
          p.x -= p.vy * 0.12;
          if (p.y > h + 30) { p.y = -30; p.x = rand(0, w + 80); }
          ctx.strokeStyle = p.col;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.len * 0.12, p.y + p.len);
          ctx.stroke();
        });
      } else if (activeEffect === "velvet-aura" || activeEffect === "countdown-rings") {
        const cx = w / 2, cy = h / 2;
        rings.forEach((rg) => {
          rg.r += 1.6;
          if (rg.r > rg.maxR) rg.r = 10;
          const a = Math.max(0, 1 - rg.r / rg.maxR) * 0.32;
          ctx.strokeStyle = rg.col;
          ctx.globalAlpha = a;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, rg.r, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.globalAlpha = 1;
      } else if (activeEffect === "ferris-lights") {
        const cx = w / 2, cy = h / 2, rad = Math.min(w, h) * 0.42;
        ctx.strokeStyle = "rgba(253, 230, 138, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 18; k++) {
          const a = t * 0.35 + (k * Math.PI * 2) / 18;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          const col = k % 3 === 0 ? "#fde047" : (k % 3 === 1 ? "#38bdf8" : "#fb7185");
          const g = ctx.createRadialGradient(x, y, 1, x, y, 16);
          g.addColorStop(0, col);
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
        }
      } else if (activeEffect === "hourglass-sands") {
        particles.forEach((p) => {
          p.y += p.vy;
          if (p.y > h + 10) { p.y = -10; p.x = rand(0, w); }
          ctx.fillStyle = p.col;
          ctx.globalAlpha = 0.72;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      } else if (activeEffect === "pre-midnight-sparklers") {
        if (Math.random() < 0.45) {
          spawnSparklerAt(w * 0.12, h * 0.25, 3);
          spawnSparklerAt(w * 0.88, h * 0.25, 3);
        }
      }

      /* --- One-shot Bursts & Sparklers --- */
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.065;
        b.vx *= 0.982;
        b.life++;
        const op = Math.max(0, 1 - b.life / b.maxLife);
        ctx.globalAlpha = op;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        if (b.life >= b.maxLife) bursts.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(animate);
    }
    animate();

    return { startEffect, stopEffect, spawnBurst, launchFireworks, spawnSparklerAt };
  }

  window.createEffectsEngine = createEffectsEngine;
})();
