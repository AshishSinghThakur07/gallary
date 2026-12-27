/**
 * Structured design-token catalog for documentation, Style Guide inspection,
 * and automated WCAG contrast verification. Values stay synchronized with
 * src/styles/tokens.css.
 */

export interface ColorSwatch {
  name: string;
  token: string;
  hex: string;
  role: string;
  share?: string;
  group: 'primary' | 'neutral' | 'derived';
}

export const COLOR_SWATCHES: ColorSwatch[] = [
  {
    name: 'Warm Ivory',
    token: '--palette-ivory',
    hex: '#F7F4EC',
    role: 'Primary editorial canvas & warm paper surface',
    share: '~60% (with neutrals)',
    group: 'primary',
  },
  {
    name: 'Deep Navy',
    token: '--palette-navy',
    hex: '#101B35',
    role: 'Primary ink, structural borders, buttons & dark sections',
    share: '~25%',
    group: 'primary',
  },
  {
    name: 'Signature Orange',
    token: '--palette-orange',
    hex: '#FF8500',
    role: 'Brand identity accent, primary buttons & geometric marks',
    share: '~10%',
    group: 'primary',
  },
  {
    name: 'Editorial Red',
    token: '--palette-red',
    hex: '#C93632',
    role: 'Selective artistic emphasis, italic headlines & error states',
    share: '~5%',
    group: 'primary',
  },
  {
    name: 'Pure White',
    token: '--palette-white',
    hex: '#FFFFFF',
    role: 'Secondary crisp surface, inputs & photography contrast beds',
    group: 'neutral',
  },
  {
    name: 'Muted Slate',
    token: '--palette-slate',
    hex: '#68717D',
    role: 'Neutral metadata on white (4.94:1), dividers & icons',
    group: 'neutral',
  },
  {
    name: 'Slate Ink',
    token: '--palette-slate-ink',
    hex: '#59626E',
    role: 'AA+ secondary body text on Warm Ivory (5.62:1)',
    group: 'derived',
  },
  {
    name: 'Ivory Subtle',
    token: '--palette-ivory-subtle',
    hex: '#EFEAE0',
    role: 'Subtle band contrast, skeleton tracks & placeholder frames',
    group: 'derived',
  },
  {
    name: 'Ivory Rule',
    token: '--palette-ivory-rule',
    hex: '#D9D3C4',
    role: '1px printed editorial dividers on Warm Ivory',
    group: 'derived',
  },
  {
    name: 'Navy Elevated',
    token: '--palette-navy-elevated',
    hex: '#1A2847',
    role: 'Layered surface within Deep Navy chapters',
    group: 'derived',
  },
  {
    name: 'Orange Hover',
    token: '--palette-orange-hover',
    hex: '#E67700',
    role: 'Primary CTA hover state (5.69:1 with Navy ink)',
    group: 'derived',
  },
  {
    name: 'Red Hover',
    token: '--palette-red-hover',
    hex: '#A82B28',
    role: 'Editorial emphasis hover / active ink (6.28:1 on Ivory)',
    group: 'derived',
  },
];

export interface ContrastPair {
  label: string;
  fgName: string;
  fgHex: string;
  bgName: string;
  bgHex: string;
  usage: string;
  allowed: 'all' | 'large-or-graphic' | 'prohibited';
}

export const CONTRAST_PAIRS: ContrastPair[] = [
  {
    label: 'Primary Canvas',
    fgName: 'Deep Navy',
    fgHex: '#101B35',
    bgName: 'Warm Ivory',
    bgHex: '#F7F4EC',
    usage: 'Default headings, body copy, navigation, borders',
    allowed: 'all',
  },
  {
    label: 'Inverted Chapter',
    fgName: 'Warm Ivory',
    fgHex: '#F7F4EC',
    bgName: 'Deep Navy',
    bgHex: '#101B35',
    usage: 'Dark editorial sections, footers, inverted actions',
    allowed: 'all',
  },
  {
    label: 'Secondary Paper',
    fgName: 'Deep Navy',
    fgHex: '#101B35',
    bgName: 'Pure White',
    bgHex: '#FFFFFF',
    usage: 'Form controls, white cards, crisp gallery plates',
    allowed: 'all',
  },
  {
    label: 'Primary Button',
    fgName: 'Deep Navy',
    fgHex: '#101B35',
    bgName: 'Signature Orange',
    bgHex: '#FF8500',
    usage: 'Primary CTAs, highlights, interactive badges',
    allowed: 'all',
  },
  {
    label: 'Brand on Dark',
    fgName: 'Signature Orange',
    fgHex: '#FF8500',
    bgName: 'Deep Navy',
    bgHex: '#101B35',
    usage: 'Editorial index numbers, links & accents on dark ground',
    allowed: 'all',
  },
  {
    label: 'Secondary Copy (Ivory)',
    fgName: 'Slate Ink',
    fgHex: '#59626E',
    bgName: 'Warm Ivory',
    bgHex: '#F7F4EC',
    usage: 'Captions, metadata & secondary text on ivory (AA+ safe)',
    allowed: 'all',
  },
  {
    label: 'Muted Slate (White)',
    fgName: 'Muted Slate',
    fgHex: '#68717D',
    bgName: 'Pure White',
    bgHex: '#FFFFFF',
    usage: 'Secondary labels & metadata on pure white surfaces',
    allowed: 'all',
  },
  {
    label: 'Artistic Emphasis',
    fgName: 'Editorial Red',
    fgHex: '#C93632',
    bgName: 'Warm Ivory',
    bgHex: '#F7F4EC',
    usage: 'Italic headline words, pull-quote accents, error text',
    allowed: 'all',
  },
  {
    label: 'Red on Dark',
    fgName: 'Editorial Red',
    fgHex: '#C93632',
    bgName: 'Deep Navy',
    bgHex: '#101B35',
    usage: 'Large display words (>=24px) & graphic marks only',
    allowed: 'large-or-graphic',
  },
  {
    label: 'Orange on Ivory',
    fgName: 'Signature Orange',
    fgHex: '#FF8500',
    bgName: 'Warm Ivory',
    bgHex: '#F7F4EC',
    usage: 'Graphic marks, asterisks & borders only — never body text',
    allowed: 'large-or-graphic',
  },
  {
    label: 'White on Orange',
    fgName: 'Pure White',
    fgHex: '#FFFFFF',
    bgName: 'Signature Orange',
    bgHex: '#FF8500',
    usage: 'Prohibited for text — use Deep Navy text on orange',
    allowed: 'prohibited',
  },
];

