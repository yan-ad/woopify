<script lang="ts">
  import type { IconSource } from '../content/icon-source';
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
    icon?: IconSource;
  } = $props();
</script>

<span
  {id}
  class="badge"
  class:has-icon={!!icon}
  data-tone={tone}
  data-color={color}
  data-size={size}
  >{#if icon}<span class="badge-icon"><Icon type={icon} size="small" /></span>{/if}<span
    class="badge-content">{@render children?.()}</span
  ></span
>

<style>
  @reference 'tailwindcss';
  .badge {
    @apply inline-flex items-center gap-1 rounded-lg text-[12px] font-medium;
    padding: 1px 6px;
    line-height: 18px;
    letter-spacing: -0.12px;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    background: #0000000d;
    color: #4a4a4a;
  }
  .has-icon[data-size='base'] {
    padding-inline-start: 4px;
  }
  .badge-content {
    display: contents;
  }
  .badge:has(.badge-content:empty).has-icon {
    box-sizing: border-box;
    justify-content: center;
    gap: 0;
    inline-size: 20px;
    block-size: 20px;
    padding: 2px;
  }
  .badge:has(.badge-content:empty).has-icon[data-size='large'] {
    inline-size: 28px;
    block-size: 28px;
    padding: 6px;
  }
  .badge:has(.badge-content:empty).has-icon[data-size='large-100'] {
    inline-size: 32px;
    block-size: 32px;
    padding: 8px;
  }
  .badge-icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 16px;
    block-size: 16px;
  }
  .badge-icon :global(svg) {
    inline-size: 16px;
    block-size: 16px;
  }
  [data-tone='info'] {
    background: #8ce1f8;
    color: #01596f;
  }
  [data-tone='success'] {
    background: #b3f782;
    color: #214b03;
  }
  [data-tone='caution'] {
    background: #ffe45c;
    color: #574100;
  }
  [data-tone='warning'] {
    background: #ffbf80;
    color: #6f2e01;
  }
  [data-tone='critical'] {
    background: #ffd0cc;
    color: #7e100c;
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
