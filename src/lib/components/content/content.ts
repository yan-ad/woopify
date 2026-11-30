import type { ChildrenProps, Tone } from '../../types';
import type { Visibility } from '../layout/layout';
export interface TextProps extends ChildrenProps {
  accessibilityVisibility?: Visibility;
  color?: 'base' | 'subdued';
  dir?: '' | 'auto' | 'ltr' | 'rtl';
  fontSize?: 'small-200' | 'small-100' | 'small' | 'base' | 'large' | 'large-100' | 'auto';
  fontWeight?: 'base' | 'auto' | 'medium' | 'semibold' | 'bold';
  tone?: Tone;
  fontVariantNumeric?: 'auto' | 'normal' | 'tabular-nums';
}
export const toneColor: Record<Tone, string> = {
  auto: 'inherit',
  neutral: '#101010',
  info: '#002c38',
  success: '#0f2400',
  caution: '#312500',
  warning: '#381600',
  critical: '#360200',
};
/** Icon emphasis differs from contextual text colors. */
export const iconToneColor: Record<Tone, string> = {
  auto: 'inherit',
  neutral: '#606060',
  info: '#00b0de',
  success: '#5ecb10',
  caution: '#ffd607',
  warning: '#ff771c',
  critical: '#d82019',
};
export const fontSizes: Record<string, string> = {
  'small-200': '0.625rem',
  'small-100': '0.6875rem',
  small: '0.75rem',
  base: '0.8125rem',
  large: '0.875rem',
  'large-100': '1rem',
  'large-200': '1.125rem',
  'large-300': '1.25rem',
  'large-400': '1.5rem',
  auto: 'inherit',
};
export const fontWeights: Record<string, string> = {
  base: '400',
  auto: 'inherit',
  medium: '500',
  semibold: '600',
  bold: '700',
};
export type MediaSize =
  | 'small-200'
  | 'small-100'
  | 'small'
  | 'base'
  | 'large'
  | 'large-100'
  | 'large-200';
export const mediaSizes: Record<MediaSize, string> = {
  'small-200': '20px',
  'small-100': '24px',
  small: '32px',
  base: '28px',
  large: '48px',
  'large-100': '60px',
  'large-200': '80px',
};
// The media components have different default footprints in the App Home baseline.
export const thumbnailSizes = { ...mediaSizes, base: '60px' };
