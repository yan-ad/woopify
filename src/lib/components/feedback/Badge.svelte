<script module lang="ts">
  import type { Tone } from '../../types';
  /** Utility tones label categories; semantic tones convey status. */
  export type BadgeTone =
    | Tone
    | 'primary'
    | 'purple'
    | 'violet'
    | 'indigo'
    | 'blue'
    | 'cyan'
    | 'teal'
    | 'green'
    | 'lime'
    | 'yellow'
    | 'orange'
    | 'red'
    | 'pink'
    | 'gray';
</script>

<script lang="ts">
  import type { IconSource } from '../content/icon-source';
  import type { ChildrenProps } from '../../types';
  import Icon from '../content/Icon.svelte';
  let {
    children,
    id,
    tone = 'auto',
    color = 'base',
    size = 'base',
    icon,
  }: ChildrenProps & {
    tone?: BadgeTone;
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
    white-space: nowrap;
    flex-shrink: 0;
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
  [data-tone='primary'] {
    background: color-mix(in oklab, var(--woopify-primary, #101010) 16%, white);
    color: color-mix(in oklab, var(--woopify-primary, #101010) 45%, black);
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
  [data-tone='purple'] {
    background: #f3e8ff;
    color: #6b21a8;
  }
  [data-tone='violet'] {
    background: #ede9fe;
    color: #5b21b6;
  }
  [data-tone='indigo'] {
    background: #e0e7ff;
    color: #3730a3;
  }
  [data-tone='blue'] {
    background: #dbeafe;
    color: #1e40af;
  }
  [data-tone='cyan'] {
    background: #cffafe;
    color: #155e75;
  }
  [data-tone='teal'] {
    background: #ccfbf1;
    color: #115e59;
  }
  [data-tone='green'] {
    background: #dcfce7;
    color: #166534;
  }
  [data-tone='lime'] {
    background: #ecfccb;
    color: #3f6212;
  }
  [data-tone='yellow'] {
    background: #fef9c3;
    color: #854d0e;
  }
  [data-tone='orange'] {
    background: #ffedd5;
    color: #9a3412;
  }
  [data-tone='red'] {
    background: #fee2e2;
    color: #991b1b;
  }
  [data-tone='pink'] {
    background: #fce7f3;
    color: #9d174d;
  }
  [data-tone='gray'] {
    background: #f3f4f6;
    color: #374151;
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
