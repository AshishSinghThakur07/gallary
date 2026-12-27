/**
 * Zero-dependency design token & WCAG 2.1 contrast verification script.
 * Ensures the centralized tokens in src/styles/tokens.css stay aligned with
 * accessibility contracts.
 */
import fs from 'node:fs';
import path from 'node:path';

const tokensPath = path.resolve('src/styles/tokens.css');
const tokensCss = fs.readFileSync(tokensPath, 'utf8');

function getToken(name) {
  const match = tokensCss.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) {
    throw new Error(`Missing or non-hex token ${name} in tokens.css`);
  }
  return match[1].toUpperCase();
}

function relativeLuminance(hex) {
  const clean = hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const ivory = getToken('--palette-ivory');
const navy = getToken('--palette-navy');
const orange = getToken('--palette-orange');
const orangeHover = getToken('--palette-orange-hover');
const orangeActive = getToken('--palette-orange-active');
const red = getToken('--palette-red');
const redHover = getToken('--palette-red-hover');
const white = getToken('--palette-white');
const slate = getToken('--palette-slate');
const slateInk = getToken('--palette-slate-ink');

const checks = [
  { name: 'Navy on Warm Ivory (primary text)', fg: navy, bg: ivory, min: 7.0 },
  { name: 'Warm Ivory on Navy (inverted text)', fg: ivory, bg: navy, min: 7.0 },
  { name: 'Navy on Pure White (form/card text)', fg: navy, bg: white, min: 7.0 },
  { name: 'Navy on Signature Orange (primary CTA)', fg: navy, bg: orange, min: 4.5 },
  { name: 'Navy on Orange Hover', fg: navy, bg: orangeHover, min: 4.5 },
  { name: 'Navy on Orange Active', fg: navy, bg: orangeActive, min: 4.5 },
  { name: 'Signature Orange on Navy (dark accent)', fg: orange, bg: navy, min: 4.5 },
  { name: 'Slate Ink on Warm Ivory (secondary text)', fg: slateInk, bg: ivory, min: 4.5 },
  { name: 'Muted Slate on Pure White (neutral metadata)', fg: slate, bg: white, min: 4.5 },
  { name: 'Editorial Red on Warm Ivory (artistic emphasis)', fg: red, bg: ivory, min: 4.5 },
  { name: 'Editorial Red on Pure White (error text)', fg: red, bg: white, min: 4.5 },
  { name: 'Red Hover on Warm Ivory', fg: redHover, bg: ivory, min: 4.5 },
  { name: 'Editorial Red on Navy (large/graphic >= 3.0)', fg: red, bg: navy, min: 3.0 },
];

let failed = false;
console.log('=== Exhibition UI Foundation — WCAG Contrast & Token Audit ===\n');
for (const c of checks) {
  const ratio = contrastRatio(c.fg, c.bg);
  const ok = ratio >= c.min;
  if (!ok) failed = true;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${ratio.toFixed(2)}:1  (min ${c.min.toFixed(1)}:1)  ${c.name}  [${c.fg} / ${c.bg}]`,
  );
}

console.log('\nNote (informational):');
console.log(
  `INFO  ${contrastRatio(slate, ivory).toFixed(3)}:1  Raw Muted Slate on Warm Ivory — below 4.50:1 by 0.001; --color-text-secondary intentionally maps to Slate Ink (${slateInk}).`,
);
console.log(
  `INFO  ${contrastRatio(white, orange).toFixed(2)}:1  White on Signature Orange — PROHIBITED; always use Deep Navy ink on orange buttons.`,
);

if (failed) {
  process.exit(1);
}
console.log('\nAll required contrast assertions passed.');
