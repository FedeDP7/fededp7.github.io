// The generated SVG and the gesture layer share the same points and ink.
(() => {
  const hero = document.querySelector(".atlas");
  const drawing = hero?.querySelector(".atlas__drawing");
  if (!drawing) return;
  const nav = document.getElementById("nav");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = matchMedia("(max-width: 700px) and (orientation: portrait)");
  const canvas = document.createElement("canvas");
  canvas.className = "atlas__canvas";
  canvas.hidden = true;
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  if (context) drawing.before(canvas);

  let width, height, ink, stroke, groups;
  let dirty = true;
  let x = 0, y = 0, targetX = 0, targetY = 0, gain = 0, targetGain = 0;
  let frame = 0, lastTime = 0, touchId = null, deforming = false;
  const clamp = value => Math.max(-1, Math.min(1, value));
  const trailStyle = { duration: 670, radius: .122, opacity: .68, thickness: 1.36, decay: 1.78, interval: 47 };
  const supportsTrail = typeof Path2D === "function";
  const trail = [];
  const poses = new Map();
  let pointer = null;
  let pointerChanged = false;
  let pendingSample = null;
  let litInk;
  let visible = true;

  function sampleTrail(time) {
    while (trail.length && time - trail[0].time >= trailStyle.duration) trail.shift();
    if (!pendingSample) return;
    const previous = trail.at(-1);
    if (previous && time - previous.time < trailStyle.interval) return;
    const sample = pendingSample;
    pendingSample = null;
    if (previous && Math.hypot((sample.x - previous.x) * width, (sample.y - previous.y) * height) < 6) return;
    trail.push({ ...sample, time });
  }

  // Join nearby gesture samples so the light follows the stroke between pointer events.
  function projectTrail(time) {
    const radius = Math.max(34, Math.min(148, Math.min(width, height) * trailStyle.radius));
    return trail.map((sample, index) => {
      const previous = trail[index - 1];
      const px = sample.x * width;
      const py = sample.y * height;
      const fromX = previous ? previous.x * width : px;
      const fromY = previous ? previous.y * height : py;
      const dx = px - fromX, dy = py - fromY;
      const squaredLength = dx * dx + dy * dy;
      const connect = previous && sample.time - previous.time < trailStyle.interval * 2.6
        && squaredLength < (radius * 1.8) ** 2;
      const startX = connect ? fromX : px, startY = connect ? fromY : py;
      return {
        x: startX, y: startY,
        left: Math.min(startX, px) - radius, right: Math.max(startX, px) + radius,
        top: Math.min(startY, py) - radius, bottom: Math.max(startY, py) + radius,
        dx: connect ? dx : 0, dy: connect ? dy : 0,
        inverseLength: connect && squaredLength ? 1 / squaredLength : 0,
        inverseRadius: 1 / (radius * radius * (sample.strength === 1 ? 1 : .72)),
        energy: (1 - (time - sample.time) / trailStyle.duration) ** trailStyle.decay
          * (sample.strength === 1 ? 1 : .84)
      };
    });
  }

  function lightAt(px, py, segments) {
    let light = 0;
    for (const segment of segments) {
      if (segment.energy <= light || px < segment.left || px > segment.right || py < segment.top || py > segment.bottom) continue;
      const x = px - segment.x, y = py - segment.y;
      const along = Math.max(0, Math.min(1, (x * segment.dx + y * segment.dy) * segment.inverseLength));
      const dx = x - along * segment.dx, dy = y - along * segment.dy;
      const reach = 1 - (dx * dx + dy * dy) * segment.inverseRadius;
      if (reach > 0) light = Math.max(light, reach * reach * segment.energy);
    }
    return light;
  }

  function markSegment(bands, x, y, nextX, nextY, segments, opacity) {
    const light = lightAt((x + nextX) * .5, (y + nextY) * .5, segments) * opacity;
    const level = Math.min(bands.length, Math.round(light * bands.length));
    if (!level) return;
    const band = bands[level - 1] ??= new Path2D();
    band.moveTo(x, y);
    band.lineTo(nextX, nextY);
  }

  function geometry() {
    const name = portrait.matches ? "portrait" : "wide";
    if (poses.has(name)) return poses.get(name);
    const pose = drawing.querySelector(`[data-pose="${name}"]`);
    const contours = [...pose.querySelectorAll("path")].map(path => ({
      opacity: Number(path.getAttribute("stroke-opacity")),
      curves: path.getAttribute("d").split("Z").filter(Boolean).map(curve => {
        const points = Float32Array.from(curve.match(/-?\d+(?:\.\d+)?/g), point => Number(point) / 1000);
        const folds = new Float64Array(points.length / 2);
        for (let i = 0; i < points.length; i += 2) {
          folds[i / 2] = .64 + .36 * Math.sin(i / points.length * 6 * Math.PI + .8);
        }
        return { points, folds };
      })
    }));
    poses.set(name, contours);
    return contours;
  }

  function prepareCanvas() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const style = getComputedStyle(drawing);
    ink = style.color;
    stroke = parseFloat(style.getPropertyValue("--fold-stroke"));
    litInk = document.documentElement.dataset.theme === "dark" ? "#ffc193" : "#903619";
    groups = geometry();

    const ratio = Math.min(window.devicePixelRatio || 1, Math.sqrt(1500000 / (width * height)));
    const pixelWidth = Math.max(1, Math.round(width * ratio));
    const pixelHeight = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    dirty = false;
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    context.strokeStyle = ink;
    context.lineWidth = stroke;
    const cursorX = .5 + x * .5;
    const cursorY = .5 + y * .5;
    const segments = trail.length ? projectTrail(time) : [];
    // Batch highlights by opacity and reuse the deformed contour coordinates.
    const bands = segments.length ? new Array(10) : [];
    const reachX = Math.min(width * .031, 34);
    const reachY = Math.min(height * .056, 41);
    for (const { opacity, curves } of groups) {
      context.beginPath();
      context.globalAlpha = opacity;
      for (const { points, folds } of curves) {
        let startX, startY, previousX, previousY;
        for (let i = 0; i < points.length; i += 2) {
          const px = points[i], py = points[i + 1];
          const dx = px - cursorX, dy = py - cursorY;
          const weight = gain * Math.exp(-7 * dx * dx - 5.2 * dy * dy);
          const fold = folds[i / 2];
          const bendX = weight * (x * reachX + dx * 25 * fold);
          const bendY = weight * (y * reachY + dy * 28 * fold - 13 * fold);
          const drawX = px * width + bendX, drawY = py * height + bendY;
          if (i) {
            context.lineTo(drawX, drawY);
            if (bands.length) markSegment(bands, previousX, previousY, drawX, drawY, segments, .64 + .36 * opacity);
          } else {
            context.moveTo(drawX, drawY);
            startX = drawX;
            startY = drawY;
          }
          previousX = drawX;
          previousY = drawY;
        }
        if (bands.length) markSegment(bands, previousX, previousY, startX, startY, segments, .64 + .36 * opacity);
        context.closePath();
      }
      context.stroke();
    }
    context.strokeStyle = litInk;
    context.lineWidth = stroke * trailStyle.thickness;
    context.lineCap = "round";
    bands.forEach((band, index) => {
      context.globalAlpha = trailStyle.opacity * (index + 1) / bands.length;
      context.stroke(band);
    });
    context.lineCap = "butt";
    context.globalAlpha = 1;
    if (!deforming) {
      canvas.hidden = false;
      hero.classList.add("is-canvas-active");
      deforming = true;
    }
  }

  function restore() {
    cancelAnimationFrame(frame);
    frame = lastTime = 0;
    trail.length = 0;
    pointer = null;
    pointerChanged = false;
    pendingSample = null;
    x = y = targetX = targetY = gain = targetGain = 0;
    touchId = null;
    deforming = false;
    if (!canvas.hidden) {
      canvas.hidden = true;
      hero.classList.remove("is-canvas-active");
    }
  }

  function tick(time) {
    frame = 0;
    if (pointerChanged) {
      const rect = hero.getBoundingClientRect();
      targetX = clamp(2 * (pointer.x - rect.left) / rect.width - 1);
      targetY = clamp(2 * (pointer.y - rect.top) / rect.height - 1);
      if (supportsTrail) pendingSample = { x: .5 + targetX * .5, y: .5 + targetY * .5, strength: targetGain };
      pointerChanged = false;
    }
    const elapsed = lastTime ? Math.min(time - lastTime, 50) : 16.7;
    lastTime = time;
    const blend = 1 - Math.exp(-elapsed / (targetGain ? 196 : 278));
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    gain += (targetGain - gain) * blend;
    const settled = Math.max(Math.abs(x - targetX), Math.abs(y - targetY), Math.abs(gain - targetGain)) < .002;
    if (dirty) prepareCanvas();
    sampleTrail(time);
    if (settled && !targetGain && !trail.length && !pendingSample) { restore(); return; }
    draw(time);
    if (settled && !trail.length && !pendingSample) lastTime = 0;
    else schedule();
  }

  function schedule() {
    if (context && visible && !reduced.matches && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }

  if (context) {
    const invalidate = () => { dirty = true; if (deforming) schedule(); };
    new ResizeObserver(invalidate).observe(hero);
    new MutationObserver(invalidate).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-theme"]
    });
    portrait.addEventListener("change", invalidate);
    window.requestIdleCallback?.(() => {
      if (visible && !reduced.matches && !document.hidden) geometry();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) restore();
      }).observe(hero);
    }
  }

  function aim(event, strength) {
    if (!context || reduced.matches || !visible) return;
    if (pointer?.x === event.clientX && pointer.y === event.clientY && targetGain === strength) return;
    pointer = { x: event.clientX, y: event.clientY };
    pointerChanged = true;
    targetGain = strength;
    schedule();
  }

  function release() {
    touchId = null;
    pointerChanged = false;
    targetGain = 0;
    if (deforming || frame) schedule();
  }


  hero.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") {
      if (event.pointerId === touchId) aim(event, .45);
    } else {
      aim(event, 1);
    }
  }, { passive: true });
  hero.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch" || !event.isPrimary || reduced.matches || event.target.closest("a, button")) return;
    touchId = event.pointerId;
    aim(event, .45);
  }, { passive: true });
  hero.addEventListener("pointerleave", event => {
    if (!nav?.hasAttribute("data-over-atlas") || !nav.contains(event.relatedTarget)) release();
  });
  nav?.addEventListener("pointermove", event => {
    if (nav.hasAttribute("data-over-atlas") && event.pointerType !== "touch") aim(event, 1);
  }, { passive: true });
  nav?.addEventListener("pointerleave", event => {
    if (!hero.contains(event.relatedTarget)) release();
  });
  if (nav && "IntersectionObserver" in window) {
    let observer;
    function observeNavBoundary() {
      observer?.disconnect();
      const scrollInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const edge = Math.max(nav.offsetHeight, scrollInset) + 1;
      observer = new IntersectionObserver(([entry]) => {
        nav.toggleAttribute("data-over-atlas", entry.isIntersecting);
        if (!entry.isIntersecting) release();
      }, { rootMargin: `-${edge}px 0px 0px` });
      observer.observe(hero);
    }
    observeNavBoundary();
    window.addEventListener("resize", observeNavBoundary, { passive: true });
  }
  window.addEventListener("pointerup", event => {
    if (event.pointerId === touchId) release();
  }, { passive: true });
  window.addEventListener("pointercancel", event => {
    if (event.pointerId === touchId) release();
  }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) restore(); });
  window.addEventListener("pagehide", restore);
  reduced.addEventListener("change", restore);
})();
