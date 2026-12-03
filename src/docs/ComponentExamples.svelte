<script lang="ts">
  import LucideIconExample from './LucideIconExample.svelte';
  import reference from './reference-examples.json';
  import ComboboxFetchExample from './ComboboxFetchExample.svelte';
  import ExampleCard from './ExampleCard.svelte';
  import ModalResizeExample from './ModalResizeExample.svelte';
  import ChoiceCardExample from './ChoiceCardExample.svelte';
  import type { PreviewNode } from './playground-model';
  const badgePalette = [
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
  ];
  const badgePaletteExample = {
    title: 'Primary and utility colors',
    description:
      'Use primary for theme-aware emphasis and utility colors for categories. Keep meaningful labels so color is not the only distinction.',
    nodes: badgePalette.map((tone): PreviewNode => ({
      name: 'Badge',
      props: { tone },
      children: [tone[0].toUpperCase() + tone.slice(1)],
    })),
    warnings: [],
    source: '',
  };
  const bannerPaletteExample = {
    ...badgePaletteExample,
    description:
      'Use utility tones and custom icons for branded announcements; use semantic tones for success, warnings and errors.',
    nodes: badgePalette.map((tone): PreviewNode => ({
      name: 'Banner',
      props: { tone, heading: tone[0].toUpperCase() + tone.slice(1), icon: 'info' },
      children: ['A useful announcement for your workspace.'],
    })),
  };
  const joinedIconExample = {
    title: 'Joined icon-only actions',
    description:
      'Use gap="none" to join icon-only secondary and primary actions into one group. Keep an accessible label on every button.',
    nodes: [
      {
        name: 'ButtonGroup',
        props: { gap: 'none', accessibilityLabel: 'Order actions' },
        children: [
          {
            name: 'Button',
            props: { icon: 'eye', accessibilityLabel: 'View order' },
            children: [],
          },
          {
            name: 'Button',
            props: { icon: 'print', accessibilityLabel: 'Print order' },
            children: [],
          },
          {
            name: 'Button',
            props: {
              icon: 'delete',
              accessibilityLabel: 'Delete order',
              variant: 'primary',
              tone: 'critical',
            },
            children: [],
          },
        ],
      },
    ] as PreviewNode[],
    warnings: [],
    source: '',
  };
  let { name }: { name: string } = $props();
  const entry = $derived(reference.entries.find((entry) => entry.name === name));
</script>

<section
  class="examples-section"
  id="docs-examples"
  tabindex="-1"
  aria-labelledby="component-examples-heading"
>
  <h2 id="component-examples-heading">Examples</h2>
  {#each entry?.examples ?? [] as example, index}
    <ExampleCard {example} {index} />
  {/each}
  {#if name === 'Modal'}<ModalResizeExample />{/if}
  {#if name === 'ChoiceList'}<ChoiceCardExample index={entry?.examples.length ?? 0} />{/if}
  {#if name === 'ButtonGroup'}<ExampleCard
      example={joinedIconExample}
      index={entry?.examples.length ?? 0}
    />{/if}
  {#if name === 'Badge'}
    <ExampleCard example={badgePaletteExample} index={entry?.examples.length ?? 0} />
  {/if}
  {#if name === 'Banner'}<ExampleCard
      example={bannerPaletteExample}
      index={entry?.examples.length ?? 0}
    />{/if}
  {#if ['Icon', 'Banner', 'Button', 'ButtonGroup', 'Badge', 'Chip', 'ClickableChip', 'Select', 'EmptyState', 'Section', 'Menu', 'Tooltip', 'Clickable', 'TextField', 'EmailField', 'PasswordField', 'NumberField', 'MoneyField'].includes(name)}<LucideIconExample
      {name}
    />{/if}
  {#if name === 'Combobox'}<ComboboxFetchExample />{/if}
</section>

<style>
  .examples-section {
    margin-block-start: 36px;
    min-width: 0;
  }
  h2 {
    margin: 0 0 24px;
    font-size: 20px;
    font-weight: 600;
  }
</style>
