// Checks every theme in themes.css against WCAG AA. Run: npm run check:contrast
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/theme/themes.css", import.meta.url), "utf8");

const readTokens = (block) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));

const shared = readTokens(css.match(/\[data-theme\] \{([^}]*)\}/)[1]);
const themes = [...css.matchAll(/\[data-theme="([\w-]+)"\] \{([^}]*)\}/g)].map(([, id, block]) => [
  id,
  readTokens(block),
]);

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const surfaces = ["page", "surface", "surface-soft", "surface-strong", "tint"];
const pairs = [
  // [text, backgrounds, minimum ratio]
  ["ink", surfaces, 4.5],
  ["ink-soft", surfaces, 4.5],
  ["ink-muted", surfaces, 4.5],
  ["brand-text", ["page", "surface", "surface-soft", "tint"], 4.5],
  ["price", ["surface"], 4.5],
  ["on-brand", ["brand", "brand-hover"], 4.5],
  ["on-selected", ["selected"], 4.5],
  ["on-contrast", ["contrast"], 4.5],
  ["on-panel", ["panel"], 4.5],
  ["on-panel-muted", ["panel"], 4.5],
  ["panel-accent", ["panel"], 4.5],
  ["success", ["success-soft", "surface-soft"], 4.5],
  ["warning", ["warning-soft"], 4.5],
  ["danger", ["danger-soft", "surface"], 4.5],
  ["info", ["info-soft"], 4.5],
  ["on-warning-fill", ["warning-fill"], 4.5],
  ["on-danger-fill", ["danger-fill"], 4.5],
  // Graphics such as icons and photo rings need 3:1
  ["tomato", ["surface"], 3],
];

const expected = Object.keys(themes[0][1]);
let failures = 0;
for (const [id, own] of themes) {
  const tokens = { ...shared, ...own };
  const missing = expected.filter((name) => !(name in own));
  if (missing.length) {
    failures++;
    console.log(`FAIL ${id}: missing ${missing.join(", ")}`);
  }
  let lowest = Infinity;
  for (const [text, backgrounds, min] of pairs) {
    for (const background of backgrounds) {
      const ratio = contrast(tokens[text], tokens[background]);
      if (min === 4.5) lowest = Math.min(lowest, ratio);
      if (ratio < min) {
        failures++;
        console.log(`FAIL ${id}: ${text} on ${background} is ${ratio.toFixed(2)}, needs ${min}`);
      }
    }
  }
  console.log(`${id}: lowest text contrast ${lowest.toFixed(2)}`);
}
process.exit(failures ? 1 : 0);
