/* Prices and model IDs are shared with Build Yours. */
const ZH_NOTES = { "Published test": "公开实测", "Estimate": "预估", "Native": "原生" };
const ZH_BENCH = {
  "DLSS 4.5 Quality": "DLSS 4.5 画质",
  "DLSS Quality": "DLSS 画质",
  "DLSS Balanced": "DLSS 均衡",
  "DLSS 4 Quality": "DLSS 4 画质",
  "DLSS Quality · 4× frame generation": "DLSS 画质 · 4× 帧生成",
  "Ultra preset in Cinder City, ray tracing off. Ryzen 7 9850X3D test PC.": "Cinder City 极致画质，关闭光追，Ryzen 7 9850X3D 测试平台。",
  "Ultra preset. DontLag models quality upscaling with a Ryzen 7 9800X3D.": "极致画质。DontLag 基于 Ryzen 7 9800X3D 建模推算画质档超分成绩。",
  "Extreme preset. Ray tracing and frame generation off.": "极限画质，关闭光追与帧生成。",
  "Ultra preset. Frame generation off. Core i9-14900K test PC. The RTX 5080 test used an OC model.": "极致画质，关闭帧生成，Core i9-14900K 测试平台；RTX 5080 采用超频版。",
  "DX12 High preset. Test PC uses a Ryzen 9 7950X3D.": "DX12 高画质，Ryzen 9 7950X3D 测试平台。",
  "Ultra preset. Frame generation off. Test PC has 32 GB of RAM.": "极致画质，关闭帧生成，测试平台为 32GB 内存。",
  "Extreme preset with ray tracing. Frame generation off. Ryzen 7 9800X3D test PC.": "极限画质开启光追，关闭帧生成，Ryzen 7 9800X3D 测试平台。",
  "Extreme preset with ray tracing. Ryzen 7 9800X3D test PC.": "极限画质开启光追，Ryzen 7 9800X3D 测试平台。",
};
(() => {
  const isZh = window.location.pathname.startsWith("/zh/");
  const L = (en, zh) => (isZh ? zh : en);
  const buildPath = isZh ? "/zh/定制装机.html" : "/build.html";
  const controls = document.getElementById("game-picker-controls");
  const gameSelect = document.getElementById("game-title");
  const resolution = document.getElementById("game-resolution");
  const preset = document.getElementById("game-preset");
  const target = document.getElementById("game-target");
  const format = new Intl.NumberFormat("en-SG", { maximumFractionDigits: 2 });
  const money = (cents) => `S$${format.format(cents / 100)}`;
  const ranges = { biscuit: "Biscuit", eclair: "Éclair", macaroon: "Macaroon" };
  const games = [...GAMING_FPS].sort((a, b) => a.name.localeCompare(b.name));
  const competitive = new Set(["Fortnite", "Overwatch 2", "Valorant"]);
  // Favicons from the official game or publisher pages. Fortnite uses create.fortnite.com.
  const gameIcons = {
    "COD · Modern Warfare 4": "call-of-duty.ico",
    "Cyberpunk 2077": "cyberpunk.png",
    Fortnite: "fortnite.ico",
    "Forza Horizon 6": "forza.ico",
    "GTA V Enhanced": "rockstar.ico",
    "Overwatch 2": "overwatch.ico",
    Valorant: "valorant.png",
  };
  const marks = { biscuit: "biscuit", eclair: "eclair-pastry", macaroon: "macaroon" };
  const byId = (id) => document.getElementById(id);
  const badge = byId("game-badge");
  const rowTemplate = document.getElementById("game-result-row");
  const results = document.getElementById("game-results");
  const references = document.getElementById("game-sources");
  const frameGen = byId("game-frame-gen");
  const frameGenControl = byId("game-frame-gen-control");
  const nativePresets = { ultra: 0, high: 1, low: 2 };
  const additionalPresets = {
    "COD · Modern Warfare 4": new Option("Extreme", "extreme"),
    "Forza Horizon 6": new Option("Extreme + ray tracing", "extreme-rt"),
  };
  const forzaExtremeSource = {
    publisher: "GameGPU",
    url: "https://gamegpu.com/test-gpu/mmorpg-onlajn-igry/forza-horizon-6-benchmarki-videokart-i-protsessorov-na-pk",
  };
  // Published averages by build, in 1080p / 1440p order, except where marked as estimates.
  const dlssBenchmarks = {
    "COD · Modern Warfare 4": {
      ultra: [
        {
          source: {
            publisher: "PC Games Hardware",
            url: "https://www.pcgameshardware.de/Call-of-Duty-Modern-Warfare-4-Spiel-78140/Specials/Steam-Release-Test-Benchmarks-1557312/3/",
          },
          mode: "DLSS 4.5 Quality",
          setup: "Ultra preset in Cinder City, ray tracing off. Ryzen 7 9850X3D test PC.",
          fps: { "biscuit:0": [50.6], "biscuit:1": [79.6], "biscuit:2": [94.6], "eclair:1": [105.8] },
        },
        {
          source: { publisher: "DontLag", url: "https://dontlag.com/games/call-of-duty-modern-warfare-4" },
          mode: "DLSS Quality",
          setup: "Ultra preset. DontLag models quality upscaling with a Ryzen 7 9800X3D.",
          estimated: true,
          fps: { "eclair:1": [null, 87], "macaroon:2": [null, 140] },
        },
      ],
      extreme: {
        source: { publisher: "Benchmarks for Gamers", url: "https://benchmarksforgamers.com/game/call-of-duty-modern-warfare-4" },
        mode: "DLSS 4 Quality",
        setup: "Extreme preset. Ray tracing and frame generation off.",
        fps: {
          "biscuit:0": [61.2, 43.2], "biscuit:1": [88.3, 64.6], "biscuit:2": [null, 79.5],
          "eclair:0": [103.8, 74.5], "eclair:1": [119.9, 86.7],
          "macaroon:0": [130, 96.2], "macaroon:1": [null, 116.8], "macaroon:2": [null, 130],
        },
      },
    },
    "Cyberpunk 2077": {
      ultra: {
        source: {
          publisher: "Notebookcheck",
          url: "https://www.notebookcheck.net/Nvidia-GeForce-RTX-5070-Founders-Edition-Review-549-Blackwell-goodness-under-imminent-threat-from-AMD-RDNA-4.971586.0.html",
        },
        mode: "DLSS 4 Quality",
        setup: "Ultra preset. Frame generation off. Core i9-14900K test PC. The RTX 5080 test used an OC model.",
        fps: { "macaroon:0": [null, 128.3], "macaroon:1": [null, 150], "macaroon:2": [null, 163.3] },
      },
    },
    Fortnite: {
      high: {
        source: { publisher: "ComputerBase", url: "https://www.computerbase.de/artikel/gaming/fortnite-benchmark-test.87822/" },
        mode: ["DLSS Quality", "DLSS Balanced"],
        setup: "DX12 High preset. Test PC uses a Ryzen 9 7950X3D.",
        fps: { "biscuit:0": [78.8, 66.7], "biscuit:2": [125.5, 109], "eclair:1": [137.8, 116.1] },
      },
    },
    "Forza Horizon 6": {
      ultra: {
        source: { publisher: "TechSpot", url: "https://www.techspot.com/article/3125-forza-horizon-6-vram-gpu/" },
        mode: "DLSS Quality",
        setup: "Ultra preset. Frame generation off. Test PC has 32 GB of RAM.",
        fps: { "eclair:0": [102, 83] },
      },
      "extreme-rt": {
        source: forzaExtremeSource,
        mode: "DLSS Quality",
        setup: "Extreme preset with ray tracing. Frame generation off. Ryzen 7 9800X3D test PC.",
        fps: { "macaroon:0": [92, 68], "macaroon:1": [115, 91], "macaroon:2": [131, 104] },
      },
      "extreme-rt-4x": {
        source: forzaExtremeSource,
        mode: "DLSS Quality · 4× frame generation",
        setup: "Extreme preset with ray tracing. Ryzen 7 9800X3D test PC.",
        fps: { "macaroon:0": [287, 171], "macaroon:1": [365, 268], "macaroon:2": [416, 306] },
      },
    },
  };
  const minimumUpgradeGain = 0.15;
  const biscuitPlanningFactor = 0.90;

  function addGames(label, filter) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const game of games.filter(filter)) {
      group.append(new Option(game.name, game.name));
    }
    if (group.children.length) gameSelect.append(group);
  }

  addGames(L("Esports and competitive", "电竞与竞技游戏"), (game) => competitive.has(game.name));
  addGames(L("AAA and racing", "3A 大作与竞速游戏"), (game) => !competitive.has(game.name));
  gameSelect.value = games.some((game) => game.name === "Valorant") ? "Valorant" : games[0].name;
  const lowerFps = (result) => Number.parseFloat(result.fps);

  function sourceLink(source, label) {
    const link = document.createElement("a");
    link.href = source.url;
    link.textContent = label;
    return link;
  }

  function renderPick(card, prefix, build, linkId, unit) {
    const mark = card.querySelector(".game-pick__mark");
    mark.src = `/assets/icons/${marks[build.range]}.svg?v=2`;
    card.dataset.range = build.range;
    byId(`${prefix}-name`).textContent = build.name;
    byId(`${prefix}-fps`).textContent = build.fps;
    card.querySelector(".game-pick__unit").textContent = unit;
    byId(`${prefix}-evidence`).textContent = `${build.mode} · ${L(build.evidence, ZH_NOTES[build.evidence] || build.evidence)}`;
    byId(`${prefix}-detail`).textContent = `${build.gpu} · ${money(build.price)}`;
    const settings = byId(`${prefix}-settings`);
    settings.hidden = !build.source && build.range !== "biscuit";
    settings.replaceChildren();
    if (build.source) {
      if (build.setup) settings.append(`${build.setup} `);
      settings.append(sourceLink(build.source, build.source.publisher));
    }
    if (build.range === "biscuit") {
      if (build.source) settings.append(" · ");
      settings.append(L(`Plan for ${build.planningFps} FPS.`, `规划按 ${build.planningFps} FPS 计算。`));
    }
    byId(linkId).href = build.href;
  }

  function getBuilds(game, test, resolutionIndex, nativeColumn) {
    return game.builds.flatMap((entry) => {
      const dlssFps = test?.fps[entry.key]?.[resolutionIndex]?.toString();
      const fps = dlssFps ?? entry.fps[nativeColumn];
      if (!fps) return [];

      const [range, model] = entry.key.split(":");
      const build = BUILD_CATALOG.builds[range][model];
      const source = dlssFps ? test.source
        : game.sources.find((source) => source.id === entry.measurement && !fps.includes("–"));
      const mode = dlssFps
        ? (Array.isArray(test.mode) ? test.mode[resolutionIndex] : test.mode)
        : L("Native", "原生");
      const benchmarkFps = Number.parseFloat(fps);
      const planningFps = range === "biscuit"
        ? Math.floor(benchmarkFps * biscuitPlanningFactor)
        : benchmarkFps;
      return [{
        name: `${ranges[range]} ${build.name}`, gpu: entry.gpu, range,
        price: build.price, fps, planningFps, mode, source,
        setup: dlssFps ? test.setup : undefined,
        evidence: source && !(dlssFps && test.estimated) ? L("Published test", "公开实测") : L("Estimate", "预估"),
        href: `${buildPath}?range=${range}&model=${model}`,
      }];
    }).sort((a, b) => a.price - b.price);
  }

  function renderRows(list, builds, match, goal, unit) {
    list.replaceChildren(...builds.map((build) => {
      const row = rowTemplate.content.firstElementChild.cloneNode(true);
      row.dataset.selected = build === match;
      row.querySelector(".game-model").textContent = build.name;
      row.querySelector(".game-gpu").textContent = build.gpu;
      row.querySelector(".game-fps").textContent = `${build.fps} ${unit}`;
      const fit = row.querySelector(".game-target-fit");
      const meetsTarget = build.planningFps >= goal;
      const fitLabel = meetsTarget ? L("Meets target", "达到目标") : L("Below target", "低于目标");
      fit.textContent = build.range === "biscuit" ? `${fitLabel} · ${L(`plan for ${build.planningFps} FPS`, `规划按 ${build.planningFps} FPS`)}` : fitLabel;
      fit.dataset.meets = meetsTarget;
      const evidence = row.querySelector(".game-evidence");
      evidence.textContent = `${build.mode} · `;
      if (build.source) {
        const evidenceLabel = L(build.evidence, ZH_NOTES[build.evidence] || build.evidence);
        const link = sourceLink(build.source, evidenceLabel);
        link.setAttribute("aria-label", L(`${build.evidence} for ${build.name} from ${build.source.publisher}`, `${evidenceLabel}：${build.name}，来源 ${build.source.publisher}`));
        evidence.append(link);
      } else {
        evidence.append(L(build.evidence, ZH_NOTES[build.evidence] || build.evidence));
      }
      row.querySelector(".game-price").textContent = money(build.price);
      const link = row.querySelector(".game-link");
      link.href = build.href;
      link.setAttribute("aria-label", L(`Configure ${build.name}`, `配置 ${build.name}`));
      return row;
    }));
  }

  function updatePresets(game) {
    const extra = additionalPresets[game.name];
    for (const option of Object.values(additionalPresets)) {
      if (option !== extra) option.remove();
    }
    if (extra && !extra.parentNode) preset.append(extra);

    const hasFrameGen = preset.value === "extreme-rt";
    frameGenControl.hidden = !hasFrameGen;
    frameGen.disabled = !hasFrameGen;
    if (!hasFrameGen) frameGen.value = "off";
  }

  function render() {
    const game = games.find((entry) => entry.name === gameSelect.value);
    badge.src = `/assets/icons/games/${gameIcons[game.name]}`;
    updatePresets(game);

    const generated = frameGen.value === "4x";
    const benchmark = dlssBenchmarks[game.name]?.[generated ? "extreme-rt-4x" : preset.value];
    const test = Array.isArray(benchmark) ? benchmark[resolution.selectedIndex] : benchmark;
    const unit = generated ? L("displayed FPS", "显示帧率") : "FPS";
    const nativeColumn = Number(resolution.value) + nativePresets[preset.value];
    const goal = Number(target.value);
    const builds = getBuilds(game, test, resolution.selectedIndex, nativeColumn);
    const match = builds.find((build) => build.planningFps >= goal);
    const fastest = builds.reduce((best, build) => lowerFps(build) > lowerFps(best) ? build : best);
    const selection = match ?? fastest;
    const next = match && builds.find((build) => build.price > match.price
      && build.mode === match.mode
      && build.source === match.source
      && build.evidence === match.evidence
      && lowerFps(build) - lowerFps(match) >= lowerFps(match) * minimumUpgradeGain);

    byId("game-result-label").textContent = match ? L(`Lowest price for ${goal} ${unit}`, `达到 ${goal} ${unit} 的最低价方案`) : L("Fastest listed option", "列表中性能最强方案");
    renderPick(byId("game-pick"), "game-result", selection, "game-configure", unit);

    const upgrade = byId("game-upgrade");
    upgrade.hidden = !next;
    if (next) {
      renderPick(upgrade, "game-upgrade", next, "game-upgrade-configure", unit);
      const gain = format.format(lowerFps(next) - lowerFps(match));
      const extra = money(next.price - match.price);
      const basis = next.fps.includes("–") ? L(" at the low end", "（按预估区间下限）") : "";
      byId("game-upgrade-delta").textContent = L(`+${gain} ${unit}${basis} for ${extra} more`, `+${gain} ${unit}${basis}，多花 ${extra}`);
    }
    renderRows(results, builds, selection, goal, unit);
    document.getElementById("game-scene").textContent = game.scene;
    references.replaceChildren(...game.sources.map((source) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = source.url;
      link.textContent = source.publisher;
      item.append(link, ` — ${source.note}`);
      return item;
    }));
  }

  if (isZh) {
    for (const benchmark of Object.values(dlssBenchmarks)) {
      for (const entry of Object.values(benchmark)) {
        const list = Array.isArray(entry) ? entry : [entry];
        for (const item of list) {
          if (item.setup) item.setup = ZH_BENCH[item.setup] || item.setup;
          if (Array.isArray(item.mode)) item.mode = item.mode.map((m) => ZH_BENCH[m] || m);
          else if (typeof item.mode === "string") item.mode = ZH_BENCH[item.mode] || item.mode;
        }
      }
    }
  }

  controls.addEventListener("change", render);
  render();
  document.getElementById("game-picker-fallback").hidden = true;
  controls.hidden = false;
})();
