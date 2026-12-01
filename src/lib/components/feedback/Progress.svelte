<script lang="ts">
  import type { LockedProps, Tone } from '../../types';
  let {
    id,
    accessibilityLabel = 'Progress',
    max = 1,
    value,
    tone = 'auto',
  }: LockedProps & {
    id?: string;
    accessibilityLabel?: string;
    max?: number;
    value?: number;
    tone?: Tone;
  } = $props();
</script>

<div class="track" class:indeterminate={value === undefined} data-tone={tone}>
  {#key value === undefined}
    <progress
      {id}
      aria-label={accessibilityLabel}
      max={Math.max(0.0001, max)}
      value={value === undefined ? undefined : Math.max(0, Math.min(value, max))}
    ></progress>
  {/key}
  {#if value === undefined}<span class="segment" aria-hidden="true"></span>{/if}
</div>

<style>
  @reference 'tailwindcss';
  .track {
    position: relative;
    width: 100%;
    height: 6px;
    overflow: hidden;
    border-radius: 99px;
    background: #f2f2f2;
    --progress-fill: var(--woopify-primary, #101010);
    --sweep-duration: 1.5s;
  }
  progress {
    @apply block w-full overflow-hidden rounded-full;
    appearance: none;
    height: 6px;
    border: 0;
    background: #f2f2f2;
    color: var(--progress-fill);
  }
  .indeterminate progress {
    opacity: 0;
  }
  .segment {
    position: absolute;
    inset: 0;
    border-radius: 99px;
    background: var(--progress-fill);
    animation: sweep var(--sweep-duration) linear infinite;
  }
  progress::-webkit-progress-bar {
    background: transparent;
    border-radius: 99px;
  }
  progress::-webkit-progress-value {
    background: var(--progress-fill);
    border-radius: 99px;
    transition: width 0.2s;
  }
  progress::-moz-progress-bar {
    background: var(--progress-fill);
    border-radius: 99px;
  }
  .track[data-tone='success'] {
    --progress-fill: #008060;
  }
  .track[data-tone='info'] {
    --progress-fill: #005bd3;
  }
  .track[data-tone='critical'] {
    --progress-fill: #d52200;
  }
  .track[data-tone='warning'],
  .track[data-tone='caution'] {
    --progress-fill: #bc8b00;
  }
  @keyframes sweep {
    from {
      transform: translateX(-30%) scaleX(0.3);
    }
    to {
      transform: translateX(100%) scaleX(0.3);
    }
  }
  .segment {
    transform-origin: left;
  }
  @media (prefers-reduced-motion: reduce) {
    .track {
      --sweep-duration: 10s;
    }
    progress::-webkit-progress-value {
      transition: none;
    }
  }
</style>
