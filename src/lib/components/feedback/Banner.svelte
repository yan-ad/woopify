<script module lang="ts">
  import type { Snippet } from 'svelte';
  import type { BadgeTone } from './Badge.svelte';
  import type { IconSource } from '../content/icon-source';

  /** Shared props for components that render children. */
  export interface ChildrenProps {
    children?: Snippet;
    id?: string;
  }

  /** Tones supported by Polaris `s-banner`. `auto` renders like `info`. */
  export type Tone = BadgeTone;
  export type BannerTone = Tone;

  export interface BannerProps extends ChildrenProps {
    /** Bold text shown before the message, on the same line when it fits. */
    heading?: string;
    /** Sets the color and icon. @default 'auto' */
    tone?: Tone;
    /** App-registered icon name or SVG component; overrides the tone icon. */
    icon?: IconSource;
    /** Shows a close button (revealed on hover/focus on desktop). @default false */
    dismissible?: boolean;
    /** Hides the banner. Bindable: set to `true` on dismiss. @default false */
    hidden?: boolean;
    /** Up to 2 buttons/links. Rendered after the message; styled as banner pills. */
    secondaryActions?: Snippet;
    /** Fired when the close button is pressed. Call `preventDefault()` to keep it open. */
    ondismiss?: (e: Event) => void;
    /** Fired after the banner has been hidden. */
    onafterhide?: () => void;
  }
</script>

<script lang="ts">
  import Icon from '../content/Icon.svelte';
  let {
    children,
    id,
    heading = '',
    tone = 'auto',
    icon,
    dismissible = false,
    hidden = $bindable(false),
    secondaryActions,
    ondismiss,
    onafterhide,
  }: BannerProps = $props();

  const resolvedIcon = $derived(
    icon ??
      (tone === 'success'
        ? 'check-circle'
        : tone === 'warning' || tone === 'critical'
          ? 'alert-circle'
          : 'info'),
  );

  function dismiss() {
    const e = new Event('dismiss', { cancelable: true });
    ondismiss?.(e);
    if (e.defaultPrevented) return;
    hidden = true;
    queueMicrotask(() => onafterhide?.());
  }
</script>

