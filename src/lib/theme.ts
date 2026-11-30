function luminance(channels: number[]) {
  const linear = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}
const hex = (channels: number[]) =>
  `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;

/** Prefer light foregrounds on saturated colors; deepen the fill if white needs more contrast. */
export function primaryTheme(color: string) {
  if (!/^#[\da-f]{6}$/i.test(color))
    throw new Error('Primary color must be a six-digit hex color.');
  const rgb = [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16));
  const whiteContrast = 1.05 / (luminance(rgb) + 0.05);
  const foreground = whiteContrast >= 3 ? '#ffffff' : '#000000';
  let fill = rgb;
  if (foreground === '#ffffff' && whiteContrast < 4.5) {
    // Find the lightest darker sRGB shade that passes AA, including channel rounding.
    for (let percent = 99; percent >= 0; percent--) {
      const candidate = rgb.map((channel) => Math.round((channel * percent) / 100));
      if (1.05 / (luminance(candidate) + 0.05) >= 4.5) {
        fill = candidate;
        break;
      }
    }
  }
  const primary = hex(fill);
  const hover = hex(fill.map((channel) => Math.round(channel * 0.625)));
  return { primary, foreground, hover, pressed: hover, adjusted: primary !== color.toLowerCase() };
}
