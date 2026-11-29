(() => {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const landscape = document.createElement("div");
  landscape.className = "christmas-landscape";
  landscape.innerHTML = `
    <div class="christmas-trees" aria-hidden="true">
      <span class="christmas-tree"></span>
      <span class="christmas-tree"></span>
      <span class="christmas-tree"></span>
    </div>
    <div class="christmas-snowman" aria-hidden="true">
      <span class="christmas-snowman__head"></span>
    </div>
  `;
  hero.append(landscape);

  const canvas = document.createElement("canvas");
  const paint = canvas.getContext("2d");
  if (!paint) return;
  canvas.className = "christmas-weather";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "christmas-motion";
  landscape.append(toggle);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const motionKey = "bingan-winter-motion";
  const saved = sessionStorage.getItem(motionKey);
  let running = saved ? saved === "play" : !reducedMotion.matches;
  let frame;
  let previous;
  let elapsed = 0;
  let width;
  let height;
  let snow = [];
  let flakes = [];
  let bankFill;

  const snowSegment = 22;
  const random = (min, max) => min + Math.random() * (max - min);

  // The profile includes taller banks in the corners and a shallow layer across the middle.
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    paint.setTransform(scale, 0, 0, scale, 0, 0);
    const segments = Math.ceil(width / snowSegment) + 1;
    const oldSnow = snow;
    snow = Array.from({ length: segments }, (_, index) => {
      const position = index / (segments - 1);
      return oldSnow[Math.round(position * (oldSnow.length - 1))] ?? 0;
    });
    flakes = Array.from({ length: Math.min(145, Math.max(58, Math.round(width / 10))) }, () => makeFlake(true));
    bankFill = paint.createLinearGradient(0, height - 32, 0, height);
    bankFill.addColorStop(0, "rgba(241, 250, 255, .91)");
    bankFill.addColorStop(1, "rgba(174, 211, 230, .66)");
    draw();
  }

  function makeFlake(initial = false) {
    const size = random(0.8, 3);
    return {
      x: random(0, width),
      y: initial ? random(0, height) : random(-75, -5),
      size,
      speed: random(27, 52) + size * 19,
      opacity: random(0.2, 0.66),
      phase: random(0, Math.PI * 2),
    };
  }

  function bankHeight(index) {
    const position = index / (snow.length - 1);
    const edge = 1 - Math.min(position, 1 - position) * 2;
    return 2 + (0.55 + 0.45 * Math.cos(position * 26)) * edge ** 5 * 10 + snow[index];
  }

  function advance(step) {
    for (const flake of flakes) {
      flake.y += flake.speed * step;
      flake.x += (8 + Math.sin(elapsed * 1.25 + flake.phase) * 21) * step;
      if (flake.x < -4) flake.x = width + 4;
      if (flake.x > width + 4) flake.x = -4;

      const index = Math.min(snow.length - 1, Math.max(0, Math.round(flake.x / snowSegment)));
      if (flake.y < height - bankHeight(index)) continue;

      for (let neighbor = Math.max(0, index - 1); neighbor <= Math.min(snow.length - 1, index + 1); neighbor++) {
        const position = neighbor / (snow.length - 1);
        const edge = Math.abs(position - 0.5) * 2;
        const limit = 5 + edge ** 4 * 16;
        const deposit = flake.size * (neighbor === index ? 0.47 : 0.16);
        snow[neighbor] = Math.min(limit, snow[neighbor] + deposit);
      }
      Object.assign(flake, makeFlake());
    }
  }

  function draw() {
    paint.clearRect(0, 0, width, height);
    if (running) {
      drawFlyby();
      for (const flake of flakes) {
        paint.fillStyle = `rgba(236, 247, 255, ${flake.opacity})`;
        paint.beginPath();
        paint.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
        paint.fill();
      }
    }

    paint.fillStyle = bankFill;
    paint.beginPath();
    paint.moveTo(0, height - bankHeight(0));
    for (let index = 1; index < snow.length; index++) {
      const x = index * snowSegment;
      paint.quadraticCurveTo(x - snowSegment, height - bankHeight(index - 1),
        x - snowSegment / 2, height - (bankHeight(index - 1) + bankHeight(index)) / 2);
    }
    paint.lineTo(snow.length * snowSegment, height - bankHeight(snow.length - 1));
    paint.lineTo(snow.length * snowSegment, height);
    paint.lineTo(0, height);
    paint.fill();
  }

  const deerBody = new Path2D("M1 19 Q-5 15 -2 12 L6 15 Q13 11 27 14 L34 5 L35 1 L39 5 L47 7 Q51 10 45 12 L39 12 L34 22 Q24 28 7 24 Z");
  const antlers = new Path2D("M36 5 L32 -3 L35 -8 M33 -2 L28 -5 M38 5 L42 -3 L42 -7 M42 -3 L47 -6");
  const sleigh = new Path2D("M0 14 L14 15 L18 3 L27 3 L29 15 L42 13 Q45 12 46 7 L50 7 Q51 19 43 23 L7 23 Z");
  const runner = new Path2D("M4 28 H43 Q51 28 52 22 M12 22 L10 28 M35 22 L37 28");

  function drawFlyby() {
    const delay = 9;
    const interval = 55;
    const duration = 6.5;
    if (elapsed < delay) return;
    const progress = ((elapsed - delay) % interval) / duration;
    if (progress >= 1) return;

    const trainWidth = 213;
    const scale = width < 600 ? 0.69 : 0.9;
    const x = (width + trainWidth * scale) * progress - trainWidth * scale;
    const y = Math.min(height * 0.27, 210) - 36 * Math.sin(progress * Math.PI);
    paint.save();
    paint.translate(x, y);
    paint.scale(scale, scale);
    paint.globalAlpha = 0.86;
    paint.lineCap = "round";
    paint.lineJoin = "round";
    paint.strokeStyle = "#f3cb83";
    paint.lineWidth = 1;
    paint.beginPath();
    paint.moveTo(46, 15);
    paint.quadraticCurveTo(110, 23, 185, 15);
    paint.stroke();

    paint.fillStyle = "#be535d";
    paint.fill(sleigh);
    paint.strokeStyle = "#f3cb83";
    paint.lineWidth = 2;
    paint.stroke(runner);
    paint.fillStyle = "#f1e9d6";
    paint.beginPath();
    paint.arc(24, 1, 5, 0, Math.PI * 2);
    paint.fill();

    for (let index = 0; index < 3; index++) {
      paint.save();
      const stride = Math.sin(elapsed * 9 + index);
      paint.translate(64 + index * 51, Math.cos(elapsed * 9 + index) * 2 - index * 2);
      paint.fillStyle = "#f3cb9e";
      paint.fill(deerBody);
      paint.strokeStyle = "#f3cb9e";
      paint.lineWidth = 1.7;
      paint.stroke(antlers);
      paint.beginPath();
      paint.moveTo(10, 22);
      paint.lineTo(6, 28);
      paint.lineTo(1 + stride * 5, 31);
      paint.moveTo(14, 23);
      paint.lineTo(18, 26);
      paint.lineTo(10 - stride * 5, 31);
      paint.moveTo(27, 22);
      paint.lineTo(37, 26);
      paint.lineTo(42 + stride * 6, 22);
      paint.moveTo(31, 21);
      paint.lineTo(38, 22);
      paint.lineTo(45 - stride * 5, 18);
      paint.stroke();
      paint.restore();
    }
    paint.restore();
  }

  function animate(time) {
    const step = previous === undefined ? 0 : Math.min((time - previous) / 1000, 0.05);
    previous = time;
    elapsed += step;
    advance(step);
    draw();
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    previous = undefined;
    toggle.textContent = running ? "Pause snow" : "Start snow";
    draw();
    if (running && !document.hidden) frame = requestAnimationFrame(animate);
  }

  toggle.addEventListener("click", () => {
    running = !running;
    sessionStorage.setItem(motionKey, running ? "play" : "pause");
    syncMotion();
  });
  reducedMotion.addEventListener("change", ({ matches }) => {
    running = !matches;
    sessionStorage.removeItem(motionKey);
    syncMotion();
  });
  document.addEventListener("visibilitychange", syncMotion);
  window.addEventListener("resize", resize);
  resize();
  syncMotion();
})();
