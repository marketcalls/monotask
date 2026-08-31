/**
 * Monochrome gluestack-ui theme.
 *
 * The stock gluestack palette is full of hues. Rather than restyle every
 * component one by one, we remap every chromatic token family onto a single
 * neutral ramp, so anything pulled out of the library renders in black, white
 * or grey by default.
 */

import { config as baseConfig } from '@gluestack-ui/config';

/** Neutral ramp: index 0 is white, 950 is near-black. */
export const ramp = {
  0: '#FFFFFF',
  50: '#FAFAFA',
  100: '#F4F4F5',
  200: '#E4E4E7',
  300: '#D4D4D8',
  400: '#A1A1AA',
  500: '#71717A',
  600: '#52525B',
  700: '#3F3F46',
  800: '#27272A',
  900: '#18181B',
  950: '#0A0A0B',
} as const;

const rampSteps = Object.keys(ramp)
  .map(Number)
  .sort((a, b) => a - b);

function nearestRampValue(step: number): string {
  const closest = rampSteps.reduce((best, current) =>
    Math.abs(current - step) < Math.abs(best - step) ? current : best,
  );
  return ramp[closest as keyof typeof ramp];
}

// Colour families that carry hue in the stock theme and must be neutralised.
const CHROMATIC_FAMILIES = [
  'primary',
  'secondary',
  'tertiary',
  'error',
  'success',
  'warning',
  'info',
  'rose',
  'pink',
  'fuchsia',
  'purple',
  'violet',
  'indigo',
  'blue',
  'lightBlue',
  'darkBlue',
  'cyan',
  'teal',
  'emerald',
  'green',
  'lime',
  'yellow',
  'amber',
  'orange',
  'red',
  'warmGray',
  'trueGray',
  'coolGray',
  'blueGray',
];

const familyPattern = new RegExp(`^(${CHROMATIC_FAMILIES.join('|')})(\d+)$`);

function monochromeColors(source: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = { ...source };

  for (const [token, value] of Object.entries(source)) {
    const match = familyPattern.exec(token);
    if (match) {
      result[token] = nearestRampValue(Number(match[2]));
      continue;
    }
    // Keep the semantic light/dark families but flatten any residual hue.
    if (/^(background|text|border)(Light|Dark)(Error|Warning|Success|Info|Muted)?\d+$/.test(token)) {
      const step = Number(token.match(/\d+$/)?.[0] ?? 500);
      result[token] = nearestRampValue(step);
      continue;
    }
    void value;
  }

  result.white = '#FFFFFF';
  result.black = '#0A0A0B';
  return result;
}

export const theme = {
  ...baseConfig,
  tokens: {
    ...baseConfig.tokens,
    colors: monochromeColors(baseConfig.tokens.colors as Record<string, string>),
  },
};

/**
 * Semantic palette used directly by screens. Keeping these named makes the
 * intent of a colour obvious at the call site.
 */
export const palette = {
  bg: ramp[0],
  bgSubtle: ramp[50],
  surface: ramp[0],
  surfaceAlt: ramp[100],
  border: ramp[200],
  borderStrong: ramp[300],
  textMuted: ramp[500],
  textSecondary: ramp[600],
  text: ramp[950],
  inverse: ramp[0],
  ink: ramp[950],
} as const;
