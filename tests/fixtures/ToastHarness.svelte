<script lang="ts">
  import { useToast } from '../../src/lib/utilities/use-toast';
  import type { ToastController, ToastOptions } from '../../src/lib/utilities/toast-types';
  let { ready, options = {} }: { ready: (toast: ToastController) => void; options?: ToastOptions } =
    $props();
  // svelte-ignore state_referenced_locally
  const toast = useToast(options);
  // svelte-ignore state_referenced_locally
  ready(toast);
</script>