{#if !hidden}
  <div
    {id}
    class="banner"
    class:has-heading={!!heading}
    data-tone={tone === 'auto' ? 'info' : tone}
    role={tone === 'critical' ? 'alert' : 'status'}
  >
    <div class="body">
      <div class="content">
        <div class="lead">
          <span class="icon" aria-hidden="true">
            <Icon type={resolvedIcon} />
          </span>
          {#if heading}<h2 class="title">{heading}</h2>{/if}
        </div>
        <!-- no whitespace: lead and message sit inline, 6px apart
        -->{#if children}<div
            class="message"
          >
            {@render children()}
          </div>{/if}
      </div>

      {#if secondaryActions}
        <div class="actions">{@render secondaryActions()}</div>
      {/if}

      {#if dismissible}
        <div class="dismiss">
          <button type="button" aria-label="Dismiss notification" onclick={dismiss}>
            <Icon type="x" size="small" />
          </button>
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  /* Values measured from Polaris `s-banner` (polaris-2.0.js, App Home admin). */
  .banner {
    --bg: #cdf7ff;
    --text: #002d3b;
    --text-2: #01596f;
    --icon: #00b2e7;
    --glyph: #fff;
    --action: #a5efff;
    --action-hover: #8fe2f6;
    --action-active: #78e0fc;

    position: relative;
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
    border-radius: 20px;
    background: var(--bg);
    color: var(--text);
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-size: 13px;
    line-height: 20px;
    font-weight: 400;
    letter-spacing: -0.13px;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .banner *,
  .banner *::before,
  .banner *::after {
    box-sizing: border-box;
  }
  .banner[data-tone='primary'] {
    --bg: color-mix(in oklab, var(--woopify-primary, #101010) 12%, white);
    --text: color-mix(in oklab, var(--woopify-primary, #101010) 35%, black);
    --text-2: color-mix(in oklab, var(--woopify-primary, #101010) 45%, black);
    --icon: color-mix(in oklab, var(--woopify-primary, #101010) 55%, black);
    --glyph: #fff;
    --action: color-mix(in oklab, var(--woopify-primary, #101010) 20%, white);
    --action-hover: color-mix(in oklab, var(--woopify-primary, #101010) 26%, white);
    --action-active: color-mix(in oklab, var(--woopify-primary, #101010) 32%, white);
  }
  .banner[data-tone='success'] {
    --bg: #e6fdd4;
    --text: #0b2500;
    --text-2: #214b03;
    --icon: #45cf00;
    --action: #cffbb0;
    --action-hover: #b8f391;
    --action-active: #a9f677;
  }
  .banner[data-tone='warning'] {
    --bg: #fff5bd;
    --text: #332400;
    --text-2: #574100;
    --icon: #ffd500;
    --glyph: #332400;
    --action: #ffeb8c;
    --action-hover: #ffe669;
    --action-active: #ffe14e;
  }
  .banner[data-tone='critical'] {
    --bg: #ffe6e5;
    --text: #390000;
    --text-2: #7e100c;
    --icon: #ed0000;
    --action: #ffcfce;
    --action-hover: #ffbab5;
    --action-active: #ffa09b;
  }

  .banner[data-tone='purple'] {
    --bg: #f3e8ff;
    --text: #6b21a8;
    --text-2: #6b21a8;
    --icon: #6b21a8;
    --glyph: #fff;
    --action: color-mix(in srgb, #6b21a8 10%, #f3e8ff);
    --action-hover: color-mix(in srgb, #6b21a8 16%, #f3e8ff);
    --action-active: color-mix(in srgb, #6b21a8 22%, #f3e8ff);
  }
  .banner[data-tone='violet'] {
    --bg: #ede9fe;
    --text: #5b21b6;
    --text-2: #5b21b6;
    --icon: #5b21b6;
    --glyph: #fff;
    --action: color-mix(in srgb, #5b21b6 10%, #ede9fe);
    --action-hover: color-mix(in srgb, #5b21b6 16%, #ede9fe);
    --action-active: color-mix(in srgb, #5b21b6 22%, #ede9fe);
  }
  .banner[data-tone='indigo'] {
    --bg: #e0e7ff;
    --text: #3730a3;
    --text-2: #3730a3;
    --icon: #3730a3;
    --glyph: #fff;
    --action: color-mix(in srgb, #3730a3 10%, #e0e7ff);
    --action-hover: color-mix(in srgb, #3730a3 16%, #e0e7ff);
    --action-active: color-mix(in srgb, #3730a3 22%, #e0e7ff);
  }
  .banner[data-tone='blue'] {
    --bg: #dbeafe;
    --text: #1e40af;
    --text-2: #1e40af;
    --icon: #1e40af;
    --glyph: #fff;
    --action: color-mix(in srgb, #1e40af 10%, #dbeafe);
    --action-hover: color-mix(in srgb, #1e40af 16%, #dbeafe);
    --action-active: color-mix(in srgb, #1e40af 22%, #dbeafe);
  }
  .banner[data-tone='cyan'] {
    --bg: #cffafe;
    --text: #155e75;
    --text-2: #155e75;
    --icon: #155e75;
    --glyph: #fff;
    --action: color-mix(in srgb, #155e75 10%, #cffafe);
    --action-hover: color-mix(in srgb, #155e75 16%, #cffafe);
    --action-active: color-mix(in srgb, #155e75 22%, #cffafe);
  }
  .banner[data-tone='teal'] {
    --bg: #ccfbf1;
    --text: #115e59;
    --text-2: #115e59;
    --icon: #115e59;
    --glyph: #fff;
    --action: color-mix(in srgb, #115e59 10%, #ccfbf1);
    --action-hover: color-mix(in srgb, #115e59 16%, #ccfbf1);
    --action-active: color-mix(in srgb, #115e59 22%, #ccfbf1);
  }
  .banner[data-tone='green'] {
    --bg: #dcfce7;
    --text: #166534;
    --text-2: #166534;
    --icon: #166534;
    --glyph: #fff;
    --action: color-mix(in srgb, #166534 10%, #dcfce7);
    --action-hover: color-mix(in srgb, #166534 16%, #dcfce7);
    --action-active: color-mix(in srgb, #166534 22%, #dcfce7);
  }
  .banner[data-tone='lime'] {
    --bg: #ecfccb;
    --text: #3f6212;
    --text-2: #3f6212;
    --icon: #3f6212;
    --glyph: #fff;
    --action: color-mix(in srgb, #3f6212 10%, #ecfccb);
    --action-hover: color-mix(in srgb, #3f6212 16%, #ecfccb);
    --action-active: color-mix(in srgb, #3f6212 22%, #ecfccb);
  }
  .banner[data-tone='yellow'] {
    --bg: #fef9c3;
    --text: #854d0e;
    --text-2: #854d0e;
    --icon: #854d0e;
    --glyph: #fff;
    --action: color-mix(in srgb, #854d0e 10%, #fef9c3);
    --action-hover: color-mix(in srgb, #854d0e 16%, #fef9c3);
    --action-active: color-mix(in srgb, #854d0e 22%, #fef9c3);
  }
  .banner[data-tone='orange'] {
    --bg: #ffedd5;
    --text: #9a3412;
    --text-2: #9a3412;
    --icon: #9a3412;
    --glyph: #fff;
    --action: color-mix(in srgb, #9a3412 10%, #ffedd5);
    --action-hover: color-mix(in srgb, #9a3412 16%, #ffedd5);
    --action-active: color-mix(in srgb, #9a3412 22%, #ffedd5);
  }
  .banner[data-tone='red'] {
    --bg: #fee2e2;
    --text: #991b1b;
    --text-2: #991b1b;
    --icon: #991b1b;
    --glyph: #fff;
    --action: color-mix(in srgb, #991b1b 10%, #fee2e2);
    --action-hover: color-mix(in srgb, #991b1b 16%, #fee2e2);
    --action-active: color-mix(in srgb, #991b1b 22%, #fee2e2);
  }
  .banner[data-tone='pink'] {
    --bg: #fce7f3;
    --text: #9d174d;
    --text-2: #9d174d;
    --icon: #9d174d;
    --glyph: #fff;
    --action: color-mix(in srgb, #9d174d 10%, #fce7f3);
    --action-hover: color-mix(in srgb, #9d174d 16%, #fce7f3);
    --action-active: color-mix(in srgb, #9d174d 22%, #fce7f3);
  }
  .banner[data-tone='gray'] {
    --bg: #f3f4f6;
    --text: #374151;
    --text-2: #374151;
    --icon: #374151;
    --glyph: #fff;
    --action: color-mix(in srgb, #374151 10%, #f3f4f6);
    --action-hover: color-mix(in srgb, #374151 16%, #f3f4f6);
    --action-active: color-mix(in srgb, #374151 22%, #f3f4f6);
  }
  .body {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;
    padding: 16px;
  }

  .content {
    display: block;
    flex: 1 1 max-content;
    align-self: center;
    max-inline-size: 100%;
    min-inline-size: 0;
    margin-inline-end: auto;
    overflow-wrap: anywhere;
  }

  .lead {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
    margin-inline-end: 6px;
    vertical-align: top;
    max-inline-size: 100%;
  }
  .has-heading .lead {
    vertical-align: baseline;
  }

  .icon {
    display: flex;
    align-self: flex-start;
    align-items: center;
    justify-content: center;
    flex: none;
    inline-size: 20px;
    block-size: 20px;
    border-radius: 16px;
    line-height: 0;
    color: var(--icon);
    /* fills the glyph cut-outs (the "i", "!" and check) */
  }

  .title {
    margin: 0;
    font: inherit;
    font-weight: 500;
    letter-spacing: -0.13px;
    color: var(--text);
  }

  .message {
    display: inline-block;
    vertical-align: baseline;
    inline-size: auto;
    white-space: normal;
    overflow-wrap: anywhere;
    max-inline-size: calc(100% - 26px);
    color: var(--text-2);
  }
  .has-heading .message {
    max-inline-size: 100%;
  }
  .message :global(p) {
    margin: 0;
    color: inherit;
  }
  .message :global(:is(a, button)[data-tone='auto']) {
    color: inherit;
    text-decoration: none;
  }
  .message :global(:is(a, button)[data-tone='auto']:hover) {
    text-decoration: underline;
  }

  /* Mobile: actions take the full row, buttons share it 50/50 */
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: 10px;
    flex: 1 1 100%;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  /* Any button / link in the snippet, however deep (works with wrapper components). */
  .actions > :global(*) {
    flex: 1 1 calc(50% - 5px);
    min-inline-size: 0;
  }
  .actions > :global(:not(button, a)) {
    display: flex;
  }
  .actions :global(:is(button, a[href], [role='button'])) {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-block-size: 28px;
    padding: 6px 12px;
    border-radius: 9999px;
    background-color: var(--action);
    color: var(--text);
    font-family: inherit;
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    letter-spacing: -0.12px;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 400ms cubic-bezier(0.2, 0.8, 0, 1),
      transform 400ms cubic-bezier(0.2, 0.8, 0, 1);
  }
  /* Hover + keyboard focus: Polaris paints --s-banner-action-bg-hover (multiplied on the banner). */
  .actions
    :global(
      :is(button, a[href], [role='button']):is(:hover, :focus-visible):not(
          :disabled,
          [aria-disabled='true']
        )
    ) {
    background-color: var(--action-hover);
  }
  .actions :global(:is(button, a[href], [role='button']):focus-visible) {
    outline: 2px solid #005bd3;
    outline-offset: 1px;
  }
  /* Pressed, or a menu it opened is showing */
  .actions
    :global(
      :is(button, a[href], [role='button']):is(:active, [aria-expanded='true']):not(
          :disabled,
          [aria-disabled='true']
        )
    ) {
    background-color: var(--action-active);
  }
  .actions
    :global(:is(button, a[href], [role='button']):active:not(:disabled, [aria-disabled='true'])) {
    transform: scale(0.97);
  }
  .actions :global(:is(button, [role='button']):is(:disabled, [aria-disabled='true'])) {
    opacity: 0.5;
    cursor: default;
  }
  .actions :global(:is(button, a, [role='button']) svg) {
    inline-size: 16px;
    block-size: 16px;
    flex: none;
  }

  .dismiss {
    position: absolute;
    inset-block-start: -6px;
    inset-inline-end: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 24px;
    block-size: 24px;
    border-radius: 9999px;
    background: var(--bg);
    opacity: 1;
    transition: opacity 100ms cubic-bezier(0.25, 0.1, 0.25, 1);
  }
  .dismiss::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 2px solid #fff;
    border-radius: inherit;
    pointer-events: none;
  }
  .dismiss button {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 24px;
    block-size: 24px;
    padding: 4px;
    border-radius: 9999px;
    color: var(--text);
    cursor: pointer;
    transition:
      background-color 400ms cubic-bezier(0.2, 0.8, 0, 1),
      transform 400ms cubic-bezier(0.2, 0.8, 0, 1);
  }
  .dismiss button:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
  .dismiss button:focus-visible {
    background-color: rgba(0, 0, 0, 0.05);
    outline: 2px solid #005bd3;
    outline-offset: 1px;
  }
  .dismiss button:active {
    transform: scale(0.97);
  }

  /* Desktop (same breakpoint Polaris uses) */
  @media (min-width: 48rem), (pointer: fine) {
    .actions {
      flex: 0 0 auto;
    }
    .actions > :global(*) {
      flex: initial;
    }
    .dismiss {
      inset-inline-end: -5px;
      opacity: 0;
    }
    .banner:hover .dismiss,
    .banner:focus-within .dismiss {
      opacity: 1;
    }
  }
  @media (pointer: coarse) {
    .dismiss {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .dismiss,
    .dismiss button,
    .actions :global(:is(button, a, [role='button'])) {
      transition: none;
    }
  }
</style>
