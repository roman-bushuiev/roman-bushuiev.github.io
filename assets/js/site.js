// Small interactions for the home page. Styles live in _sass/_fonts.scss
// ("Interactions").
(function () {
  // 1. "Email" copies the address instead of opening a mail app, and briefly
  //    reads "Copied". Falls back to the normal mailto link if the clipboard
  //    is unavailable.
  const email = document.querySelector('.masthead-links a[href^="mailto:"]');
  if (email && navigator.clipboard && window.isSecureContext) {
    const address = decodeURIComponent(email.getAttribute("href").slice("mailto:".length));
    email.title = "Copy " + address;

    const status = document.createElement("span"); // announces the copy to screen readers
    status.className = "sr-only";
    status.setAttribute("aria-live", "polite");
    email.after(status);

    let timer;
    email.addEventListener("click", (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(address).then(
        () => {
          email.classList.add("is-copied");
          status.textContent = "Email address copied";
          clearTimeout(timer);
          timer = setTimeout(() => {
            email.classList.remove("is-copied");
            status.textContent = "";
          }, 1600);
        },
        () => {
          window.location.href = email.href;
        }
      );
    });
  }

  // 2. Lightbox for [data-zoomable] images. Opens a fresh full-resolution copy
  //    (data-zoom-src) laid out at its final size. Scaling the thumbnail up with
  //    a CSS transform, as medium-zoom does, comes out blurry in Safari.
  const zoomables = document.querySelectorAll("img[data-zoomable]");
  if (zoomables.length) {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.hidden = true;
    const full = document.createElement("img");
    full.className = "lightbox-img";
    box.append(full);
    document.body.append(box);

    // Fit the screen, but enlarge at most 1.5x so small files stay sharp.
    const MAX_UPSCALE = 1.5;
    const fit = () => {
      if (!full.naturalWidth) return;
      const pad = parseFloat(getComputedStyle(box).paddingLeft) * 2;
      const k = Math.min(
        (box.clientWidth - pad) / full.naturalWidth,
        (box.clientHeight - pad) / full.naturalHeight,
        MAX_UPSCALE
      );
      full.style.width = Math.round(full.naturalWidth * k) + "px";
      full.style.height = Math.round(full.naturalHeight * k) + "px";
    };
    full.addEventListener("load", fit);
    window.addEventListener("resize", fit);

    let opener = null;
    const close = () => {
      if (box.hidden || !box.classList.contains("is-open")) return;
      box.classList.remove("is-open");
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close);
      setTimeout(() => {
        box.hidden = true;
        full.removeAttribute("src");
      }, 250);
      if (opener) opener.focus({ preventScroll: true });
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };

    zoomables.forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      const open = () => {
        opener = img;
        box.hidden = false; // visible first, so fit() can measure the box
        full.removeAttribute("style");
        full.alt = img.alt || "";
        full.src = img.dataset.zoomSrc || img.currentSrc || img.src;
        if (full.complete) fit();
        box.focus();
        requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("is-open")));
        document.addEventListener("keydown", onKey);
        window.addEventListener("scroll", close, { passive: true });
      };
      img.addEventListener("click", open);
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
    box.tabIndex = -1;
    box.addEventListener("click", close);
  }

  // 3. Scroll reveal: sections, news items and papers that start below the
  //    fold fade in and rise slightly the first time they come into view.
  //    Anything already on screen at load is left alone, so nothing flashes.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) return;

  const STAGGER_MS = 80;
  const targets = document.querySelectorAll(
    ".home .section:not(.section-about), .news-item, .publications ol.bibliography > li, .site-footer"
  );
  const pending = [...targets].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
  pending.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = order++ * STAGGER_MS + "ms";
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  pending.forEach((el) => observer.observe(el));
})();
