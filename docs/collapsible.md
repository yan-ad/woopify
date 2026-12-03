# Collapsible

Layout → Collapsible (`/collapsible`). Native disclosure with bordered trigger, chevron, divider and retained content. No Bits UI dependency.

```svelte
<script lang="ts">
  import { Collapsible } from '@yan-ad/woopify';
  let open = $state(false);
</script>

<Collapsible heading="FFE-22260868579696 (#2714)" bind:open>Order information</Collapsible>
```

Props: `heading`, `trigger` snippet (overrides heading), `open` (bindable), `defaultOpen` (false), `disabled` (false), `onopenchange(open)`, `children`, `id`. Custom trigger snippets must contain noninteractive phrasing content; no nested buttons, links or headings. Disabled prevents user activation but does not block programmatic changes. Multiple instances open independently.

Native details/summary provides keyboard and expanded-state semantics; do not add another button or role. Modern browsers animate details-content size, older browsers toggle immediately. Reduced motion disables transitions. Icons are app-supplied through the registry. Standard WordPress styling is preserved outside the component.

## Migration from WordPress's Bits UI wrapper

Replace `<Collapsible.Root bind:open><Collapsible.Trigger>Order</Collapsible.Trigger><Collapsible.Content>Details</Collapsible.Content></Collapsible.Root>` with `<Collapsible heading="Order" bind:open>Details</Collapsible>`. Use `{#snippet trigger()}...{/snippet}` for custom titles. Consumer classes/styles are intentionally not forwarded; layout comes from Woopify. The WordPress source directory was inspected as a migration reference, not modified.
