import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Box from '../src/lib/components/layout/Box.svelte';
import Grid from '../src/lib/components/layout/Grid.svelte';
import Stack from '../src/lib/components/layout/Stack.svelte';
import GridItem from '../src/lib/components/layout/GridItem.svelte';
import { layoutStyles } from '../src/lib/components/layout/layout';

describe('server-rendered layout props', () => {
  it('renders Box dimensions, padding, borders, background and visibility without actions', () => {
    const { body } = render(Box, {
      props: {
        padding: 'base large',
        inlineSize: '100%',
        minBlockSize: '40px',
        background: 'subdued',
        border: 'base strong',
        borderRadius: 'large',
        display: 'none',
      },
    });
    for (const declaration of [
      'padding:16px 20px',
      'inline-size:100%',
      'min-block-size:40px',
      'background:#f7f7f7',
      'border:1px #8a8a8a solid',
      'border-radius:12px',
      'display:none',
    ])
      expect(body).toContain(declaration);
  });
  it('renders grid templates, alignment and spacing', () => {
    const { body } = render(Grid, {
      props: {
        gridTemplateColumns: '1fr 2fr',
        gridTemplateRows: 'auto 1fr',
        gap: 'small',
        columnGap: 'large',
        alignItems: 'center',
      },
    });
    for (const declaration of [
      'grid-template-columns:1fr 2fr',
      'grid-template-rows:auto 1fr',
      'gap:8px',
      'column-gap:20px',
      'align-items:center',
    ])
      expect(body).toContain(declaration);
  });
  it('renders stack direction including its default before hydration', () => {
    expect(render(Stack).body).toContain('flex-direction:column');
    const { body } = render(Stack, {
      props: { direction: 'inline', gap: 'base', justifyContent: 'space-between' },
    });
    for (const declaration of ['flex-direction:row', 'gap:16px', 'justify-content:space-between'])
      expect(body).toContain(declaration);
  });
  it('renders grid item placement and inherited box styles', () => {
    const { body } = render(GridItem, {
      props: {
        gridColumn: 'span 2',
        gridRow: '1 / 3',
        paddingInline: 'small',
        maxInlineSize: '40rem',
      },
    });
    for (const declaration of [
      'grid-column:span 2',
      'grid-row:1 / 3',
      'padding-inline:8px',
      'max-inline-size:40rem',
    ])
      expect(body).toContain(declaration);
  });
  it('omits only responsive values and absent/auto declarations', () => {
    expect(
      layoutStyles({
        display: 'auto',
        padding: undefined,
        direction: 'inline',
        gap: '@container (width > 500px) large, small',
      }),
    ).toBe('flex-direction:row');
    const { body } = render(Grid, {
      props: { gap: '@container (width > 500px) large, small', padding: 'base' },
    });
    expect(body).toContain('padding:16px');
    expect(body).not.toContain('@container');
  });
});
