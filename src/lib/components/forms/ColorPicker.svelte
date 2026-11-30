<script lang="ts">
  import FieldShell from './FieldShell.svelte';
  import { resetControl, type BaseProps } from './props';
  const generatedId = $props.id();
  let {
    id = generatedId,
    label,
    details,
    error,
    disabled = false,
    name,
    defaultValue = '#008060',
    value = $bindable(defaultValue),
    alpha = false,
    swatches = [],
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
  const opacity = $derived(
    /^#[\da-f]{8}$/i.test(value) ? (parseInt(value.slice(7, 9), 16) / 255) * 100 : 100,
  );
  const hex = $derived(/^#[\da-f]{6}/i.test(value) ? value.slice(0, 7) : '#008060');
  const hsv = $derived.by(() => {
    const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b),
      delta = max - min;
    const hue =
      delta === 0
        ? 0
        : max === r
          ? ((g - b) / delta) % 6
          : max === g
            ? (b - r) / delta + 2
            : (r - g) / delta + 4;
    return { h: (hue * 60 + 360) % 360, s: max === 0 ? 0 : delta / max, v: max };
  });
  function setHsv(h: number, s: number, v: number, event: Event) {
    const channel = (n: number) => {
      const k = (n + h / 60) % 6;
      return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
        .toString(16)
        .padStart(2, '0');
    };
    set(`#${channel(5)}${channel(3)}${channel(1)}`, event);
  }
  function position(event: PointerEvent) {
    if (disabled) return;
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    setHsv(
      hsv.h,
      Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      1 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
      event,
    );
  }
  function set(color: string, e: Event, nextOpacity = opacity) {
    value = alpha
      ? color +
        Math.round((nextOpacity / 100) * 255)
          .toString(16)
          .padStart(2, '0')
      : color;
    oninput?.(e);
    onchange?.(e);
  }
</script>

<FieldShell {id} {label} {details} {error} group>
  <div
    class="picker"
    use:resetControl={() => {
      value = initial;
      formResetCallback?.();
    }}
  >
    <input type="hidden" {name} {value} {disabled} />
    <div class="controls" class:with-alpha={alpha}>
      <div
        class="saturation"
        style:--hue={`hsl(${hsv.h} 100% 50%)`}
        style:--opacity={alpha ? opacity / 100 : 1}
      >
        <button
          {id}
          class="surface"
          type="button"
          aria-label="Choose saturation and brightness"
          {disabled}
          onpointerdown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            position(e);
          }}
          onpointermove={(e) => {
            if (e.buttons === 1) position(e);
          }}
          onkeydown={(e) => {
            const step = e.shiftKey ? 0.1 : 0.01;
            if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
            e.preventDefault();
            setHsv(
              hsv.h,
              Math.max(
                0,
                Math.min(
                  1,
                  hsv.s + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0),
                ),
              ),
              Math.max(
                0,
                Math.min(
                  1,
                  hsv.v + (e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0),
                ),
              ),
              e,
            );
          }}
        ></button>
        <span
          class="cursor"
          style:left={`${hsv.s * 100}%`}
          style:top={`${(1 - hsv.v) * 100}%`}
          aria-hidden="true"
        ></span>
      </div>
      <input
        class="hue"
        type="range"
        aria-label="Hue"
        min="0"
        max="360"
        step="1"
        value={hsv.h}
        {disabled}
        oninput={(e) => setHsv(Number(e.currentTarget.value), hsv.s, hsv.v, e)}
      />
      {#if alpha}<input
          class="alpha"
          type="range"
          aria-label="Opacity"
          aria-valuetext={`${Math.round(opacity)}%`}
          min="0"
          max="100"
          step="0.1"
          value={opacity}
          {disabled}
          style:--color={hex}
          oninput={(e) => set(hex, e, Number(e.currentTarget.value))}
        />{/if}
    </div>
    {#if swatches.length}<div class="swatches" role="group" aria-label="Color palette">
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
      </div>{/if}
    <output class="value" aria-live="polite">{value}</output>
  </div>
</FieldShell>

<style>
  .controls.with-alpha {
    width: 224px;
  }
  @reference 'tailwindcss';
  .picker {
    @apply max-w-full grid gap-3;
    width: fit-content;
    margin-inline: auto;
  }
  .controls {
    display: flex;
    gap: 8px;
    width: 192px;
    height: 160px;
  }
  .saturation {
    flex-shrink: 0;
    position: relative;
    width: 160px;
    height: 160px;
    border-radius: 10px;
    background: repeating-conic-gradient(#fff 0% 25%, #f7f7f7 0% 50%) 50% / 16px 16px;
  }
  button.surface {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: transparent;
    box-shadow: inset 0 0 2px #0008;
    touch-action: none;
  }
  .surface::before,
  .surface::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
  }
  .surface::before {
    background: linear-gradient(to right, #fff, transparent), var(--hue);
    opacity: var(--opacity);
  }
  .surface::after {
    background: linear-gradient(to top, #000, transparent);
  }
  .cursor {
    pointer-events: none;
    position: absolute;
    width: 18px;
    height: 18px;
    box-sizing: border-box;
    border: 4px solid white;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    box-shadow:
      inset 0 1px 2px #212b3652,
      0 1px 2px #212b3652;
  }
  .saturation:has(.surface:focus-visible) {
    outline: 2px solid #2563eb;
    outline-offset: 2px;
  }
  .hue,
  input.alpha {
    appearance: none;
    writing-mode: vertical-lr;
    direction: rtl;
    width: 24px;
    flex-shrink: 0;
    height: 160px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 9999px;
    background: linear-gradient(
      to bottom,
      red 9px,
      yellow 32.6667px,
      #0f0 56.3333px,
      cyan 80px,
      blue 103.6667px,
      #f0f 127.3333px,
      red 151px
    );
    box-shadow: inset 0 0 2px #0008;
    cursor: pointer;
  }
  .hue {
    direction: ltr;
  }
  input.alpha {
    background:
      linear-gradient(to top, transparent, var(--color)),
      repeating-conic-gradient(#fff 0% 25%, #f7f7f7 0% 50%) 50% / 8px 8px;
  }
  .hue::-webkit-slider-thumb,
  .alpha::-webkit-slider-thumb {
    appearance: none;
    box-sizing: border-box;
    width: 18px;
    height: 18px;
    border: 4px solid white;
    border-radius: 50%;
    background: transparent;
    box-shadow:
      inset 0 1px 2px #212b3652,
      0 1px 2px #212b3652;
  }
  .hue::-moz-range-thumb,
  .alpha::-moz-range-thumb {
    width: 10px;
    height: 10px;
    border: 4px solid white;
    border-radius: 50%;
    background: transparent;
    box-shadow:
      inset 0 1px 2px #212b3652,
      0 1px 2px #212b3652;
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
  .value {
    @apply sr-only;
  }
</style>
