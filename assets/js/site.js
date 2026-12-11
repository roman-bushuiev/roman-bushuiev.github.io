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

  // 2. Scroll reveal: sections, news items and papers that start below the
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
