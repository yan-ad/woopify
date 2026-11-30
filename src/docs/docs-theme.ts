import { primaryTheme } from '../lib/theme';

const channels = (hex: string) =>
  [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
const toHex = (rgb: number[]) =>
  `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
function luminance(color: string) {
  const rgb = channels(color).map((channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
export function contrastRatio(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
function darkenToContrast(color: string, surface: string, minimum: number) {
  const rgb = channels(color);
  for (let percent = 100; percent >= 0; percent--) {
    const candidate = toHex(rgb.map((channel) => (channel * percent) / 100));
    if (contrastRatio(candidate, surface) >= minimum) return candidate;
  }
  return '#000000';
}
export function docsTheme(color: string) {
  const theme = primaryTheme(color);
  const codeBackground = toHex(channels(color).map((channel) => channel * 0.22 + 22 * 0.78));
  const codeHeader = toHex(channels(codeBackground).map((channel) => channel * 0.8));
  const codeForeground = toHex(channels(color).map((channel) => channel * 0.12 + 255 * 0.88));
  return {
    '--woopify-primary': theme.primary,
    '--woopify-primary-foreground': theme.foreground,
    '--woopify-primary-hover': theme.hover,
    '--woopify-primary-pressed': theme.pressed,
    '--woopify-code-background': codeBackground,
    '--woopify-code-header': codeHeader,
    '--woopify-code-foreground': codeForeground,
    '--woopify-code-border': toHex(channels(color).map((channel) => channel * 0.4 + 255 * 0.6)),
    '--woopify-sidebar-indicator': darkenToContrast(color, '#ffffff', 3),
    '--woopify-property-name': darkenToContrast(color, '#ffffff', 4.5),
  };
}
