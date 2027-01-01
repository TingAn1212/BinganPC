(() => {
  const isZh = window.location.pathname.startsWith("/zh/");
  for (const image of document.querySelectorAll(".brand > img, .hero-mark > img")) {
    const logo = document.createElement("span");
    logo.className = "christmas-logo";
    const hat = document.createElement("span");
    hat.className = "christmas-logo-hat";
    hat.setAttribute("aria-hidden", "true");
    image.replaceWith(logo);
    logo.append(image, hat);
  }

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
  const greeting = hero.querySelector(".christmas-greeting");
  (greeting ?? landscape).append(toggle);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const motionKey = "bingan-winter-motion";
  let running = !reducedMotion.matches;
  try {
    const saved = sessionStorage.getItem(motionKey);
    if (saved === "play" || saved === "pause") running = saved === "play";
  } catch {
    // The control still works when browser storage is unavailable.
  }
  let frame;
  let previous;
  let elapsed = 0;
  let width;
  let height;
  let snow = [];
  let flakes = [];
  let bankFill;

  const snowSegment = 22;
  const snowLayers = [
    { radius: [0.55, 1.3], speed: [18, 34], opacity: [0.26, 0.55], wind: 0.55 },
    { radius: [1.15, 2.5], speed: [35, 60], opacity: [0.38, 0.73], wind: 1 },
    { radius: [2.6, 4.7], speed: [45, 78], opacity: [0.27, 0.53], wind: 1.4 },
  ];
  const random = (min, max) => min + Math.random() * (max - min);

  function snowSprite(softness) {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const context = sprite.getContext("2d");
    const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "#fff");
    glow.addColorStop(softness, "#eefaff");
    glow.addColorStop(1, "#b5dfff00");
    context.fillStyle = glow;
    context.fillRect(0, 0, 32, 32);
    return sprite;
  }

  const snowSprites = [snowSprite(0.78), snowSprite(0.56), snowSprite(0.2)];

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
    const count = Math.min(190, Math.max(62, Math.round(width * height / 5700)));
    const layerCounts = [Math.round(count * 0.57), Math.round(count * 0.35)];
    layerCounts.push(count - layerCounts[0] - layerCounts[1]);
    flakes = layerCounts.flatMap((total, layer) =>
      Array.from({ length: total }, () => makeFlake(layer, true)));
    bankFill = paint.createLinearGradient(0, height - 27, 0, height);
    bankFill.addColorStop(0, "rgba(246, 253, 255, .96)");
    bankFill.addColorStop(0.65, "rgba(222, 240, 251, .88)");
    bankFill.addColorStop(1, "rgba(155, 199, 225, .82)");
    draw();
  }

  function makeFlake(layer, initial = false) {
    const profile = snowLayers[layer];
    const visibility = width <= 600 ? 1.35 : 1;
    return {
      layer,
      x: random(0, width),
      y: initial ? random(0, height) : random(-75, -5),
      radius: random(...profile.radius) * visibility,
      speed: random(...profile.speed),
      opacity: Math.min(1, random(...profile.opacity) * visibility),
      phase: random(0, Math.PI * 2),
    };
  }

  function bankHeight(index) {
    const position = index / (snow.length - 1);
    const edge = 1 - Math.min(position, 1 - position) * 2;
    return 2 + (0.65 + 0.35 * Math.cos(position * 24)) * edge ** 4 * 10 + snow[index];
  }

  function advance(step) {
    const wind = 12 + 17 * Math.sin(elapsed * 0.51) + 6 * Math.sin(elapsed * 1.24);
    for (const flake of flakes) {
      flake.y += flake.speed * step;
      const drift = wind + 14 * Math.sin(flake.y * 0.025 + flake.phase);
      flake.x += drift * snowLayers[flake.layer].wind * step;
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;

      const position = Math.max(0, Math.min(1, flake.x / width));
      const index = Math.round(position * (snow.length - 1));
      if (flake.y + flake.radius < height - bankHeight(index)) continue;

      for (let neighbor = Math.max(0, index - 1); neighbor <= Math.min(snow.length - 1, index + 1); neighbor++) {
        const position = neighbor / (snow.length - 1);
        const edge = Math.abs(position - 0.5) * 2;
        const limit = 5 + edge ** 4 * 13;
        const deposit = flake.radius * (neighbor === index ? 0.54 : 0.24);
        snow[neighbor] = Math.min(limit, snow[neighbor] + deposit);
      }
      Object.assign(flake, makeFlake(flake.layer));
    }
  }

  function draw() {
    paint.clearRect(0, 0, width, height);
    if (running) {
      for (const flake of flakes) {
        const { x, y, radius, opacity, layer } = flake;
        paint.globalAlpha = opacity;
        paint.drawImage(snowSprites[layer], x - radius, y - radius, radius * 2, radius * 2);
      }
      paint.globalAlpha = 1;
      drawFlyby();
    }

    paint.fillStyle = bankFill;
    paint.beginPath();
    paint.moveTo(0, height - bankHeight(0));
    const spacing = width / (snow.length - 1);
    for (let index = 1; index < snow.length; index++) {
      const x = index * spacing;
      paint.quadraticCurveTo(x - spacing, height - bankHeight(index - 1),
        x - spacing / 2, height - (bankHeight(index - 1) + bankHeight(index)) / 2);
    }
    const lastY = height - bankHeight(snow.length - 1);
    paint.quadraticCurveTo(width, lastY, width, lastY);
    paint.strokeStyle = "rgba(239, 250, 255, .85)";
    paint.lineWidth = 1;
    paint.stroke();
    paint.lineTo(width, height);
    paint.lineTo(0, height);
    paint.fill();
  }

  const deerBody = new Path2D("M8 15 Q2 15 0 9 Q5 10 10 12 C18 8 26 15 35 11 Q40 8 43 2 Q38 1 36 -4 Q41 -5 46 -2 Q50 -4 54 -1 L62 4 Q65 7 60 9 L52 8 Q48 11 46 18 C43 27 31 25 23 23 Q16 27 10 22 Q7 19 8 15 Z");
  const deerChest = new Path2D("M52 7 L60 8 Q55 9 52 8 Q48 11 46 18 Q43 24 37 24 Q41 20 42 15 Q45 9 52 7 Z");
  const antlers = new Path2D("M49 -2 Q44 -8 44 -16 M45 -9 Q39 -10 38 -15 M44 -13 L48 -17 M51 -2 Q54 -8 53 -17 M53 -9 Q59 -11 60 -16 M53 -13 L50 -17");
  const deerCollar = new Path2D("M42 5 Q43 10 49 12");
  const hindLeg = new Path2D("M0 0 L-5 8 L0 17 L3 17");
  const foreLeg = new Path2D("M0 0 L4 9 L1 18 L4 18");
  const sleigh = new Path2D("M2 7 Q14 6 22 15 Q38 18 49 10 Q52 8 51 4 Q58 3 58 9 Q58 20 49 24 Q30 27 10 24 Q6 23 2 7 Z");
  const sleighTrim = new Path2D("M7 13 Q17 18 24 19 Q41 22 52 13 M11 23 L10 29 M44 24 L46 29 M5 29 H48 Q56 29 59 23");
  const santaSack = new Path2D("M7 13 Q2 9 6 2 Q10 -5 15 -4 L13 -9 L23 -7 L20 -3 Q28 0 29 10 L24 17 Z");
  const santaCoat = new Path2D("M21 17 Q22 2 28 -2 Q36 -7 45 -2 Q50 1 52 13 L48 18 Z");
  const santaFace = new Path2D("M24 -19 Q24 -27 36 -27 Q48 -27 48 -19 L47 -11 Q46 -5 36 -5 Q26 -5 25 -11 Z");
  const santaBeard = new Path2D("M25 -18 Q26 -12 29 -12 Q36 -16 43 -12 Q46 -12 47 -18 Q51 -13 49 -8 Q50 -3 45 -2 Q43 2 39 1 Q36 5 32 1 Q27 2 26 -3 Q21 -4 23 -9 Q21 -13 25 -18 Z");
  const santaHat = new Path2D("M24 -23 Q25 -35 35 -36 Q46 -38 53 -29 L56 -23 Q51 -24 48 -27 L47 -22 Z");
  const santaMouth = new Path2D("M32 -8 Q36 -7 40 -8 Q39 -3.5 36 -3.5 Q33 -3.5 32 -8 Z");
  const santaMoustache = new Path2D("M36 -12 Q31 -13 28 -9 Q32 -7 36 -10 Q40 -7 44 -9 Q41 -13 36 -12 Z");
  const santaGlove = new Path2D("M-3 1 Q-5.3 -1 -5.5 -4 L-6.1 -6.8 Q-6.4 -8.3 -5.2 -8.5 Q-4.5 -8.7 -4 -7.4 L-3.6 -6.2 L-4 -10 Q-4.2 -11.5 -3 -11.6 Q-1.9 -11.7 -1.7 -10.1 L-1.3 -7.6 L-1.4 -11.5 Q-1.4 -13 0 -13 Q1.2 -13 1.2 -11.5 L1.2 -8 L1.6 -10.6 Q1.8 -12 3 -11.7 Q4.1 -11.5 3.9 -10 L3.4 -5.4 L5.2 -7 Q6.4 -8 7.2 -7 Q7.9 -6.1 7 -5.1 L4.4 -1.5 Q3 0.5 2 1 Z");

  function fillShape(path, color, outline) {
    paint.fillStyle = color;
    paint.fill(path);
    if (outline) {
      paint.strokeStyle = outline;
      paint.lineWidth = 1.3;
      paint.stroke(path);
    }
  }

  function dot(x, y, radius, color) {
    paint.fillStyle = color;
    paint.beginPath();
    paint.arc(x, y, radius, 0, Math.PI * 2);
    paint.fill();
  }

  function drawSanta(wave) {
    const red = "#e9464f";
    const shadow = "#6d2635";
    const fur = "#fff7e9";
    fillShape(santaSack, "#467f68", "#233e37");
    paint.strokeStyle = "#f3cb83";
    paint.lineWidth = 1.5;
    paint.beginPath();
    paint.moveTo(14, -5);
    paint.lineTo(21, -4);
    paint.stroke();

    fillShape(santaCoat, red, shadow);
    paint.fillStyle = "#9e2a3b";
    paint.fillRect(24, 10, 25, 4);
    dot(36, 7, 1.4, "#ffe1a0");

    // Keep the shoulder and elbow connected while the raised forearm swings.
    paint.strokeStyle = shadow;
    paint.lineWidth = 9;
    paint.beginPath();
    paint.moveTo(26, 3);
    paint.quadraticCurveTo(20, 7, 15, 2);
    paint.stroke();
    paint.strokeStyle = red;
    paint.lineWidth = 6.5;
    paint.stroke();

    paint.save();
    paint.translate(15, 2);
    paint.rotate(-0.35 + wave * 0.23);
    paint.beginPath();
    paint.moveTo(0, 0);
    paint.lineTo(0, -13);
    paint.strokeStyle = shadow;
    paint.lineWidth = 8;
    paint.stroke();
    paint.strokeStyle = red;
    paint.lineWidth = 6;
    paint.stroke();

    paint.translate(0, -13);
    paint.rotate(wave * 0.12);
    paint.save();
    paint.scale(0.72, 0.72);
    fillShape(santaGlove, "#ffe9cb", "#654031");
    paint.restore();
    paint.strokeStyle = fur;
    paint.lineWidth = 3.5;
    paint.beginPath();
    paint.moveTo(-3, 0);
    paint.lineTo(3, 0);
    paint.stroke();
    paint.restore();

    fillShape(santaFace, "#ffc69d", "#874538");
    fillShape(santaBeard, fur, "#c9b5a7");
    dot(28, -13.5, 1.8, "#ed9a86");
    dot(44, -13.5, 1.8, "#ed9a86");
    for (const eye of [31.3, 40.7]) {
      dot(eye, -17.5, 1.75, "#fffaf2");
      dot(eye, -17.4, 1.15, "#352623");
    }
    fillShape(santaMouth, "#673039");
    fillShape(santaMoustache, "#fffdf6");
    dot(36, -13, 2.15, "#f39a7c");

    fillShape(santaHat, red, shadow);
    paint.strokeStyle = fur;
    paint.lineWidth = 4.6;
    paint.beginPath();
    paint.moveTo(24, -22.3);
    paint.quadraticCurveTo(36, -25.5, 47, -22.3);
    paint.stroke();
    dot(55, -23, 3.5, fur);
  }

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
    const y = (width < 600 ? 106 : 110) - 6 * Math.sin(progress * Math.PI);
    paint.save();
    paint.translate(x, y);
    paint.scale(scale, scale);
    paint.lineCap = "round";
    paint.lineJoin = "round";
    paint.strokeStyle = "#f3cb83";
    paint.lineWidth = 1;
    paint.beginPath();
    paint.moveTo(53, 9);
    for (const deer of team) paint.lineTo(deer.x + 46, deer.y + 11);
    paint.stroke();

    drawSanta(Math.sin((elapsed - delay) * 6.2));
    fillShape(sleigh, "#a82e46", "#5b2332");
    paint.strokeStyle = "#f3cb83";
    paint.lineWidth = 2;
    paint.stroke(sleighTrim);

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
    toggle.textContent = isZh ? (running ? "暂停飘雪" : "开启飘雪") : (running ? "Pause snow" : "Start snow");
    draw();
    if (running && !document.hidden) frame = requestAnimationFrame(animate);
  }

  toggle.addEventListener("click", () => {
    running = !running;
    try {
      sessionStorage.setItem(motionKey, running ? "play" : "pause");
    } catch {
      // Apply the choice to the current page.
    }
    syncMotion();
  });
  function updateMotionPreference({ matches }) {
    running = !matches;
    try {
      sessionStorage.removeItem(motionKey);
    } catch {
      // Apply the system preference to the current page.
    }
    syncMotion();
  }
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", updateMotionPreference);
  } else {
    reducedMotion.addListener(updateMotionPreference);
  }
  document.addEventListener("visibilitychange", syncMotion);
  window.addEventListener("resize", resize);
  resize();
  syncMotion();
})();
