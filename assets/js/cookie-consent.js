(function () {
  "use strict";

  const STORAGE_KEY = "emberlin_consent";
  const VERSION = 1;
  const CONSENT_VALID_DAYS = 180;

  // Default consent state — only functional is always true
  const defaultConsent = {
    version: VERSION,
    timestamp: 0,
    functional: true,
    analytics: false,
    marketing: false,
  };

  function readConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed.version !== VERSION) return null;
      const ageMs = Date.now() - (parsed.timestamp || 0);
      if (ageMs > CONSENT_VALID_DAYS * 24 * 60 * 60 * 1000) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function writeConsent(state) {
    const next = { ...defaultConsent, ...state, version: VERSION, timestamp: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    applyConsent(next);
    return next;
  }

  function applyConsent(state) {
    document.documentElement.dataset.consentAnalytics = state.analytics ? "1" : "0";
    document.documentElement.dataset.consentMarketing = state.marketing ? "1" : "0";

    // Notify any waiting scripts
    window.dispatchEvent(new CustomEvent("emberlin:consent", { detail: state }));

    if (state.analytics && typeof window.emberlinLoadAnalytics === "function") {
      window.emberlinLoadAnalytics();
    }
  }

  function buildBanner() {
    const wrap = document.createElement("div");
    wrap.className = "cookie-banner";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-live", "polite");
    wrap.setAttribute("aria-label", "Cookievoorkeuren");
    wrap.innerHTML = `
      <div class="cookie-banner-inner">
        <div class="cookie-banner-text">
          <h3>Wij gebruiken cookies</h3>
          <p>
            We gebruiken functionele cookies om de website te laten werken en — met uw
            toestemming — analytische cookies om de site te verbeteren. Lees meer in onze
            <a href="cookies.html">cookieverklaring</a> en
            <a href="privacy.html">privacyverklaring</a>.
          </p>
        </div>
        <div class="cookie-banner-actions">
          <button type="button" class="btn btn-ghost" data-action="reject">Weigeren</button>
          <button type="button" class="btn btn-ghost" data-action="settings">Instellingen</button>
          <button type="button" class="btn btn-primary" data-action="accept-all">Alles accepteren</button>
        </div>
      </div>
    `;
    return wrap;
  }

  function buildModal(state) {
    const overlay = document.createElement("div");
    overlay.className = "cookie-modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Cookie-instellingen");
    overlay.innerHTML = `
      <div class="cookie-modal">
        <button type="button" class="cookie-modal-close" aria-label="Sluiten">×</button>
        <h3>Cookie-instellingen</h3>
        <p class="cookie-modal-lead">
          Bepaal zelf welke cookies u accepteert. U kunt uw keuze later altijd aanpassen
          via de link <em>Cookie-instellingen</em> onderaan elke pagina.
        </p>

        <div class="cookie-option">
          <div class="cookie-option-head">
            <label class="cookie-toggle">
              <input type="checkbox" checked disabled />
              <span class="cookie-toggle-slider"></span>
            </label>
            <div>
              <strong>Functioneel</strong>
              <span class="cookie-option-badge">Verplicht</span>
            </div>
          </div>
          <p>Noodzakelijk voor de werking van de site, bijvoorbeeld om uw cookievoorkeuren te onthouden.</p>
        </div>

        <div class="cookie-option">
          <div class="cookie-option-head">
            <label class="cookie-toggle">
              <input type="checkbox" data-pref="analytics" ${state.analytics ? "checked" : ""} />
              <span class="cookie-toggle-slider"></span>
            </label>
            <div><strong>Analytisch</strong></div>
          </div>
          <p>Helpt ons begrijpen hoe de website wordt gebruikt, zodat we deze kunnen verbeteren. Geanonimiseerd waar mogelijk.</p>
        </div>

        <div class="cookie-option">
          <div class="cookie-option-head">
            <label class="cookie-toggle">
              <input type="checkbox" data-pref="marketing" ${state.marketing ? "checked" : ""} />
              <span class="cookie-toggle-slider"></span>
            </label>
            <div><strong>Marketing</strong></div>
          </div>
          <p>Op dit moment niet in gebruik. Wordt alleen geactiveerd wanneer wij externe advertenties of remarketing inzetten.</p>
        </div>

        <div class="cookie-modal-actions">
          <button type="button" class="btn btn-ghost" data-action="reject">Alles weigeren</button>
          <button type="button" class="btn btn-primary" data-action="save">Voorkeuren opslaan</button>
        </div>
      </div>
    `;
    return overlay;
  }

  function showBanner() {
    if (document.querySelector(".cookie-banner")) return;
    const banner = buildBanner();
    document.body.appendChild(banner);
    requestAnimationFrame(() => banner.classList.add("is-visible"));

    banner.addEventListener("click", (e) => {
      const action = e.target.dataset && e.target.dataset.action;
      if (!action) return;
      if (action === "accept-all") {
        writeConsent({ analytics: true, marketing: true });
        removeBanner(banner);
      } else if (action === "reject") {
        writeConsent({ analytics: false, marketing: false });
        removeBanner(banner);
      } else if (action === "settings") {
        removeBanner(banner);
        showModal();
      }
    });
  }

  function removeBanner(banner) {
    banner.classList.remove("is-visible");
    setTimeout(() => banner.remove(), 200);
  }

  function showModal() {
    if (document.querySelector(".cookie-modal-overlay")) return;
    const current = readConsent() || defaultConsent;
    const overlay = buildModal(current);
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add("is-visible"));

    const close = () => {
      overlay.classList.remove("is-visible");
      setTimeout(() => overlay.remove(), 200);
    };

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        close();
        return;
      }
      const action = e.target.dataset && e.target.dataset.action;
      if (!action) {
        if (e.target.closest(".cookie-modal-close")) close();
        return;
      }
      if (action === "save") {
        const inputs = overlay.querySelectorAll("input[data-pref]");
        const next = {};
        inputs.forEach((i) => (next[i.dataset.pref] = i.checked));
        writeConsent(next);
        close();
      } else if (action === "reject") {
        writeConsent({ analytics: false, marketing: false });
        close();
      }
    });

    document.addEventListener("keydown", function escClose(ev) {
      if (ev.key === "Escape") {
        close();
        document.removeEventListener("keydown", escClose);
      }
    });
  }

  function bindSettingsLinks() {
    document.querySelectorAll("[data-cookie-settings]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        showModal();
      });
    });
  }

  function init() {
    const existing = readConsent();
    if (existing) {
      applyConsent(existing);
    } else {
      // Default: only functional, no tracking until user decides
      applyConsent(defaultConsent);
      showBanner();
    }
    bindSettingsLinks();
  }

  // Public API for other scripts
  window.EmberlinConsent = {
    get: () => readConsent() || defaultConsent,
    set: writeConsent,
    openSettings: showModal,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
