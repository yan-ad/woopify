<script lang="ts">
  import type { ChildrenProps, Tone } from '../../types';
  import Icon from '../content/Icon.svelte';
  let {
    children,
    id,
    tone = 'auto',
    color = 'base',
    size = 'base',
    icon,
  }: ChildrenProps & {
    tone?: Tone;
    color?: 'base' | 'strong';
    size?: 'base' | 'large' | 'large-100';
    icon?: string;
  } = $props();
</script>

<span {id} data-tone={tone} data-color={color} data-size={size}
  >{#if icon}<Icon type={icon} size="small" />{/if}{@render children?.()}</span
>

<style>
  @reference 'tailwindcss';
  span {
    @apply inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium;
    background: #e7e7e7;
    color: #454545;
  }
  [data-tone='info'] {
    background: #d5ebff;
    color: #003a73;
  }
  [data-tone='success'] {
    background: #c6f6d5;
    color: #045d37;
  }
  [data-tone='caution'],
  [data-tone='warning'] {
    background: #ffeb99;
    color: #694000;
  }
  [data-tone='critical'] {
    background: #ffd6d1;
    color: #8e1f0b;
  }
  [data-color='strong'] {
    font-weight: 700;
  }
  [data-size='large'] {
    font-size: 13px;
    padding: 4px 10px;
  }
  [data-size='large-100'] {
    font-size: 14px;
    padding: 5px 12px;
  }
</style>
