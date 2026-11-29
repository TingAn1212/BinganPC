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

  const deerBody = new Path2D("M8 15 Q2 15 0 9 Q5 10 10 12 C18 8 26 15 35 11 Q40 8 43 2 Q38 1 36 -4 Q41 -5 46 -2 Q50 -4 54 -1 L62 4 Q65 7 60 9 L52 8 Q48 11 46 18 C43 27 31 25 23 23 Q16 27 10 22 Q7 19 8 15 Z");
  const deerChest = new Path2D("M52 7 L60 8 Q55 9 52 8 Q48 11 46 18 Q43 24 37 24 Q41 20 42 15 Q45 9 52 7 Z");
  const antlers = new Path2D("M49 -2 Q44 -8 44 -16 M45 -9 Q39 -10 38 -15 M44 -13 L48 -17 M51 -2 Q54 -8 53 -17 M53 -9 Q59 -11 60 -16 M53 -13 L50 -17");
  const deerCollar = new Path2D("M42 5 Q43 10 49 12");
  const hindLeg = new Path2D("M0 0 L-5 8 L0 17 L3 17");
  const foreLeg = new Path2D("M0 0 L4 9 L1 18 L4 18");
  const sleigh = new Path2D("M0 14 L14 15 L18 3 L27 3 L29 15 L42 13 Q45 12 46 7 L50 7 Q51 19 43 23 L7 23 Z");
  const runner = new Path2D("M4 28 H43 Q51 28 52 22 M12 22 L10 28 M35 22 L37 28");

  function drawLeg(path, x, y, angle, color) {
    paint.save();
    paint.translate(x, y);
    paint.rotate(angle);
    paint.strokeStyle = "#493125";
    paint.lineWidth = 4.4;
    paint.stroke(path);
    paint.strokeStyle = color;
    paint.lineWidth = 2.6;
    paint.stroke(path);
    paint.restore();
  }

  function drawDeer(x, y, phase, lead) {
    const reach = Math.sin(phase);
    const gather = Math.cos(phase);
    paint.save();
    paint.translate(x, y);
    drawLeg(hindLeg, 20, 20, -0.3 + reach * 0.75, "#a66d49");
    drawLeg(foreLeg, 40, 18, -0.25 + gather * 0.8, "#a66d49");
    drawLeg(hindLeg, 15, 21, 0.3 - reach * 0.75, "#d79c69");
    drawLeg(foreLeg, 37, 21, -0.25 - gather * 0.8, "#d79c69");

    paint.strokeStyle = "#493125";
    paint.lineWidth = 3.5;
    paint.stroke(antlers);
    paint.strokeStyle = "#f3d5a9";
    paint.lineWidth = 1.8;
    paint.stroke(antlers);
    paint.strokeStyle = "#493125";
    paint.lineWidth = 2.2;
    paint.stroke(deerBody);
    paint.fillStyle = "#d79c69";
    paint.fill(deerBody);
    paint.fillStyle = "#f3cb9e";
    paint.fill(deerChest);
    paint.strokeStyle = "#a83240";
    paint.lineWidth = 2.5;
    paint.stroke(deerCollar);
    paint.fillStyle = "#ffd97c";
    paint.fillRect(46, 11, 3, 3);
    paint.fillStyle = "#38251e";
    paint.fillRect(53, 1, 2, 2);
    paint.fillStyle = lead ? "#ff5261" : "#493125";
    paint.beginPath();
    paint.arc(62, 5, lead ? 3.3 : 2.2, 0, Math.PI * 2);
    paint.fill();
    paint.restore();
  }

  function drawFlyby() {
    const delay = 9;
    const interval = 55;
    const duration = 6.5;
    if (elapsed < delay) return;
    const progress = ((elapsed - delay) % interval) / duration;
    if (progress >= 1) return;

    const team = Array.from({ length: 3 }, (_, index) => {
      const phase = elapsed * 9 + index * 0.95;
      return { x: 68 + index * 72, y: Math.cos(phase) * 3 - index * 3, phase };
    });
    const trainWidth = 280;
    const scale = width < 600 ? 0.76 : 1;
    const x = (width + trainWidth * scale) * progress - trainWidth * scale;
    const y = (width < 600 ? 99 : 103) - 6 * Math.sin(progress * Math.PI);
    paint.save();
    paint.translate(x, y);
    paint.scale(scale, scale);
    paint.lineCap = "round";
    paint.lineJoin = "round";
    paint.strokeStyle = "#f3cb83";
    paint.lineWidth = 1;
    paint.beginPath();
    paint.moveTo(46, 15);
    for (const deer of team) paint.lineTo(deer.x + 46, deer.y + 11);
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

    team.forEach(({ x, y, phase }, index) => drawDeer(x, y, phase, index === team.length - 1));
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
