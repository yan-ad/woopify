import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Card from '../src/docs/ComponentCatalogCard.svelte';
import { catalogIcons } from '../src/docs/catalog-icons';
import { icons } from '../src/lib/components/content/icon-data';
import catalog from '../src/docs/catalog.json';
afterEach(cleanup);
it('uses available Lucide icons for every catalog family', () => {
  for (const family of new Set(catalog.map((item) => item.family))) {
    expect(icons[catalogIcons[family]], family).toBeTypeOf('function');
  }
  expect(icons.external).toBeTypeOf('function');
});
it('renders a real Clickable link with library content and icons', () => {
  const { getByRole, container } = render(Card, { component: catalog[0] });
  expect(getByRole('link', { name: catalog[0].name })).toHaveAttribute('href', '#button');
  expect(container.querySelectorAll('svg')).toHaveLength(2);
  expect(getByRole('heading', { name: 'Button' })).toBeInTheDocument();
});
