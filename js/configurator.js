/* Build your own estimator. Prices and specs come from build-catalog.js. */
(() => {
  const form = document.getElementById("config");
  if (!form) return;

  const catalog = BUILD_CATALOG;
  const models = document.getElementById("models");
  const upgrades = document.getElementById("upgrades");
  const summaryModel = document.getElementById("summary-model");
  const summaryList = document.getElementById("summary-list");
  const summaryTotal = document.getElementById("summary-total");
  const title = document.getElementById("configure-title");
  const copyNote = document.getElementById("copy-note");
  const manualCopy = document.getElementById("manual-copy");
  const whatsappLink = document.getElementById("whatsapp-quote");
  const WHATSAPP_NUMBER = "6587772248";
  const names = { biscuit: "Biscuit", eclair: "Éclair", macaroon: "Macaroon" };
  let monitorId = "";
  const memory = Object.fromEntries(Object.keys(names).map((range) => [range, { model: 0 }]));
  const priceFormat = new Intl.NumberFormat("en-SG", { maximumFractionDigits: 2 });
  const money = (cents) => `S$${priceFormat.format(Math.abs(cents) / 100)}`;
  const delta = (cents) => `${cents < 0 ? "−" : "+"}${money(cents)}`;
  const range = () => form.elements.range.value;
  const state = () => memory[range()];
  const threeYearWarranty = "Three-year warranty included: two years of home service, then workshop diagnosis and covered replacements in year three.";
  const labels = (build) => [build.cpu, build.ram, build.storage];
  const biscuitCase = (alternate = false) => {
    const model = state().model;
    return catalog.biscuit.cases[alternate ? Number(model === 0) : model];
  };

  for (const [family, builds] of Object.entries(catalog.builds)) {
    const price = document.querySelector(`[data-from="${family}"]`);
    price.append("From ");
    const strong = document.createElement("strong");
    strong.textContent = money(Math.min(...builds.map((build) => build.price)));
    price.append(strong);
  }

  function renderModels() {
    title.textContent = `Configure your ${names[range()]}`;
    models.replaceChildren(...catalog.builds[range()].map((build, index) => {
      const label = document.createElement("label");
      label.className = "model";
      label.innerHTML = '<input type="radio" name="model"><span><strong></strong><small></small></span><strong></strong>';
      const input = label.querySelector("input");
      input.value = index;
      input.checked = state().model === index;
      label.querySelector("span strong").textContent = build.name === build.gpu
        ? build.gpu
        : `${build.name} · ${build.gpu}`;
      label.querySelector("small").textContent = labels(build).join(" · ");
      label.lastElementChild.textContent = money(build.price);
      return label;
    }));
  }

  function options() {
    if (range() === "biscuit") {
      const biscuit = catalog.biscuit;
      const model = state().model;
      const choices = [
        { name: "storage", label: "Switch to 500GB NVMe", amount: biscuit.storage },
      ];
      if (state().waterCooling) {
        choices.push({ name: "waterCooling", label: "Water cooling", amount: biscuit.aio });
      } else {
        choices.push({ name: "case", label: `Switch to ${biscuitCase(true)}`, hint: `${biscuitCase()} comes standard.`, amount: biscuit.caseDeltas[model] });
      }
      if (model === 0) choices.push({ name: "rgb", label: "RGB sync service", amount: biscuit.rgb });
      return choices;
    }
    const build = catalog.builds[range()][state().model];
    const ramOption = typeof build.ramDowngrade === "number"
      ? { name: "ram", label: "Downgrade to 16GB DDR5", hint: "32GB DDR5 comes standard on Macaroon.", amount: build.ramDowngrade, targetRam: "16GB DDR5" }
      : { name: "ram", label: "Upgrade to 32GB DDR5", amount: build.ramUpgrade ?? catalog.ddr5Upgrades.ram, targetRam: "32GB DDR5" };
    return [
      { name: "storage", label: "Upgrade to 2TB NVMe", amount: catalog.ddr5Upgrades.storage },
      ramOption,
    ];
  }

  function renderOptions() {
    upgrades.replaceChildren();
    if (range() === "biscuit") {
      const cooling = document.createElement("fieldset");
      cooling.className = "build-options__group";
      cooling.innerHTML = "<legend>CPU cooling</legend>";
      for (const [value, text, price] of [
        ["air", "Air cooling", "Included"],
        ["water", "Water cooling (AIO)", delta(catalog.biscuit.aio)],
      ]) {
        const label = document.createElement("label");
        label.className = "build-extra";
        label.innerHTML = '<input type="radio" name="cooling"><span><strong></strong><small></small></span><span></span>';
        const input = label.querySelector("input");
        input.value = value;
        input.checked = (value === "water") === Boolean(state().waterCooling);
        label.querySelector("strong").textContent = text;
        if (value === "water") label.querySelector("small").textContent = `Includes the ${catalog.biscuit.cases[1]} case for the radiator.`;
        label.lastElementChild.textContent = price;
        cooling.append(label);
      }
      upgrades.append(cooling);
    }
    const choices = options().filter((option) => option.name !== "waterCooling");
    if (choices.length) {
      const group = document.createElement("fieldset");
      group.className = "build-options__group";
      group.innerHTML = "<legend>Customise your build</legend>";
      for (const choice of choices) {
        const label = document.createElement("label");
        label.className = "build-extra";
        label.innerHTML = '<input type="checkbox"><span><strong></strong><small></small></span><span></span>';
        const input = label.querySelector("input");
        input.name = choice.name;
        input.checked = Boolean(state()[choice.name]);
        label.querySelector("strong").textContent = choice.label;
        label.querySelector("small").textContent = choice.hint || "";
        label.lastElementChild.textContent = delta(choice.amount);
        group.append(label);
      }
      upgrades.append(group);
    }

    const coverage = document.createElement("fieldset");
    coverage.className = "build-options__group";
    coverage.innerHTML = "<legend>Warranty</legend>";
    if (range() === "biscuit") {
      for (const [index, labelText] of ["1 week included", "6 months", "1 year"].entries()) {
        const label = document.createElement("label");
        label.className = "build-extra";
        label.innerHTML = '<input type="radio" name="warranty"><strong></strong><span></span>';
        const input = label.querySelector("input");
        input.value = index;
        input.checked = (state().warranty || 0) === index;
        label.querySelector("strong").textContent = labelText;
        label.lastElementChild.textContent = index ? delta(catalog.biscuit.warranty[index - 1]) : "Free";
        coverage.append(label);
      }
      const hint = document.createElement("p");
      hint.className = "build-hint";
      hint.textContent = `CPU and GPU are tested repurposed parts; all other parts are new. Bench diagnosis is ${money(catalog.biscuit.diagnostics)} outside warranty.`;
      coverage.append(hint);
    } else {
      const hint = document.createElement("p");
      hint.className = "build-hint";
      hint.textContent = threeYearWarranty;
      coverage.append(hint);
    }
    upgrades.append(coverage);

    const display = document.createElement("fieldset");
    display.className = "build-options__group";
    display.innerHTML = "<legend>Monitor</legend>";
    const monitors = [{ id: "", label: "Use my own monitor", price: 0 }, ...catalog.monitors];
    for (const monitor of monitors) {
      const label = document.createElement("label");
      label.className = "build-extra";
      label.innerHTML = '<input type="radio" name="monitor"><strong></strong><span></span>';
      const input = label.querySelector("input");
      input.value = monitor.id;
      input.checked = monitor.id === monitorId;
      label.querySelector("strong").textContent = monitor.label;
      label.lastElementChild.textContent = monitor.price ? delta(monitor.price) : money(0);
      display.append(label);
    }
    upgrades.append(display);
  }

  function currentBuild() {
    const selected = state();
    const build = catalog.builds[range()][selected.model];
    const active = options().filter((option) => selected[option.name]);
    const picked = (name) => active.some((option) => option.name === name);
    const ramChoice = active.find((option) => option.name === "ram");
    const specs = [
      build.gpu,
      build.cpu,
      ramChoice ? ramChoice.targetRam : build.ram,
      picked("storage") ? (range() === "biscuit" ? "500GB NVMe" : "2TB NVMe") : build.storage,
    ];
    if (range() === "biscuit") {
      specs.push(selected.waterCooling ? catalog.biscuit.cases[1] : biscuitCase(picked("case")));
      if (!selected.waterCooling) specs.push("Air cooling");
      specs.push("Repurposed CPU & GPU (tested)");
    } else {
      specs.push(catalog.standardCases[range()]);
    }
    if (range() === "eclair") specs.push("240mm AIO liquid cooling");
    if (range() === "macaroon") specs.push("360mm LCD AIO liquid cooling");
    const includedWarranty = "Free one-week warranty included";
    let warranty = threeYearWarranty;
    let warrantyCost = 0;
    if (range() === "biscuit") {
      const term = selected.warranty || 0;
      warranty = [includedWarranty, "6-month warranty", "1-year warranty"][term];
      warrantyCost = term ? catalog.biscuit.warranty[term - 1] : 0;
    }
    const lines = [
      specs.join(" · "),
      ...active.map((option) => `${option.label} (${delta(option.amount)})`),
      warrantyCost ? `${warranty} (${delta(warrantyCost)})` : warranty,
    ];
    const monitor = catalog.monitors.find((option) => option.id === monitorId);
    if (monitor) lines.push(`${monitor.label} (${delta(monitor.price)})`);
    if (form.elements.windows.checked) lines.push("Free Windows 11 activation");
    const total = active.reduce((amount, option) => amount + option.amount, build.price + warrantyCost + (monitor?.price ?? 0));
    return { name: `${names[range()]} ${build.name}`, lines, total };
  }

  function buildSpecMessage({ name, lines, total }) {
    return `Hi BingAn PCs, I'd like a fixed quote for ${name}.\n\n${lines.join("\n")}\n\nEstimated total: ${money(total)}`;
  }

  function renderSummary() {
    const build = currentBuild();
    const { name, lines, total } = build;
    summaryModel.textContent = name;
    summaryList.replaceChildren(...lines.map((line) => {
      const item = document.createElement("li");
      item.textContent = line;
      return item;
    }));
    summaryTotal.textContent = money(total);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSpecMessage(build))}`;
    if (whatsappLink) whatsappLink.href = waUrl;
    window.__binganWhatsAppUrl = waUrl;
    document.dispatchEvent(new CustomEvent("bingan:build-updated", { detail: { waUrl } }));
    copyNote.hidden = true;
    manualCopy.hidden = true;
  }

  form.addEventListener("change", ({ target }) => {
    if (target.name === "range") {
      renderModels();
      renderOptions();
    } else if (target.name === "model") {
      state().model = Number(target.value);
      renderOptions();
    } else if (target.name === "cooling") {
      state().waterCooling = target.value === "water";
      renderOptions();
      form.elements.cooling[state().waterCooling ? 1 : 0].focus({ preventScroll: true });
    } else if (target.name === "warranty") {
      state().warranty = Number(target.value);
    } else if (target.name === "monitor") {
      monitorId = target.value;
    } else if (target.name !== "windows") {
      state()[target.name] = target.checked;
    }
    renderSummary();
  });

  document.getElementById("copy-spec").addEventListener("click", async () => {
    const spec = buildSpecMessage(currentBuild());
    try {
      await navigator.clipboard.writeText(spec);
      copyNote.textContent = "Copied. Paste it into WhatsApp or email.";
    } catch {
      manualCopy.value = spec;
      manualCopy.hidden = false;
      manualCopy.focus();
      manualCopy.select();
      copyNote.textContent = "Select and copy the build spec below.";
    }
    copyNote.hidden = false;
  });

  const selection = new URLSearchParams(window.location.search);
  const selectedRange = selection.get("range");
  if (Object.hasOwn(catalog.builds, selectedRange)) {
    form.elements.range.value = selectedRange;
    const selectedModel = Number(selection.get("model"));
    if (Number.isInteger(selectedModel) && catalog.builds[selectedRange][selectedModel]) {
      state().model = selectedModel;
    }
  }

  renderModels();
  renderOptions();
  renderSummary();
  document.getElementById("configure").hidden = false;
})();
