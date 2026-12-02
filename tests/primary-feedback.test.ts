import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Badge from '../src/lib/components/feedback/Badge.svelte';
import Banner from '../src/lib/components/feedback/Banner.svelte';
import ComponentExamples from '../src/docs/ComponentExamples.svelte';
import { Package } from '@lucide/svelte';
import { getDefinition } from '../src/docs/playground-model';
afterEach(cleanup);
it('supports a primary badge without changing semantic tones', () => {
  const { container } = render(Badge, { tone: 'primary', icon: 'check' });
  expect(container.querySelector('.badge')).toHaveAttribute('data-tone', 'primary');
  expect(container.querySelector('svg')).not.toBeNull();
});
it('supports primary banners with existing icon and status semantics', () => {
  const { getByRole, container } = render(Banner, {
    tone: 'primary',
    heading: 'Account connected',
  });
  expect(getByRole('status')).toHaveAttribute('data-tone', 'primary');
  expect(container.querySelector('.icon svg')).not.toBeNull();
});
it.each(['Badge', 'Banner'])('exposes primary tone in the %s playground', (name) => {
  expect(
    getDefinition(name).controls.find((control) => control.property === 'tone')?.options,
  ).toEqual(expect.arrayContaining([expect.objectContaining({ value: 'primary' })]));
});

it.each([
  'purple',
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'yellow',
  'orange',
  'red',
  'pink',
  'gray',
] as const)('supports the %s utility badge tone and playground option', (tone) => {
  const { container } = render(Badge, { tone, icon: 'check' });
  expect(container.querySelector('.badge')).toHaveAttribute('data-tone', tone);
  expect(
    getDefinition('Badge').controls.find((control) => control.property === 'tone')?.options,
  ).toEqual(expect.arrayContaining([expect.objectContaining({ value: tone })]));
  expect(
    getDefinition('Banner')
      .controls.find((control) => control.property === 'tone')
      ?.options.some((option) => option.value === tone),
  ).toBe(true);
});
it('shows the complete utility palette with matching code in Badge examples', async () => {
  const { getByRole } = render(ComponentExamples, { name: 'Badge' });
  const heading = getByRole('heading', { name: 'Primary and utility colors' });
  const example = heading.closest('article')!;
  for (const tone of [
    'primary',
    'purple',
    'violet',
    'indigo',
    'blue',
    'cyan',
    'teal',
    'green',
    'lime',
    'yellow',
    'orange',
    'red',
    'pink',
    'gray',
  ]) {
    expect(example.querySelector(`.badge[data-tone="${tone}"]`)).not.toBeNull();
    expect(example.querySelector('.code-panel')).toHaveTextContent(`tone={"${tone}"}`);
  }
});

it('uses a custom Banner icon component instead of its default tone icon', async () => {
  const { container, getByRole } = render(Banner, {
    tone: 'purple',
    icon: Package,
    heading: 'Delivery',
  });
  expect(getByRole('status')).toHaveAttribute('data-tone', 'purple');
  expect(container.querySelector('.icon svg')).toHaveClass('lucide-package');
  expect(container.querySelectorAll('.icon svg')).toHaveLength(1);
});

it('renders every Banner utility tone in examples and exposes icon selection', async () => {
  const { getByRole } = render(ComponentExamples, { name: 'Banner' });
  const article = getByRole('heading', { name: 'Primary and utility colors' }).closest('article')!;
  for (const tone of [
    'primary',
    'purple',
    'violet',
    'indigo',
    'blue',
    'cyan',
    'teal',
    'green',
    'lime',
    'yellow',
    'orange',
    'red',
    'pink',
    'gray',
  ])
    expect(article.querySelector(`.banner[data-tone="${tone}"]`)).not.toBeNull();
  expect(
    getDefinition('Banner').controls.find((control) => control.property === 'icon')?.supported,
  ).toBe(true);
});
