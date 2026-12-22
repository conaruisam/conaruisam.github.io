/*
 * Google Analytics 4
 * Add your Measurement ID (format: G-XXXXXXXXXX) below.
 * Tracking remains disabled while the value is empty.
 */
(function () {
  const measurementId = "";

  if (!/^G-[A-Z0-9]+$/.test(measurementId)) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", measurementId);

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
  document.head.appendChild(script);
})();
