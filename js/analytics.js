/* BingAn PCs — analytics.js
   Lightweight GA4 + Microsoft Clarity loader and conversion click tracking.
   Safe silent no-op while IDs below are blank (zero external requests, zero console errors). */
(() => {
  const BINGAN_ANALYTICS = {
    ga4Id: "",      // Paste GA4 Measurement ID here (e.g. "G-XXXXXXXXXX")
    clarityId: "",  // Paste Microsoft Clarity Project ID here (e.g. "abcd1234ef")
  };

  const ga4Valid = /^G-[A-Z0-9]+$/i.test(BINGAN_ANALYTICS.ga4Id);
  const clarityValid = /^[a-z0-9]+$/i.test(BINGAN_ANALYTICS.clarityId);

  if (ga4Valid) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", BINGAN_ANALYTICS.ga4Id, { anonymize_ip: true });

    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(BINGAN_ANALYTICS.ga4Id)}`;
    document.head.append(s);
  }

  if (clarityValid) {
    window.clarity = window.clarity || function clarity() {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    const c = document.createElement("script");
    c.async = true;
    c.src = `https://www.clarity.ms/tag/${encodeURIComponent(BINGAN_ANALYTICS.clarityId)}`;
    document.head.append(c);
  }

  window.binganTrack = (eventName, params = {}) => {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, params);
      }
      if (typeof window.clarity === "function") {
        window.clarity("event", eventName);
      }
    } catch {
      // Analytics must never interrupt user navigation.
    }
  };

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("a, button") : null;
    if (!target) return;

    const page = window.location.pathname;
    if (target.id === "copy-spec") {
      window.binganTrack("copy_spec_click", { page });
      return;
    }

    const href = target.getAttribute("href") || "";
    if (href.includes("wa.me/")) {
      let placement = "page_cta";
      if (target.id === "whatsapp-quote") placement = "configurator_cta";
      else if (target.classList.contains("wa-fab")) placement = "floating_fab";
      else if (target.classList.contains("student-card__cta")) placement = "student_bundle";
      window.binganTrack("whatsapp_quote_click", { placement, page });
    } else if (href.includes("carousell.sg")) {
      window.binganTrack("carousell_click", { page });
    } else if (target.classList.contains("build-card__link") || href.includes("build.html")) {
      window.binganTrack("configure_click", { page, target: href });
    }
  });
})();
