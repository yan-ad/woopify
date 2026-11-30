<script module lang="ts">
  import type { Snippet } from 'svelte';

  /** Shared props for components that render children. */
  export interface ChildrenProps {
    children?: Snippet;
    id?: string;
  }

  /** Tones supported by Polaris `s-banner`. `auto` renders like `info`. */
  export type Tone = 'auto' | 'info' | 'success' | 'warning' | 'critical';

  export interface BannerProps extends ChildrenProps {
    /** Bold text shown before the message, on the same line when it fits. */
    heading?: string;
    /** Sets the color and icon. @default 'auto' */
    tone?: Tone;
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

  const ICONS: Record<'info' | 'success' | 'alert', string> = {
    info: 'M8 1a7 7 0 1 1 0 14 7 7 0 0 1 0-14m-1.25 6a.75.75 0 0 0 0 1.5h.752v2.747a.75.75 0 0 0 1.5 0v-3.497a.75.75 0 0 0-.75-.75zm1.25-3a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
    success:
      'M8 1a7 7 0 1 1 .001 14.001 7 7 0 0 1-.001-14.001m2.66 4.37a.75.75 0 0 0-1.037.222l-2.249 3.471-1.094-1.093a.75.75 0 1 0-1.06 1.06l1.75 1.75a.75.75 0 0 0 1.16-.122l2.752-4.25a.75.75 0 0 0-.222-1.038',
    alert:
      'M8 1a7 7 0 1 1 0 14 7 7 0 0 1 0-14m0 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2m0-6a.75.75 0 0 0-.75.75v3.496a.75.75 0 1 0 1.5 0v-3.496a.75.75 0 0 0-.75-.75',
  };
</script>

<script lang="ts">
  let {
    children,
    id,
    heading = '',
    tone = 'auto',
    dismissible = false,
    hidden = $bindable(false),
    secondaryActions,
    ondismiss,
    onafterhide,
  }: BannerProps = $props();

  const icon = $derived(
    tone === 'success'
      ? ICONS.success
      : tone === 'warning' || tone === 'critical'
        ? ICONS.alert
        : ICONS.info,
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
            <svg viewBox="0 0 16 16" width="16" height="16"
              ><path fill="currentColor" fill-rule="evenodd" d={icon} /></svg
            >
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
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
              <path d="m4.75 4.75 6.5 6.5" /><path d="m4.75 11.254 6.5-6.504" />
            </svg>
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
    border-radius: 20px;
    background: var(--bg);
    color: var(--text);
    font-family:
      ShopifyInter, Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui,
      sans-serif;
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

  .body {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;
    padding: 16px;
  }

  .content {
    display: block;
    flex: 1 1 min-content;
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
    background-image: radial-gradient(circle at 50% 50%, var(--glyph) 0 43.4%, #0000 43.4%);
  }
  .icon svg {
    display: block;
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
    inline-size: max-content;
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
    text-decoration: underline;
  }

  /* Mobile: actions take the full row, buttons share it 50/50 */
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: 10px;
    flex: 1 1 100%;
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
  .dismiss svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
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
