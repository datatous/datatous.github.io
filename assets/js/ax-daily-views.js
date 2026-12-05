/* Anonymous pageviews for the owner's private Umami dashboard. No read credentials. */
(function () {
  'use strict';
  if (window.__axDailyViewsLoaded) return;
  window.__axDailyViewsLoaded = true;
  if (location.hostname !== 'datatous.github.io' || window.self !== window.top) return;
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  try {
    if (localStorage.getItem('ax-analytics-optout') === '1' || localStorage.getItem('umami.disabled') === '1') return;
  } catch (_) { /* Storage restrictions must not affect the page. */ }
  fetch('/assets/analytics-config.json', { credentials: 'omit', cache: 'no-cache' })
    .then(function (response) { if (!response.ok) throw new Error('Analytics unavailable'); return response.json(); })
    .then(function (config) {
      if (config.enabled !== true || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(config.websiteId || '')) return;
      var script = document.createElement('script');
      script.src = 'https://cloud.umami.is/script.js';
      script.defer = true;
      script.setAttribute('data-website-id', config.websiteId);
      script.setAttribute('data-domains', 'datatous.github.io');
      script.setAttribute('data-auto-track', 'false');
      script.onload = function () {
        if (!window.umami || typeof window.umami.track !== 'function') return;
        // Only the public path is sent; exclude query, fragment, title and referrer.
        Promise.resolve(window.umami.track({ website: config.websiteId, hostname: location.hostname, url: location.pathname })).catch(function () {});
      };
      document.head.appendChild(script);
    })
    .catch(function () { /* Blocked analytics never interrupts content. */ });
})();
