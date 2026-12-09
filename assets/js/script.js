(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js");
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Optional persistence. */ } };
  const getSystemTheme = () => window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = () => {
    const light = root.dataset.theme === "light";
    themeToggle?.setAttribute("aria-label", root.lang === "en"
      ? (light ? "Switch to dark theme" : "Switch to light theme")
      : (light ? "Passa al tema scuro" : "Passa al tema chiaro"));
  };
  const chromeColor = document.querySelector('meta[name="theme-color"]');
  const applyTheme = theme => {
    root.dataset.theme = theme;
    if (chromeColor) chromeColor.content = theme === "light" ? "#f4efe5" : "#201b18";
    themeLabel();
  };
  applyTheme(read("fp.theme") || getSystemTheme());
  document.getElementById("themeToggle")?.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    applyTheme(next); save("fp.theme", next);
  });
  const menu = document.getElementById("navMenu");
  const toggle = document.getElementById("navToggle");
  const mobileMenu = matchMedia("(max-width: 700px)");
  const menuLabel = () => toggle?.setAttribute("aria-label", root.lang === "en"
    ? (menu?.classList.contains("is-open") ? "Close menu" : "Open menu")
    : (menu?.classList.contains("is-open") ? "Chiudi menu" : "Apri menu"));
  const setMenu = open => {
    if (!menu || !toggle) return;
    menu.classList.toggle("is-open", open);
    menu.inert = mobileMenu.matches && !open;
    toggle.setAttribute("aria-expanded", String(open));
    menuLabel();
  };
  const closeMenu = () => setMenu(false);
  toggle?.addEventListener("click", () => setMenu(!menu?.classList.contains("is-open")));
  mobileMenu.addEventListener("change", closeMenu);
  closeMenu();
  menu?.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu?.classList.contains("is-open")) { closeMenu(); toggle?.focus(); }
  });
  // The current section is both visible and announced without moving focus.
  const sectionLinks = [...(menu?.querySelectorAll('a[href^="#"]') || [])];
  const sectionTargets = sectionLinks.map(link => ({link, section:document.querySelector(link.getAttribute("href"))})).filter(item => item.section);
  let sectionFrame = 0;
  let activeSection = null;
  let sectionLine = 0;
  const updateSection = () => {
    const position = window.scrollY + sectionLine;
    let current = null;
    for (const item of sectionTargets) if (item.top <= position) current = item.link;
    if (current === activeSection) return;
    activeSection?.removeAttribute("aria-current");
    current?.setAttribute("aria-current", "location");
    activeSection = current;
  };
  const measureSections = () => {
    sectionFrame = 0;
    const scrollY = window.scrollY;
    sectionLine = window.innerHeight * .35;
    for (const item of sectionTargets) item.top = scrollY + item.section.getBoundingClientRect().top;
    updateSection();
  };
  const scheduleSection = () => {
    if (!sectionFrame) sectionFrame = requestAnimationFrame(measureSections);
  };
  if (sectionTargets.length) {
    window.addEventListener("scroll", updateSection, { passive:true });
    window.addEventListener("resize", scheduleSection);
    if ("ResizeObserver" in window) {
      const layout = new ResizeObserver(scheduleSection);
      for (const section of document.querySelectorAll("main, main > section")) layout.observe(section);
    }
    measureSections();
  }
  // Each message keeps a static Italian fallback, including when scripts or storage fail.
  const messages = [...document.querySelectorAll("[data-en]")].map(el => ({ el, it: el.innerHTML, en: el.dataset.en }));
  const labels = [...document.querySelectorAll("[data-en-aria]")].map(el => ({ el, it: el.getAttribute("aria-label"), en: el.dataset.enAria }));
  const imageLabels = [...document.querySelectorAll("[data-en-alt]")].map(el => ({el, it:el.alt, en:el.dataset.enAlt}));
  const meta = document.querySelector('meta[name="description"]');
  const descriptions = {
    it: "Federico Del Pup — laureato in Informatica a Udine, studente di Computer Science a Padova. Progetti personali e sviluppo web.",
    en: "Federico Del Pup — Computer Science graduate from Udine, Computer Science student in Padua. Personal projects and web development."
  };
  const setLanguage = lang => {
    root.lang = lang;
    imageLabels.forEach(({el,it,en}) => { el.alt = lang === "en" ? en : it; });
    messages.forEach(({el,it,en}) => { el.innerHTML = lang === "en" ? en : it; });
    labels.forEach(({el,it,en}) => el.setAttribute("aria-label", lang === "en" ? en : it));
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if (meta && document.getElementById("home")) meta.content = descriptions[lang];
    menuLabel();
    themeLabel();
    if (sectionTargets.length) scheduleSection();
  };
  const requested = new URLSearchParams(location.search).get("lang");
  const initial = requested === "en" || requested === "it" ? requested : read("fp.lang");
  setLanguage(initial === "en" ? "en" : "it");
  document.querySelectorAll("[data-lang]").forEach(button => button.addEventListener("click", () => {
    setLanguage(button.dataset.lang); save("fp.lang", button.dataset.lang);
    const url = new URL(location.href); url.searchParams.set("lang", button.dataset.lang);
    history.replaceState(null, "", url);
  }));
  const year = document.getElementById("year"); if (year) year.textContent = new Date().getFullYear();
})();
