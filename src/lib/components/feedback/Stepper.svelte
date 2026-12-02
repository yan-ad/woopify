<script module lang="ts">
  import type { LockedProps } from '../../types';
  import type { IconSource } from '../content/icon-source';
  export interface StepperStep {
    id: string;
    label: string;
    description?: string;
    status: 'complete' | 'current' | 'pending';
    /** Optional application-registered icon name or Svelte icon component. */
    icon?: IconSource;
  }
  export interface StepperProps extends LockedProps {
    id?: string;
    steps: StepperStep[];
    accessibilityLabel?: string;
    /** Stack vertically on narrow containers by default. */
    responsive?: boolean;
  }
</script>

<script lang="ts">
  import Icon from '../content/Icon.svelte';
  let {
    id,
    steps,
    accessibilityLabel = 'Progress steps',
    responsive = true,
  }: StepperProps = $props();
  const progressConnector = $derived.by(() => {
    const unfinished = steps.findIndex((step) => step.status !== 'complete');
    if (unfinished > 0) return unfinished - 1;
    return unfinished === 0 && steps[0]?.status === 'current' && steps.length > 1 ? 0 : -1;
  });
</script>

<div {id} class="stepper" class:responsive>
  <ol aria-label={accessibilityLabel}>
    {#each steps as step, index (step.id)}
      <li data-status={step.status} aria-current={step.status === 'current' ? 'step' : undefined}>
        <div class="track" aria-hidden="true">
          <span class="marker">
            {#if step.icon}<Icon type={step.icon} />
            {:else if step.status === 'complete'}<svg viewBox="0 0 20 20"
                ><path d="m5 10 3.25 3.25L15 6.5" /></svg
              >
            {:else if step.status === 'current'}<span class="current-dot"></span>
            {:else}<span class="dots"><span></span><span></span><span></span></span>{/if}
          </span>
          {#if index < steps.length - 1}<span
              class="connector"
              class:complete={steps[index + 1].status === 'complete'}
              class:progressing={index === progressConnector}
            ></span>{/if}
        </div>
        <div class="text">
          <span class="label">{step.label}</span>
          {#if step.description}<span class="description">{step.description}</span>{/if}
          <span class="sr-only"
            >{step.status === 'complete'
              ? 'Completed'
              : step.status === 'current'
                ? 'Current step'
                : 'Pending'}</span
          >
        </div>
      </li>
    {/each}
  </ol>
</div>

<style>
  .stepper {
    container-type: inline-size;
    min-inline-size: 0;
    color: #101010;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  ol {
    display: flex;
    align-items: flex-start;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    flex: 1 1 0;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
  }
  li:last-child {
    flex: 0 1 auto;
    min-inline-size: 60px;
  }
  .track {
    display: flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-inline-end: 8px;
  }
  li:last-child .track {
    padding-inline-end: 0;
  }
  .marker {
    display: grid;
    place-items: center;
    flex: 0 0 24px;
    inline-size: 24px;
    block-size: 24px;
    box-sizing: border-box;
    border: 1px solid #dedede;
    border-radius: 50%;
    background: #fff;
    color: #616161;
  }
  [data-status='complete'] .marker,
  [data-status='current'] .marker {
    border-color: var(--woopify-primary, #101010);
    background: var(--woopify-primary, #101010);
    color: var(--woopify-primary-foreground, #fff);
  }
  .marker > svg {
    inline-size: 16px;
    block-size: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .marker :global(svg) {
    inline-size: 16px;
    block-size: 16px;
  }
  .current-dot {
    inline-size: 6px;
    block-size: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
  }
  .dots > span {
    inline-size: 2px;
    block-size: 2px;
    border-radius: 50%;
    background: currentColor;
  }
  .connector {
    flex: 1;
    min-inline-size: 16px;
    block-size: 8px;
    border-radius: 999px;
    background: #f1f1f1;
  }
  .connector.complete {
    background: var(--woopify-primary, #101010);
  }
  .connector.progressing {
    position: relative;
    overflow: clip;
    isolation: isolate;
    background: #f3f3f3;
  }
  .connector.progressing::before {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline: -32px;
    background: repeating-linear-gradient(
      120deg,
      var(--woopify-primary, #101010) 0 4px,
      #f3f3f3 4px 14px
    );
  }
  @keyframes stepper-progress {
    to {
      /* 14px gradient period / sin(120deg): one seamless horizontal repeat. */
      transform: translateX(16.165808px);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .connector.progressing::before {
      animation: stepper-progress 900ms linear infinite;
    }
    :dir(rtl) .connector.progressing::before {
      animation-direction: reverse;
    }
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-block-start: 6px;
    padding-inline-end: 12px;
    overflow-wrap: anywhere;
  }
  .label {
    font-weight: 500;
  }
  .description {
    color: #303030;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @container (max-width: 520px) {
    .responsive ol {
      flex-direction: column;
      gap: 0;
    }
    .responsive li {
      display: grid;
      grid-template-columns: 24px minmax(0, 1fr);
      gap: 12px;
      inline-size: 100%;
    }
    .responsive .track {
      flex-direction: column;
      padding: 0;
      gap: 6px;
    }
    .responsive .connector {
      inline-size: 8px;
      min-inline-size: 8px;
      min-block-size: 24px;
      margin-block-end: 6px;
    }
    .responsive .text {
      padding-block: 0 20px;
    }
  }
  @media (forced-colors: active) {
    .connector.progressing::before {
      display: none;
    }
    .marker {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
    }
    [data-status='complete'] .marker,
    [data-status='current'] .marker {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
    .connector {
      background: GrayText;
    }
    .connector.complete,
    .connector.progressing {
      background: Highlight;
    }
  }
</style>
