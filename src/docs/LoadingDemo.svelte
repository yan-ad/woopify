<script lang="ts">
  import { onDestroy } from 'svelte';
  import { woopify } from '../lib/utilities/woopify';
  import Button from '../lib/components/actions/Button.svelte';
  import CodePanel from './CodePanel.svelte';
  onDestroy(() => woopify.loading(false));
</script>

<p>
  Show a non-blocking, app-level loading bar while a request is running. No Shopify App Bridge or
  component initialization is required.
</p>
<div class="actions">
  <Button onclick={() => woopify.loading(true)}>Start loading</Button>
  <Button onclick={() => woopify.loading(false)}>Stop loading</Button>
</div>
<CodePanel
  code={`import { woopify } from '@yan-ad/woopify';

woopify.loading(true);
try {
  await loadOrders(); // Your authenticated WordPress REST/AJAX request
} finally {
  woopify.loading(false);
}`}
  language="typescript"
/>
<p>
  AppRoot automatically shows this indicator for allowlisted navigation links until its onnavigate
  Promise settles. Manual loading and pending navigation are independent.
</p>
<p>
  The bar inherits AppRoot's primary color, sits below the WordPress admin toolbar, and never blocks
  clicks. Calls set one shared boolean state (not a request counter); coordinate overlapping
  requests in your application. Call false during teardown. SSR calls have no effect.
</p>
<p>
  The API is an ESM export, not an automatically installed window global. It does not change
  WordPress styles, authentication, nonces, or network requests.
</p>

<style>
  .actions {
    display: flex;
    gap: 8px;
    margin-block: 16px;
  }
</style>
