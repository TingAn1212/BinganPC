/* BingAn PCs — analytics.js
   Google Tag Manager + optional direct GA4 + Microsoft Clarity loader and conversion click tracking.
   Safe silent no-op for any ID left blank or on non-production hostnames (preview/localhost). */
(() => {
  const PROD_HOSTS = new Set(["binganpc.com", "www.binganpc.com"]);
  if (!PROD_HOSTS.has(window.location.hostname.toLowerCase())) {
    window.binganTrack = () => {};
    return;
  }

  const BINGAN_ANALYTICS = {
    gtmId: "GTM-M9PJ5653",
    ga4Id: "G-D4GCJHKZMP", // Direct GA4 Measurement ID
    clarityId: "1007nwi7b6a",
  };

  const gtmValid = /^GTM-[A-Z0-9]+$/i.test(BINGAN_ANALYTICS.gtmId);
  const ga4Valid = /^G-[A-Z0-9]+$/i.test(BINGAN_ANALYTICS.ga4Id);
  const clarityValid = /^[a-z0-9]+$/i.test(BINGAN_ANALYTICS.clarityId);

  if (gtmValid || ga4Valid) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  }

  if (gtmValid) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const gtmScript = document.createElement("script");
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(BINGAN_ANALYTICS.gtmId)}`;
    document.head.append(gtmScript);
  }

  if (ga4Valid) {
    window.gtag("js", new Date());
    window.gtag("config", BINGAN_ANALYTICS.ga4Id, { anonymize_ip: true });
    const gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(BINGAN_ANALYTICS.ga4Id)}`;
    document.head.append(gaScript);
  }

  if (clarityValid) {
    window.clarity = window.clarity || function clarity() {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    const clarityScript = document.createElement("script");
    clarityScript.async = true;
    clarityScript.src = `https://www.clarity.ms/tag/${encodeURIComponent(BINGAN_ANALYTICS.clarityId)}`;
    document.head.append(clarityScript);
  }

  window.binganTrack = (eventName, params = {}) => {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: eventName, ...params });
      }
      if (ga4Valid && typeof window.gtag === "function") {
        window.gtag("event", eventName, params);
      }
      if (clarityValid && typeof window.clarity === "function") {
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
    } else if (target.classList.contains("build-card__link") || (href.includes("build.html") || href.includes("定制装机"))) {
      window.binganTrack("configure_click", { page, target: href });
    }
  });
})();
