(() => {
  "use strict";

  const STORAGE_KEY = "portfolio-consent-v1";
  const CONSENT_VERSION = 1;
  const CONSENT_TTL_MS = 180 * 24 * 60 * 60 * 1000;
  const GA_ID = "G-HGMY8B2KGS";
  const GTM_ID = "GTM-NDZC5724";

  const banner = document.querySelector("[data-cookie-banner]");
  const acceptButton = document.querySelector("[data-cookie-accept]");
  const rejectButton = document.querySelector("[data-cookie-reject]");
  const preferencesButton = document.querySelector("[data-cookie-preferences]");

  function readConsent() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      const validChoice = saved && saved.version === CONSENT_VERSION &&
        (saved.analytics === "accepted" || saved.analytics === "rejected") &&
        Number.isFinite(saved.updatedAt) &&
        Date.now() - saved.updatedAt >= 0 &&
        Date.now() - saved.updatedAt < CONSENT_TTL_MS;
      if (validChoice) return saved;
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // If storage is unavailable, analytics remains disabled until this visit's explicit choice.
    }
    return null;
  }

  function storeConsent(choice) {
    const saved = {
      version: CONSENT_VERSION,
      analytics: choice,
      updatedAt: Date.now()
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch (error) {
      // The visitor's choice still applies for the current page view.
    }
    return saved;
  }

  function setBannerVisible(visible) {
    if (!banner) return;
    banner.hidden = !visible;
    if (visible && acceptButton) acceptButton.focus();
  }

  function setGoogleConsent(analyticsGranted) {
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      analytics_storage: analyticsGranted ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
  }

  function clearAnalyticsCookies() {
    const names = document.cookie.split(";").map((part) => part.trim().split("=")[0]);
    const analyticsNames = names.filter((name) =>
      /^_ga(?:_|$)/.test(name) || /^_gid$/.test(name) || /^_gat(?:_|$)/.test(name) ||
      /^_gac_/.test(name) || /^_gcl_/.test(name)
    );
    const host = window.location.hostname;
    analyticsNames.forEach((name) => {
      document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax; Secure";
      document.cookie = name + "=; Max-Age=0; path=/; domain=" + host + "; SameSite=Lax; Secure";
    });
  }

  function loadAnalytics() {
    if (window.__portfolioAnalyticsLoaded) return;
    window.__portfolioAnalyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() {
      window.dataLayer.push(arguments);
    };

    // Basic consent mode: tags are loaded only after the visitor has opted in.
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);

    const googleTag = document.createElement("script");
    googleTag.async = true;
    googleTag.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(googleTag);

    window.dataLayer.push({
      "gtm.start": Date.now(),
      event: "gtm.js"
    });
    const tagManager = document.createElement("script");
    tagManager.async = true;
    tagManager.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    document.head.appendChild(tagManager);
  }

  function choose(choice) {
    const wasAccepted = currentConsent && currentConsent.analytics === "accepted";
    currentConsent = storeConsent(choice);
    setBannerVisible(false);

    if (choice === "accepted") {
      loadAnalytics();
      return;
    }

    setGoogleConsent(false);
    clearAnalyticsCookies();
    // Reloading stops already-loaded third-party tags after consent is withdrawn.
    if (wasAccepted) window.location.reload();
  }

  let currentConsent = readConsent();

  if (currentConsent && currentConsent.analytics === "accepted") {
    loadAnalytics();
  } else if (!currentConsent && banner) {
    setBannerVisible(true);
  }

  if (acceptButton) acceptButton.addEventListener("click", () => choose("accepted"));
  if (rejectButton) rejectButton.addEventListener("click", () => choose("rejected"));
  if (preferencesButton) preferencesButton.addEventListener("click", () => setBannerVisible(true));
})();