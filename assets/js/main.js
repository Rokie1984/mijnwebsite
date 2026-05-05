(function () {
  "use strict";

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile nav toggle
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal-on-scroll for cards & timeline
  const revealTargets = document.querySelectorAll(".card, .tl-item");
  if ("IntersectionObserver" in window && revealTargets.length) {
    revealTargets.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(16px)";
      el.style.transition = "opacity 600ms ease, transform 600ms ease";
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealTargets.forEach((el) => io.observe(el));
  }

  // Contact form (Formspree-compatible)
  const form = document.querySelector(".contact-form");
  if (form) {
    const status = form.querySelector(".form-status");
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Honeypot
      const honeypot = form.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value) return;

      // Basic client-side validation
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const action = form.getAttribute("action") || "";
      const placeholder = action.includes("REPLACE_WITH_YOUR_ID");

      if (placeholder) {
        status.textContent =
          "Formulier nog niet gekoppeld — voeg je Formspree-endpoint toe in index.html.";
        status.className = "form-status error";
        return;
      }

      submitBtn.disabled = true;
      const originalLabel = submitBtn.textContent;
      submitBtn.textContent = "Versturen...";
      status.textContent = "";
      status.className = "form-status";

      try {
        const data = new FormData(form);
        const res = await fetch(action, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });

        if (res.ok) {
          form.reset();
          status.textContent =
            "Bedankt — je bericht is verzonden. Ik neem binnen één werkdag contact op.";
          status.className = "form-status success";
        } else {
          const json = await res.json().catch(() => ({}));
          const msg =
            (json && json.errors && json.errors.map((x) => x.message).join(", ")) ||
            "Er ging iets mis. Probeer het opnieuw of mail direct naar robert@emberlin.nl.";
          status.textContent = msg;
          status.className = "form-status error";
        }
      } catch (_err) {
        status.textContent =
          "Verbinding mislukt. Probeer het opnieuw of mail direct naar robert@emberlin.nl.";
        status.className = "form-status error";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }
})();
