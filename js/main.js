/* BingAn PCs — main.js
   Entry point for site behavior. Keep individual features in separate files
   (see js/modules/) and import or include them here as the site grows. */

// Seasonal themes (Singapore time UTC+8):
// - Christmas: 1 Dec – 26 Dec (inclusive). Preview with ?season=christmas.
// - New Year: 27 Dec – 15 Jan (inclusive). Preview with ?season=newyear.
// Pass ?season=off to suppress seasonal effects.
const isZh = window.location.pathname.startsWith("/zh/");
const pagePath = window.location.pathname.toLowerCase();
const isStudentPage = pagePath.endsWith("/student-pc-bundles.html");
const seasonParam = new URLSearchParams(window.location.search).get("season");
const sgtNow = new Date(Date.now() + 8 * 60 * 60 * 1000);
const sgtMonth = sgtNow.getUTCMonth() + 1;
const sgtDay = sgtNow.getUTCDate();
const inChristmasWindow = sgtMonth === 12 && sgtDay >= 1 && sgtDay <= 26;
const inNewYearWindow = (sgtMonth === 12 && sgtDay >= 27) || (sgtMonth === 1 && sgtDay <= 15);
const showChristmas = seasonParam === "christmas" || (seasonParam !== "off" && seasonParam !== "newyear" && inChristmasWindow && !isStudentPage);
const showNewYear = seasonParam === "newyear" || (seasonParam !== "off" && seasonParam !== "christmas" && inNewYearWindow && !isStudentPage);
if (showChristmas) {
  document.documentElement.classList.add("christmas");
  document.querySelector(".christmas-greeting")?.removeAttribute("hidden");
  const winterScript = document.createElement("script");
  winterScript.src = new URL("christmas.js?v=winter-2026-7", document.currentScript.src);
  document.head.append(winterScript);
} else if (showNewYear) {
  document.documentElement.classList.add("newyear");
  document.querySelector(".newyear-banner")?.removeAttribute("hidden");
  const nyScript = document.createElement("script");
  nyScript.src = new URL("newyear.js?v=ny-2027-1", document.currentScript.src);
  nyScript.defer = true;
  document.head.append(nyScript);
}

document.addEventListener("DOMContentLoaded", () => {
  // Automatically keep the footer year current.
  const year = document.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Smooth-scroll for in-page anchor links.
  // A bare "#" is not a valid selector and used to throw on every placeholder
  // link, so skip anything without a real target.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href === "#") return;

    let target = null;
    try {
      target = document.querySelector(href);
    } catch {
      return;
    }

    if (target) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      });
    }
  });

  // Mobile navigation dropdown.
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.querySelector(".main-nav");

  if (navToggle && mainNav) {
    const arrow = navToggle.querySelector(".nav-arrow");

    const setOpen = (open) => {
      mainNav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (arrow) {
        arrow.style.transform = open ? "rotate(180deg)" : "rotate(0deg)";
      }
    };

    navToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(!mainNav.classList.contains("is-open"));
    });

    // Close after picking a link, on Escape, or on a click outside the menu.
    mainNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (!mainNav.contains(event.target) && !navToggle.contains(event.target)) {
        setOpen(false);
      }
    });
  }

  // Sitewide floating WhatsApp quick-chat pill (skipped on contact & warranty certs).
  const path = window.location.pathname.toLowerCase();
  const skipWaFab = path.endsWith("/contact.html") || path.endsWith("/联系我们.html") || path.includes("/warranty/");
  if (!skipWaFab && !document.querySelector(".wa-fab")) {
    const WA_NUM = "6587772248";
    let defaultMsg = isZh
      ? "您好 BingAn PCs，我想咨询定制电脑报价。\n\n常玩的游戏 / 用途：\n预算：\n显示器（1080p / 1440p / 4K）："
      : "Hi BingAn PCs, I'd like a custom PC quote.\n\nGames / workload:\nBudget:\nMonitor (1080p / 1440p / 4K):";
    if (path.endsWith("/student-pc-bundles.html")) {
      defaultMsg = "Hi BingAn PCs, I'd like to ask about the 2027 New Year / Term Start School Ready PC bundle.\n\nCourse / workload:\nBudget:\nPreferred tier (Passion / Performance / Professional):";
    }
    const defaultUrl = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(defaultMsg)}`;

    const fab = document.createElement("a");
    fab.className = "wa-fab";
    fab.href = window.__binganWhatsAppUrl || defaultUrl;
    fab.target = "_blank";
    fab.rel = "noopener noreferrer";
    fab.setAttribute("aria-label", L("Chat with BingAn PCs on WhatsApp", "在 WhatsApp 联系 BingAn PCs"));
    fab.innerHTML = `<img src="/assets/images/whatsapp.png" alt="" width="20" height="20" decoding="async" /><span>${L("WhatsApp quote", "WhatsApp 报价")}</span>`;

    document.addEventListener("bingan:build-updated", (event) => {
      if (event.detail?.waUrl) fab.href = event.detail.waUrl;
    });
    fab.addEventListener("click", () => {
      if (window.__binganWhatsAppUrl) fab.href = window.__binganWhatsAppUrl;
    });

    document.body.append(fab);
  }
});
