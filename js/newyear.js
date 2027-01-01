/* BingAn PCs — newyear.js
   Live user-local countdown to Jan 1 + tasteful celebratory fireworks canvas.
   Respects prefers-reduced-motion, document visibility, and user pause toggle. */
(() => {
  const isZh = window.location.pathname.startsWith("/zh/");
  const banner = document.querySelector(".newyear-banner");
  const countdownEl = document.getElementById("ny-countdown");
  const celebrateEl = document.getElementById("ny-celebrate");
  const kickerEl = document.getElementById("ny-kicker");
  const yearEl = document.getElementById("ny-year");
  const daysEl = document.getElementById("ny-days");
  const hoursEl = document.getElementById("ny-hours");
  const minsEl = document.getElementById("ny-mins");
  const secsEl = document.getElementById("ny-secs");
  const motionBtn = document.getElementById("ny-motion");

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  let celebrated = false;
  function updateCountdown() {
    if (!banner || !countdownEl) return;
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();

    // In January, celebrate the current year. In December, count down to next year.
    if (month === 0) {
      if (kickerEl) kickerEl.hidden = true;
      countdownEl.hidden = true;
      if (celebrateEl) {
        const strong = celebrateEl.querySelector("strong");
        if (strong) strong.textContent = isZh ? `${year} 新年快乐！` : `Happy New Year ${year}!`;
        celebrateEl.hidden = false;
      }
      if (!celebrated) {
        celebrated = true;
        launchBurst(true);
      }
      return;
    }

    const targetYear = month === 11 ? year + 1 : year + 1;
    const target = new Date(targetYear, 0, 1, 0, 0, 0, 0);
    const diffMs = target.getTime() - now.getTime();
    if (yearEl) yearEl.textContent = String(targetYear);

    if (diffMs <= 0) {
      if (kickerEl) kickerEl.hidden = true;
      countdownEl.hidden = true;
      if (celebrateEl) {
        const strong = celebrateEl.querySelector("strong");
        if (strong) strong.textContent = isZh ? `${targetYear} 新年快乐！` : `Happy New Year ${targetYear}!`;
        celebrateEl.hidden = false;
      }
      if (!celebrated) {
        celebrated = true;
        launchBurst(true);
      }
      return;
    }

    if (kickerEl) kickerEl.hidden = false;
    countdownEl.hidden = false;
    if (celebrateEl) celebrateEl.hidden = true;

    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (daysEl) daysEl.textContent = pad(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minsEl) minsEl.textContent = pad(mins);
    if (secsEl) secsEl.textContent = pad(secs);
  }

  // Celebratory fireworks canvas
  const canvas = document.createElement("canvas");
  canvas.className = "newyear-fireworks";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");

  const PALETTES = [
    ["#f5d061", "#fff3c4", "#f59e0b"], // Champagne gold
    ["#f5d061", "#fb7185", "#ffe4e6"], // Gold + rose
    ["#fff3c4", "#60a5fa", "#93c5fd"], // Champagne + sapphire
    ["#f59e0b", "#fde68a", "#ffffff"], // Warm amber + starlight
  ];

  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let rockets = [];
  let sparks = [];
  let rafId = null;
  let lastTs = 0;
  let nextLaunchAt = 0;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = "bingan-newyear-motion";
  let running = !reducedMotion.matches;
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved === "play" || saved === "pause") running = saved === "play";
  } catch {
    // sessionStorage optional
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(vw * dpr));
    canvas.height = Math.max(1, Math.floor(vh * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSparkBurst(x, y, palette, count) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = 55 + Math.random() * 145;
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life: 0,
        ttl: 1.05 + Math.random() * 0.7,
        color: palette[Math.floor(Math.random() * palette.length)],
        size: 1.9 + Math.random() * 2.1,
      });
    }
  }

  function launchRocket(forceCenter = false) {
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const x = forceCenter
      ? vw * (0.35 + Math.random() * 0.3)
      : vw * (0.12 + Math.random() * 0.76);
    const targetY = vh * (0.12 + Math.random() * 0.36);
    rockets.push({
      x,
      y: vh + 8,
      px: x,
      py: vh + 8,
      vx: (Math.random() - 0.5) * 32,
      vy: -(290 + Math.random() * 130),
      targetY,
      palette,
      count: vw < 640 ? 40 : 54,
    });
  }

  function launchBurst(extra = false) {
    if (!ctx || !running) return;
    if (vw === 0 || vh === 0) resize();
    const qty = extra ? 3 : 2;
    for (let i = 0; i < qty; i += 1) {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const bx = vw * (0.18 + i * 0.32 + (Math.random() - 0.5) * 0.14);
      const by = vh * (0.14 + Math.random() * 0.28);
      spawnSparkBurst(bx, by, palette, vw < 640 ? 42 : 56);
    }
  }

  function drawFrame(ts) {
    if (!ctx || !running || document.hidden) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    ctx.clearRect(0, 0, vw, vh);

    if (ts >= nextLaunchAt && rockets.length + (sparks.length > 90 ? 1 : 0) < 3) {
      launchRocket();
      nextLaunchAt = ts + 1650 + Math.random() * 750;
    }

    // Update rockets
    const aliveRockets = [];
    for (const r of rockets) {
      r.px = r.x;
      r.py = r.y;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 120 * dt;
      if (r.y <= r.targetY || r.vy >= -25) {
        spawnSparkBurst(r.x, r.y, r.palette, r.count);
      } else {
        ctx.strokeStyle = "rgba(255, 243, 196, 0.78)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        aliveRockets.push(r);
      }
    }
    rockets = aliveRockets;

    // Update sparks
    const aliveSparks = [];
    for (const s of sparks) {
      s.life += dt;
      if (s.life >= s.ttl) continue;
      s.px = s.x;
      s.py = s.y;
      s.vx *= Math.pow(0.28, dt);
      s.vy = s.vy * Math.pow(0.32, dt) + 92 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const alpha = Math.max(0, 1 - s.life / s.ttl);
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.px, s.py);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.68, 0, Math.PI * 2);
      ctx.fill();
      aliveSparks.push(s);
    }
    ctx.globalAlpha = 1;
    sparks = aliveSparks;

    rafId = window.requestAnimationFrame(drawFrame);
  }

  function syncButton() {
    if (!motionBtn) return;
    motionBtn.textContent = isZh ? (running ? "暂停烟花" : "播放烟花") : (running ? "Pause fireworks" : "Play fireworks");
    motionBtn.setAttribute("aria-pressed", running ? "false" : "true");
  }

  function startLoop() {
    if (!ctx || !running || document.hidden || rafId !== null) return;
    lastTs = 0;
    nextLaunchAt = performance.now() + 900;
    rafId = window.requestAnimationFrame(drawFrame);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx) ctx.clearRect(0, 0, vw, vh);
    rockets = [];
    sparks = [];
  }

  if (motionBtn) {
    motionBtn.addEventListener("click", () => {
      running = !running;
      try {
        sessionStorage.setItem(storageKey, running ? "play" : "pause");
      } catch {
        // ignore storage errors
      }
      syncButton();
      if (running) {
        launchBurst(false);
        startLoop();
      } else {
        stopLoop();
      }
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (running) {
      startLoop();
    }
  });

  window.addEventListener("resize", resize);
  resize();
  syncButton();
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  if (running) {
    // Immediate tasteful opening burst so visitors see the festive sky right away
    launchBurst(false);
    startLoop();
  }
})();
