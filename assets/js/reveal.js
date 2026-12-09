(() => {
  if (!("IntersectionObserver" in window)) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const textStep = 45;
  const revealAhead = 48;
  const titleSelector = "main > section:not(.atlas) :is(h2,h3):not(.sr-only)";
  const textSelector = "main > section:not(.atlas) p:not(details p)";
  const imageSelector = ".thesis__preview > a, #hackathon .project__preview > a";
  const entries = new Map([...document.querySelectorAll(
    `${titleSelector}, ${textSelector}, ${imageSelector}`
  )].map(node => [node, {
    node,
    kind: node.matches(titleSelector) ? "title" : node.matches(imageSelector) ? "image" : "text",
    group: node.closest(".project, .section__head, .about__intro, .journey, #thesis, #contact") || node.parentElement,
    seen: false,
    effect: null
  }]));
  const nextTextStart = new Map();
  let navigationTimer = 0;
  let observer;

  function finish(entry) {
    entry.seen = true;
    observer?.unobserve(entry.node);
    entry.waitingForImage = false;
    clearEffect(entry);
  }

  function clearEffect(entry) {
    if (!entry.effect) return;
    entry.node.classList.remove(entry.effect);
    entry.node.style.removeProperty("--reveal-delay");
    entry.effect = null;
  }

  function animate(entry, effect, delay = 0) {
    entry.effect = effect;
    if (delay) entry.node.style.setProperty("--reveal-delay", `${delay}ms`);
    entry.node.classList.add(effect);
  }

  async function revealImage(entry) {
    const image = entry.node.querySelector("img");
    entry.waitingForImage = true;
    try {
      if (!image.complete || !image.naturalWidth) await image.decode();
    } catch {
      entry.waitingForImage = false;
      return;
    }

    if (!entry.waitingForImage) return;
    entry.waitingForImage = false;
    const { top } = entry.node.getBoundingClientRect();
    if (reduced.matches || document.hidden || navigationTimer || entry.node.contains(document.activeElement)
      || top < innerHeight || top > innerHeight + revealAhead) return;
    animate(entry, entry.node.closest("#hackathon") ? "reveal-from-left" : "reveal-from-bottom");
  }

  function reveal(records) {
    const visible = new Map(records.filter(record => record.isIntersecting).map(record => [record.target, record]));
    const now = performance.now();
    // Keep document order when several elements cross the same boundary in one frame.
    for (const entry of entries.values()) {
      const { node, kind, group } = entry;
      if (entry.seen || !visible.has(node)) continue;
      entry.seen = true;
      observer.unobserve(node);
      // A fast jump can cross the entire entry margin. Keep arrivals already on screen at rest.
      if (reduced.matches || document.hidden || navigationTimer || node.contains(document.activeElement)
        || visible.get(node).boundingClientRect.top < innerHeight) continue;

      if (kind === "title") {
        animate(entry, "reveal-title");
        nextTextStart.set(group, Math.max(nextTextStart.get(group) ?? now, now + 55));
      } else if (kind === "text") {
        const delay = Math.min(135, Math.max(0, (nextTextStart.get(group) ?? now) - now));
        animate(entry, "reveal-text", delay);
        nextTextStart.set(group, now + delay + textStep);
      } else {
        revealImage(entry);
      }
    }
  }

  function observeUnseen() {
    observer?.disconnect();
    if (reduced.matches) return;
    observer = new IntersectionObserver(reveal, { rootMargin: `0px 0px ${revealAhead}px 0px` });
    for (const entry of entries.values()) {
      if (!entry.seen && entry.node.getBoundingClientRect().top >= innerHeight) observer.observe(entry.node);
    }
  }

  function finishDestination(hash) {
    if (!hash || hash === "#") return;
    let destination;
    try { destination = document.getElementById(decodeURIComponent(hash.slice(1))); }
    catch { return; }
    if (!destination) return;
    const top = destination.getBoundingClientRect().top;
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const visible = innerHeight - inset;
    for (const entry of entries.values()) {
      if (entry.node.contains(destination) ||
        (destination.contains(entry.node) && entry.node.getBoundingClientRect().top - top < visible)) finish(entry);
    }
  }

  function endNavigation() {
    clearTimeout(navigationTimer);
    navigationTimer = 0;
    window.removeEventListener("scroll", holdNavigation);
    window.removeEventListener("wheel", endNavigation);
    window.removeEventListener("touchmove", endNavigation);
    window.removeEventListener("keydown", resumeOnScrollKey);
  }

  function resumeOnScrollKey(event) {
    if (!event.defaultPrevented && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
      endNavigation();
    }
  }

  function holdNavigation() {
    clearTimeout(navigationTimer);
    navigationTimer = setTimeout(endNavigation, 180);
  }

  function navigate(hash) {
    finishDestination(hash);
    for (const entry of entries.values()) if (entry.effect || entry.waitingForImage) finish(entry);
    nextTextStart.clear();
    window.addEventListener("scroll", holdNavigation, { passive: true });
    window.addEventListener("wheel", endNavigation, { passive: true });
    window.addEventListener("touchmove", endNavigation, { passive: true });
    window.addEventListener("keydown", resumeOnScrollKey);
    holdNavigation();
  }

  document.addEventListener("focusin", event => {
    for (const entry of entries.values()) if (entry.node.contains(event.target)) finish(entry);
  });
  function finishAnimation(event) {
    if (event.animationName !== "portfolio-reveal") return;
    const entry = entries.get(event.target) || entries.get(event.target.parentElement);
    if (entry) clearEffect(entry);
  }
  document.addEventListener("animationend", finishAnimation);
  document.addEventListener("animationcancel", finishAnimation);
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href^='#']");
    if (link) navigate(link.hash);
  });
  window.addEventListener("hashchange", () => navigate(location.hash));
  window.addEventListener("resize", observeUnseen, { passive: true });
  reduced.addEventListener("change", () => {
    for (const entry of entries.values()) if (entry.effect || entry.waitingForImage) finish(entry);
    observeUnseen();
  });
  requestAnimationFrame(() => {
    finishDestination(location.hash);
    observeUnseen();
  });
})();
