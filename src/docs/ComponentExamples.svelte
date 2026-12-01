<script lang="ts">
  import LucideIconExample from './LucideIconExample.svelte';
  import reference from './reference-examples.json';
  import ComboboxFetchExample from './ComboboxFetchExample.svelte';
  import ExampleCard from './ExampleCard.svelte';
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
  {#if ['Icon', 'Button', 'ButtonGroup', 'Badge', 'Chip', 'ClickableChip', 'Select', 'EmptyState', 'Section', 'Menu', 'Tooltip', 'Clickable', 'TextField', 'EmailField', 'PasswordField', 'NumberField', 'MoneyField'].includes(name)}<LucideIconExample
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
