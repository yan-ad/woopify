export function normalizeColor(value: string, alpha = false): string {
  let rgb: string;
  let opacity = 255;
  if (/^#[\da-f]{3,4}$/i.test(value)) {
    const expanded = Array.from(value.slice(1))
      .map((char) => char + char)
      .join('');
    rgb = expanded.slice(0, 6);
    if (expanded.length === 8) opacity = parseInt(expanded.slice(6), 16);
  } else if (/^#(?:[\da-f]{6}|[\da-f]{8})$/i.test(value)) {
    rgb = value.slice(1, 7);
    if (value.length === 9) opacity = parseInt(value.slice(7), 16);
  } else {
    const match = value.match(
      /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d*\.?\d+))?\s*\)$/i,
    );
    if (!match) return value;
    const channels = match.slice(1, 4).map(Number);
    if (channels.some((channel) => channel > 255)) return value;
    rgb = channels.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('');
    if (match[4] !== undefined) {
      const fraction = Number(match[4]);
      if (fraction > 1) return value;
      opacity = Math.round(fraction * 255);
    }
  }
  return `#${rgb}${alpha ? opacity.toString(16).padStart(2, '0') : ''}`.toUpperCase();
}
