<script lang="ts">
  import type { LockedProps, Tone } from '../../types';
  let {
    id,
    accessibilityLabel = 'Progress',
    max = 1,
    value = 0,
    tone = 'auto',
  }: LockedProps & {
    id?: string;
    accessibilityLabel?: string;
    max?: number;
    value?: number;
    tone?: Tone;
  } = $props();
</script>

<progress
  {id}
  aria-label={accessibilityLabel}
  max={Math.max(0.0001, max)}
  value={Math.max(0, Math.min(value, max))}
  data-tone={tone}
></progress>

<style>
  @reference 'tailwindcss';
  progress {
    @apply block w-full overflow-hidden rounded-full;
    appearance: none;
    height: 6px;
    border: 0;
    background: #0000000d;
    color: #101010;
  }
  progress::-webkit-progress-bar {
    background: #0000000d;
    border-radius: 99px;
  }
  progress::-webkit-progress-value {
    background: #101010;
    border-radius: 99px;
    transition: width 0.2s;
  }
  progress::-moz-progress-bar {
    background: #101010;
    border-radius: 99px;
  }
  progress[data-tone='success']::-webkit-progress-value {
    background: #008060;
  }
  progress[data-tone='info']::-webkit-progress-value {
    background: #005bd3;
  }
  progress[data-tone='critical']::-webkit-progress-value {
    background: #c5280c;
  }
  progress[data-tone='warning']::-webkit-progress-value,
  progress[data-tone='caution']::-webkit-progress-value {
    background: #b98900;
  }
  progress[data-tone='success']::-moz-progress-bar {
    background: #008060;
  }
  progress[data-tone='info']::-moz-progress-bar {
    background: #005bd3;
  }
  progress[data-tone='critical']::-moz-progress-bar {
    background: #c5280c;
  }
</style>
