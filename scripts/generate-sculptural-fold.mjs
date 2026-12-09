import { readFileSync, writeFileSync } from "node:fs";

// The point set is projected once, then used by both the static SVG and the gesture renderer.
const views = {
  wide: { count: 16, sx: .54, sy: .62, cx: .454, cy: .512, angle: .24, pitch: .86, phase: .80 },
  portrait: { count: 12, sx: .56, sy: .58, cx: .515, cy: .49, angle: -.15, pitch: .92, phase: .50 }
};

function makePaths(view) {
  const tones = new Map();
  for (let line = 0; line < view.count; line++) {
    // Smooth spacing at the edges of the ribbon without clustering the crossing points.
    const u = line / (view.count - 1) - .5;
    const spread = .91 * u + .36 * u ** 3;
    const tone = [.49, .62, .74, .82][Math.min(3, Math.floor(4 * (1 - 2 * Math.abs(u))))];
    const points = [];
    for (let i = 0; i < 216; i++) {
      const t = i * 4 * Math.PI / 216;
      const twist = 1.5 * t + view.phase + 1.16 * spread;
      const tube = .25 + .16 * spread;
      const radius = .64 + tube * Math.cos(twist);
      const x = radius * Math.cos(t);
      const y = radius * Math.sin(t);
      const z = tube * Math.sin(twist);
      const perspective = 1 / (1 - .52 * (z + .24 * x));
      const px = .96 * x - view.angle * y + .42 * z;
      const py = view.angle * x + view.pitch * y - .55 * z;
      points.push(`${(1000 * (view.cx + view.sx * px * perspective)).toFixed(1)} ${(1000 * (view.cy + view.sy * py * perspective)).toFixed(1)}`);
    }
    const contour = `M${points.join("L")}Z`;
    tones.set(tone, (tones.get(tone) || "") + contour);
  }
  return [...tones].map(([tone, d]) => `      <path vector-effect="non-scaling-stroke" stroke-opacity="${tone}" d="${d}"/>`).join("\n");
}

const file = new URL("../index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const opening = /<svg class="atlas__drawing"[^>]*>[\s\S]*?<\/svg>/;
if (!opening.test(html)) throw new Error("Missing Hero drawing");
const art = `<svg class="atlas__drawing" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
${Object.entries(views).map(([name, view]) => `    <g class="atlas__contours" data-pose="${name}">
${makePaths(view)}
    </g>`).join("\n")}
  </svg>`;
writeFileSync(file, html.replace(opening, () => art));
