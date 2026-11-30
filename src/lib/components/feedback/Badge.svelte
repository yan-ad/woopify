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

<span
  {id}
  class="badge"
  class:has-icon={!!icon}
  data-tone={tone}
  data-color={color}
  data-size={size}
  >{#if icon}<span class="badge-icon"><Icon type={icon} size="small" /></span
    >{/if}{@render children?.()}</span
>

<style>
  @reference 'tailwindcss';
  .badge {
    @apply inline-flex items-center gap-1 rounded-lg text-[12px] font-medium;
    padding: 1px 6px;
    line-height: 18px;
    letter-spacing: -0.12px;
    font-family: ShopifyInter, Inter, ui-sans-serif, system-ui, sans-serif;
    background: #0000000d;
    color: #4a4a4a;
  }
  .has-icon[data-size='base'] {
    padding-inline-start: 4px;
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
