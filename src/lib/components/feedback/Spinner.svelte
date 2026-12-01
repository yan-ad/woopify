<script lang="ts">
  import type { LockedProps } from '../../types';
  let {
    id,
    accessibilityLabel = 'Loading',
    size = 'base',
  }: LockedProps & {
    id?: string;
    accessibilityLabel?: string;
    size?: 'base' | 'large' | 'large-100';
  } = $props();
</script>

<span {id} role="status" aria-label={accessibilityLabel} data-size={size}
  ><span aria-hidden="true"></span></span
>

<style>
  @reference 'tailwindcss';
  span {
    @apply inline-flex items-center justify-center;
  }
  span span {
    width: 20px;
    height: 20px;
    border: 2px solid #b7b7b7;
    border-top-color: var(--woopify-primary, #101010);
    border-radius: 50%;
    animation: spin 0.75s linear infinite;
  }
  [data-size='large'] span {
    width: 32px;
    height: 32px;
    border-width: 3px;
  }
  [data-size='large-100'] span {
    width: 44px;
    height: 44px;
    border-width: 4px;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    span span {
      animation-duration: 2s;
    }
  }
</style>
