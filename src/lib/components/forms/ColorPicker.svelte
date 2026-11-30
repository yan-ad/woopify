<script lang="ts">
  import FieldShell from './FieldShell.svelte';
  import { resetControl, type BaseProps } from './props';
  const generatedId = $props.id();
  let {
    id = generatedId,
    label = 'Color',
    details,
    error,
    disabled = false,
    name,
    defaultValue = '#008060',
    value = $bindable(defaultValue),
    alpha = false,
    swatches = [
      '#008060',
      '#00a47c',
      '#2563eb',
      '#7c3aed',
      '#c026d3',
      '#e11d48',
      '#ea580c',
      '#eab308',
      '#18181b',
      '#71717a',
      '#d4d4d8',
      '#ffffff',
    ],
    oninput,
    onchange,
    formResetCallback,
  }: BaseProps & {
    value?: string;
    defaultValue?: string;
    alpha?: boolean;
    swatches?: string[];
    oninput?: (e: Event) => void;
    onchange?: (e: Event) => void;
    formResetCallback?: () => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = value;
  let opacity = $state(100);
  const hex = $derived(/^#[\da-f]{6}/i.test(value) ? value.slice(0, 7) : '#008060');
  function set(color: string, e: Event) {
    value =
      alpha && opacity < 100
        ? color +
          Math.round(opacity * 2.55)
            .toString(16)
            .padStart(2, '0')
        : color;
    oninput?.(e);
    onchange?.(e);
  }
</script>

<FieldShell {id} {label} {details} {error}>
  <div
    class="picker"
    use:resetControl={() => {
      value = initial;
      opacity = 100;
      formResetCallback?.();
    }}
  >
    <input type="hidden" {name} {value} {disabled} />
    <input
      {id}
      class="native"
      type="color"
      aria-label="Custom color"
      value={hex}
      {disabled}
      oninput={(e) => {
        value = e.currentTarget.value;
        oninput?.(e);
      }}
      {onchange}
    />
    <div class="swatches" role="group" aria-label="Color palette">
      {#each swatches as color}<button
          type="button"
          {disabled}
          aria-label={`Select ${color}`}
          aria-pressed={value.slice(0, 7).toLowerCase() === color.toLowerCase()}
          onclick={(e) => set(color, e)}
          ><svg viewBox="0 0 32 32" aria-hidden="true"
            ><rect x="1" y="1" width="30" height="30" rx="7" fill={color} stroke="#a1a1aa" /></svg
          ></button
        >{/each}
    </div>
    {#if alpha}<label class="alpha"
        >Opacity <input
          type="range"
          min="0"
          max="100"
          bind:value={opacity}
          {disabled}
          oninput={(e) => set(hex, e)}
        /><output>{opacity}%</output></label
      >{/if}
    <output class="value">{value}</output>
  </div>
</FieldShell>

<style>
  @reference 'tailwindcss';
  .picker {
    @apply w-64 max-w-full rounded-xl border border-zinc-200 bg-white p-3 grid gap-3;
  }
  .native {
    @apply w-full h-28 border-0 rounded-lg cursor-pointer p-0 bg-transparent;
  }
  .swatches {
    @apply grid grid-cols-6 gap-2;
  }
  button {
    @apply p-0 bg-transparent border-0 rounded-lg cursor-pointer;
  }
  button[aria-pressed='true'] {
    @apply outline-2 outline-offset-2 outline-zinc-900;
  }
  button:focus-visible,
  input:focus-visible {
    @apply outline-2 outline-offset-2 outline-blue-600;
  }
  button:disabled {
    @apply opacity-40;
  }
  svg {
    @apply block w-full;
  }
  .alpha {
    @apply flex items-center gap-2 text-xs;
  }
  .alpha input {
    @apply min-w-0 w-full accent-zinc-900;
  }
  .value {
    @apply text-xs font-mono text-zinc-600;
  }
</style>
