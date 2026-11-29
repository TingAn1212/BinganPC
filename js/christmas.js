(() => {
  if (!document.documentElement.classList.contains("christmas")) return;

  const scene = document.querySelector(".christmas-scene");
  const image = scene.querySelector("img");
  image.addEventListener("load", () => {
    scene.hidden = false;
    startSnow(scene);
  }, { once: true });
  image.src = image.dataset.src;

  function startSnow(scene) {
    const frame = scene.querySelector(".christmas-scene__frame");
    const canvas = scene.querySelector("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;

    const controls = scene.querySelector("figcaption");
    const toggle = controls.querySelector("[data-snow-toggle]");
    const burst = controls.querySelector("[data-snow-burst]");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let enabled = !motion.matches;
    let inView = false;
    let request = 0;
    let previousTime = 0;
    let width = 0;
    let height = 0;
    let flakes = [];
    let pointer = null;

    function updatePlayback() {
      toggle.textContent = enabled ? "Pause snow" : "Start snow";
      burst.disabled = !enabled;
      canvas.hidden = !enabled;
      if (enabled && inView && !document.hidden) {
        if (!request) request = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(request);
        request = 0;
        previousTime = 0;
        pointer = null;
      }
    }

    function resize() {
      width = frame.clientWidth;
      height = frame.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.max(36, Math.min(145, Math.round(width * height / 4400)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.8 + Math.random() * 2.3,
        opacity: 0.35 + Math.random() * 0.58,
        drift: Math.random() * 30 - 15,
        speed: 18 + Math.random() * 36,
        gustX: 0,
        gustY: 0
      }));
    }

    function blowSnow(flake, origin, range, force) {
      const dx = flake.x - origin.x;
      const dy = flake.y - origin.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= range) return;
      const push = force * (1 - distance / range) / Math.max(distance, 1);
      flake.gustX += dx * push;
      flake.gustY += dy * push;
    }

    function draw(time) {
      const step = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
      previousTime = time;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#f3f9ff";
      for (const flake of flakes) {
        if (pointer) blowSnow(flake, pointer, 100, 580 * step);
        flake.x += (flake.drift + flake.gustX) * step;
        flake.y += (flake.speed + flake.gustY) * step;
        const friction = Math.exp(-2.2 * step);
        flake.gustX *= friction;
        flake.gustY *= friction;

        if (flake.y > height + 8) {
          flake.y = -8;
          flake.x = Math.random() * width;
        }
        if (flake.y < -16) flake.y = height + 8;
        if (flake.x < -8) flake.x = width + 8;
        if (flake.x > width + 8) flake.x = -8;

        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      }
      request = requestAnimationFrame(draw);
    }

    function burstAt(origin) {
      if (!enabled) return;
      for (const flake of flakes) {
        blowSnow(flake, origin, Math.max(170, width / 3), 560);
      }
    }

    function locationInFrame(event) {
      const bounds = frame.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    frame.addEventListener("pointermove", (event) => {
      if (enabled) pointer = locationInFrame(event);
    });
    frame.addEventListener("pointerleave", () => { pointer = null; });
    frame.addEventListener("pointercancel", () => { pointer = null; });
    frame.addEventListener("click", (event) => burstAt(locationInFrame(event)));
    burst.addEventListener("click", () => burstAt({ x: width / 2, y: height / 2 }));
    toggle.addEventListener("click", () => {
      enabled = !enabled;
      updatePlayback();
    });
    motion.addEventListener("change", () => {
      enabled = !motion.matches;
      updatePlayback();
    });
    document.addEventListener("visibilitychange", updatePlayback);

    new ResizeObserver(resize).observe(frame);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    }).observe(frame);
    controls.hidden = false;
    resize();
    updatePlayback();
  }
})();
