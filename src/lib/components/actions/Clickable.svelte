<script lang="ts">
  import type { ButtonProps } from './Button.svelte';
  import { safeHref, type Spacing, spacing } from '../../types';
  import { layout, layoutStyles, role, type LayoutRole } from '../layout/layout';
  import { sendCommand, interest } from './commands';
  let {
    children,
    id,
    accessibilityLabel,
    disabled = false,
    loading = false,
    href,
    download,
    target = 'auto',
    type = 'button',
    command = '--auto',
    commandFor,
    interestFor,
    onclick,
    onfocus,
    onblur,
    padding = 'none',
    background = 'transparent',
    borderRadius = 'none',
    border = 'none',
    inlineSize = 'auto',
    blockSize,
    overflow,
    maxInlineSize,
    minBlockSize,
    minInlineSize,
    display,
    maxBlockSize,
    accessibilityRole,
  }: ButtonProps & {
    padding?: Spacing;
    background?: 'transparent' | 'base' | 'subdued';
    borderRadius?: 'none' | 'base' | 'large';
    border?: 'none' | 'base';
    inlineSize?: string;
    blockSize?: string;
    overflow?: 'visible' | 'hidden';
    maxInlineSize?: string;
    minBlockSize?: string;
    minInlineSize?: string;
    display?: string;
    maxBlockSize?: string;
    accessibilityRole?: LayoutRole;
  } = $props();
  const styles = $derived({
    blockSize,
    overflow,
    maxInlineSize,
    minBlockSize,
    minInlineSize,
    display,
    maxBlockSize,
    inlineSize: inlineSize === 'fill' ? '100%' : inlineSize,
  });
  function click(e: MouseEvent) {
    if (disabled || loading) {
      e.preventDefault();
      return;
    }
    onclick?.(e);
    if (commandFor && !e.defaultPrevented) {
      e.preventDefault();
      sendCommand(commandFor, command, e.currentTarget as HTMLElement);
    }
  }
</script>

{#snippet body()}{@render children?.()}{/snippet}
{#if safeHref(href) && !commandFor}<a
    class="woopify-clickable"
    {id}
    href={disabled || loading ? undefined : safeHref(href)}
    {download}
    target={target === 'auto' ? undefined : target}
    rel={target === '_blank' ? 'noopener noreferrer' : undefined}
    aria-label={accessibilityLabel}
    aria-disabled={disabled || loading}
    aria-busy={loading}
    data-background={background}
    data-radius={borderRadius}
    data-border={border}
    data-fill={inlineSize === 'fill'}
    role={accessibilityRole
      ? (role(accessibilityRole) as import('svelte/elements').AriaRole)
      : undefined}
    style={layoutStyles(styles)}
    use:layout={styles}
    style:padding={spacing[padding]}
    onclick={click}
    {onfocus}
    {onblur}
    onmouseenter={(e) => interest(interestFor, true, e.currentTarget)}
    onmouseleave={(e) => interest(interestFor, false, e.currentTarget)}>{@render body()}</a
  >{:else}<button
    class="woopify-clickable"
    {id}
    type={commandFor ? 'button' : type}
    disabled={disabled || loading}
    aria-label={accessibilityLabel}
    aria-busy={loading}
    data-background={background}
    data-radius={borderRadius}
    data-border={border}
    data-fill={inlineSize === 'fill'}
    role={accessibilityRole
      ? (role(accessibilityRole) as import('svelte/elements').AriaRole)
      : undefined}
    style={layoutStyles(styles)}
    use:layout={styles}
    style:padding={spacing[padding]}
    onclick={click}
    onfocus={(e) => {
      interest(interestFor, true, e.currentTarget);
      onfocus?.(e);
    }}
    onblur={(e) => {
      interest(interestFor, false, e.currentTarget);
      onblur?.(e);
    }}>{@render body()}</button
  >{/if}

<style>
  @reference 'tailwindcss';
  a,
  button {
    @apply inline-block cursor-pointer text-left;
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    font: inherit;
    color: inherit;
    text-decoration: none;
    background: transparent;
    border: 0;
    transition: background-color 150ms ease;
  }
  a:hover:not([aria-disabled='true']),
  button:hover:not(:disabled) {
    background-color: #f7f7f7;
    color: inherit;
    text-decoration: none;
  }
  [data-background='subdued']:hover:not(:disabled):not([aria-disabled='true']) {
    background-color: #ebebeb;
  }
  a:active:not([aria-disabled='true']),
  button:active:not(:disabled) {
    background-color: #e5e5e5;
    color: inherit;
  }
  .woopify-clickable:hover:not(:focus-visible),
  .woopify-clickable:focus:not(:focus-visible) {
    outline: none;
    box-shadow: none;
    text-decoration: none;
  }
  a:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: 3px;
  }
  [data-background='base'] {
    background: #fff;
  }
  [data-background='subdued'] {
    background: #f3f3f3;
  }
  [data-radius='base'] {
    border-radius: 8px;
  }
  [data-radius='large'] {
    border-radius: 12px;
  }
  [data-border='base'] {
    border: 1px solid #dedede;
  }
  [data-fill='true'] {
    width: 100%;
  }
  :disabled,
  [aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
  }
  @media (prefers-reduced-motion: reduce) {
    a,
    button {
      transition: none;
    }
  }
</style>