export interface SemanticTokenRow {
  category: string;
  token: string;
  mapsTo: string;
}

export const SEMANTIC_TOKEN_MAP: SemanticTokenRow[] = [
  { category: 'Background', token: '--color-bg-primary', mapsTo: 'Warm Ivory (#F7F4EC)' },
  { category: 'Background', token: '--color-bg-secondary', mapsTo: 'Pure White (#FFFFFF)' },
  { category: 'Background', token: '--color-bg-dark', mapsTo: 'Deep Navy (#101B35)' },
  { category: 'Text', token: '--color-text-primary', mapsTo: 'Deep Navy (#101B35)' },
  { category: 'Text', token: '--color-text-secondary', mapsTo: 'Slate Ink (#59626E)' },
  { category: 'Text', token: '--color-text-inverse', mapsTo: 'Warm Ivory (#F7F4EC)' },
  { category: 'Accent', token: '--color-accent-brand', mapsTo: 'Signature Orange (#FF8500)' },
  { category: 'Emphasis', token: '--color-accent-editorial', mapsTo: 'Editorial Red (#C93632)' },
  { category: 'Border', token: '--color-border-subtle', mapsTo: 'Ivory Rule (#D9D3C4)' },
  { category: 'Border', token: '--color-border-strong', mapsTo: 'Deep Navy (#101B35)' },
  { category: 'Focus', token: '--color-focus-ring', mapsTo: 'Signature Orange (#FF8500) + Navy dual ring' },
  { category: 'Disabled', token: '--color-disabled-bg / -fg', mapsTo: 'Navy 7% tint / Slate Ink (#59626E)' },
];

export const SPACING_SCALE = [
  { name: 'space-1', px: 4, token: '--space-1' },
  { name: 'space-2', px: 8, token: '--space-2' },
  { name: 'space-3', px: 12, token: '--space-3' },
  { name: 'space-4', px: 16, token: '--space-4' },
  { name: 'space-6', px: 24, token: '--space-6' },
  { name: 'space-8', px: 32, token: '--space-8' },
  { name: 'space-10', px: 40, token: '--space-10' },
  { name: 'space-12', px: 48, token: '--space-12' },
  { name: 'space-16', px: 64, token: '--space-16' },
  { name: 'space-20', px: 80, token: '--space-20' },
  { name: 'space-24', px: 96, token: '--space-24' },
  { name: 'space-30', px: 120, token: '--space-30' },
  { name: 'space-40', px: 160, token: '--space-40' },
] as const;

export const TYPE_SCALE_SPEC = [
  { role: 'Hero Display', token: '--text-hero', family: 'Space Grotesk', weights: '700', desktop: '112–156px', mobile: '48–64px', sample: 'Inquiry & Form' },
  { role: 'Large Statement', token: '--text-statement', family: 'Space Grotesk', weights: '600', desktop: '88–120px', mobile: '40–56px', sample: 'Making Ideas Visible' },
  { role: 'Section Heading', token: '--text-section', family: 'Space Grotesk', weights: '600', desktop: '64–96px', mobile: '34–48px', sample: 'Curated Disciplines' },
  { role: 'Subsection Heading', token: '--text-subsection', family: 'Space Grotesk', weights: '600', desktop: '40–56px', mobile: '26–32px', sample: 'Studio Architecture' },
  { role: 'Project Title', token: '--text-project', family: 'Space Grotesk', weights: '600', desktop: '32–48px', mobile: '26–32px', sample: 'Solar Desalination Rig' },
  { role: 'Subheading', token: '--text-subheading', family: 'Space Grotesk', weights: '500', desktop: '24–30px', mobile: '20–24px', sample: 'Grade XI Applied Physics' },
  { role: 'Body Text', token: '--text-body', family: 'Manrope', weights: '400–500', desktop: '16–18px', mobile: '15–16px', sample: 'An editorial showcase presenting student investigations across science, design, humanities and studio craft.' },
  { role: 'Navigation', token: '--text-nav', family: 'Manrope', weights: '500–600', desktop: '14–15px', mobile: '14px', sample: 'Programme · Projects · Archive · Visit' },
  { role: 'Editorial Label', token: '--text-label', family: 'Manrope', weights: '600', desktop: '11–13px', mobile: '11–12px', sample: 'CHAPTER 01 — FOUNDATION' },
] as const;

export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const rgb = [0, 2, 4].map((index) => {
    const channel = parseInt(clean.slice(index, index + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
