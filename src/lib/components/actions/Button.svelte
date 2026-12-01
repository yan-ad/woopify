<script module lang="ts">
  import type { IconSource } from '../content/icon-source';
  import type { ChildrenProps } from '../../types';
  import type { Command } from './commands';
  export interface ButtonProps extends ChildrenProps {
    accessibilityLabel?: string;
    command?: Command;
    commandFor?: string;
    disabled?: boolean;
    download?: string;
    href?: string;
    icon?: IconSource;
    inlineSize?: 'auto' | 'fill' | 'fit-content';
    interestFor?: string;
    loading?: boolean;
    target?: string;
    tone?: 'auto' | 'neutral' | 'critical';
    type?: 'button' | 'reset' | 'submit';
    variant?: 'auto' | 'primary' | 'secondary' | 'tertiary';
    onclick?: (event: MouseEvent) => void;
    onblur?: (event: FocusEvent) => void;
    onfocus?: (event: FocusEvent) => void;
  }
</script>

<script lang="ts">
  import { menuTargets } from './menu-targets';
  import { getContext } from 'svelte';
  import { buttonContext, type ButtonContext } from './button-context';
  import { safeHref } from '../../types';
  import { sendCommand, interest } from './commands';
  import Icon from '../content/Icon.svelte';
  let {
    children,
    id,
    accessibilityLabel,
    command = '--auto',
    commandFor,
    disabled = false,
    download,
    href,
    icon,
    inlineSize = 'auto',
    interestFor,
    loading = false,
    target = 'auto',
    tone = 'auto',
    type = 'button',
    variant = 'auto',
    onclick,
    onblur,
    onfocus,
  }: ButtonProps = $props();
  const context = getContext<ButtonContext | undefined>(buttonContext);
  const resolvedVariant = $derived(
    variant === 'auto' ? (context?.variant ?? 'secondary') : variant,
  );
  const isMenu = $derived(!!commandFor && Object.hasOwn($menuTargets, commandFor));
  const menuExpanded = $derived(commandFor ? $menuTargets[commandFor] : false);
  function click(event: MouseEvent) {
    if (disabled || loading) {
      event.preventDefault();
      return;
    }
    onclick?.(event);
    if (commandFor && !event.defaultPrevented) {
      event.preventDefault();
      sendCommand(commandFor, command, event.currentTarget as HTMLElement);
    }
  }
  function hover(event: MouseEvent, open: boolean) {
    interest(interestFor, open, event.currentTarget as HTMLElement);
  }
  function focus(event: FocusEvent) {
    interest(interestFor, true, event.currentTarget as HTMLElement);
    onfocus?.(event);
  }
  function blur(event: FocusEvent) {
    interest(interestFor, false, event.currentTarget as HTMLElement);
    onblur?.(event);
  }
</script>

{#snippet content()}
  <span class="content" class:loading aria-hidden={loading ? true : undefined}>
    {#if icon && !(isMenu && children)}<span class="icon"><Icon type={icon} size="base" /></span
      >{/if}<span class="label">{@render children?.()}</span>
    {#if isMenu && (!icon || children)}<span class="menu-chevron"><Icon type="chevron-down" /></span
      >{/if}
  </span>
  {#if loading}<span class="woopify-button-spinner" aria-hidden="true"></span><span class="sr-only"
      >{@render children?.()}</span
    >{/if}
{/snippet}
{#if safeHref(href) && !commandFor}
  <a
    {id}
    href={disabled || loading ? undefined : safeHref(href)}
    {download}
    target={target === 'auto' ? undefined : target}
    rel={target === '_blank' ? 'noopener noreferrer' : undefined}
    class="woopify-button"
    data-variant={resolvedVariant}
    data-tone={tone}
    data-icon-only={(!!icon || isMenu) && !children}
    data-fill={inlineSize === 'fill'}
    aria-label={accessibilityLabel}
    aria-disabled={disabled || loading}
    aria-busy={loading}
    tabindex={disabled || loading ? -1 : undefined}
    data-menu-trigger={isMenu || undefined}
    data-command-for={commandFor}
    aria-controls={isMenu ? commandFor : undefined}
    aria-expanded={isMenu ? menuExpanded : undefined}
    aria-describedby={interestFor}
    onclick={click}
    onfocus={focus}
    onblur={blur}
    onmouseenter={(e) => hover(e, true)}
    onmouseleave={(e) => hover(e, false)}>{@render content()}</a
  >
{:else}
  <button
    {id}
    type={commandFor ? 'button' : type}
    disabled={disabled || loading}
    class="woopify-button"
    data-variant={resolvedVariant}
    data-tone={tone}
    data-icon-only={(!!icon || isMenu) && !children}
    data-fill={inlineSize === 'fill'}
    aria-label={accessibilityLabel}
    aria-busy={loading}
    data-menu-trigger={isMenu || undefined}
    data-command-for={commandFor}
    aria-controls={isMenu ? commandFor : undefined}
    aria-expanded={isMenu ? menuExpanded : undefined}
    aria-describedby={interestFor}
    onclick={click}
    onfocus={focus}
    onblur={blur}
    onmouseenter={(e) => hover(e, true)}
    onmouseleave={(e) => hover(e, false)}>{@render content()}</button
  >
{/if}

<style>
  @reference 'tailwindcss';
  .woopify-button {
    --button-fill: #ebebeb;
    --button-hover: #dedede;
    --button-pressed: #ddd;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    padding: 6px 12px;
    min-block-size: 28px;
    max-inline-size: 100%;
    box-sizing: border-box;
    border: 0;
    border-radius: 9999px;
    background: var(--button-fill);
    color: #101010;
    font-family:
      Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: -0.12px;
    line-height: 16px;
    text-align: center;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 150ms ease,
      transform 150ms ease;
  }
  .content {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-inline-size: 0;
  }
  .woopify-button[data-command-for] {
    white-space: nowrap;
    inline-size: max-content;
    min-inline-size: max-content;
    flex-shrink: 0;
  }
  .woopify-button[data-command-for] .content,
  .woopify-button[data-command-for] .label {
    white-space: nowrap;
    flex-shrink: 0;
  }
  .woopify-button[data-menu-trigger='true'] {
    white-space: nowrap;
    flex-shrink: 0;
  }
  .woopify-button[data-menu-trigger='true'] .label {
    white-space: nowrap;
  }
  .menu-chevron {
    display: inline-flex;
    margin-inline-start: 4px;
    color: #606060;
  }
  .woopify-button[data-command-for][data-menu-trigger='true'][data-icon-only='true'],
  .woopify-button[data-command-for][data-menu-trigger='true']:has(.label:empty) {
    inline-size: 28px;
    min-inline-size: 28px;
    block-size: 28px;
    padding: 4px;
  }
  .woopify-button[data-icon-only='true'] .menu-chevron,
  .woopify-button[data-menu-trigger='true']:has(.label:empty) .menu-chevron {
    margin-inline-start: 0;
  }
  .woopify-button[data-variant='primary'] .menu-chevron {
    color: inherit;
  }
  .menu-chevron :global(svg) {
    width: 16px;
    height: 16px;
  }
  .content.loading {
    visibility: hidden;
  }
  .icon {
    display: inline-flex;
    flex: none;
  }
  .icon :global(span) {
    color: inherit !important;
  }
  .icon :global(svg) {
    inline-size: 20px;
    block-size: 20px;
  }
  .icon :global(span.external > svg) {
    inline-size: 16px;
    block-size: 16px;
  }
  .woopify-button:has(.icon) {
    padding-block: 4px;
    white-space: nowrap;
  }
  .woopify-button:has(.icon):not([data-fill='true']) {
    min-inline-size: max-content;
  }
  .woopify-button:has(.icon) .label {
    white-space: nowrap;
  }
  .woopify-button:has(.icon) {
    padding-inline-start: 6px;
  }
  .woopify-button:has(.label > :global(span:last-child svg)) {
    padding-inline-end: 6px;
  }
  /* A slotted icon keeps normal pill padding, unlike the compact icon prop. */
  .woopify-button:has(.label > :global(span:only-child svg)):not(:has(.icon)) {
    padding: 6px 12px;
  }
  .woopify-button:has(.label > :global(span:only-child svg)):not(:has(.icon)) .label {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .label:empty {
    display: none;
  }
  .woopify-button[data-icon-only='true'],
  .woopify-button:has(.icon):has(.label:empty) {
    padding: 4px;
    min-inline-size: 28px;
  }
  .woopify-button:hover:not(:disabled):not([aria-disabled='true']) {
    background-color: var(--button-hover);
  }
  .woopify-button:active:not(:disabled):not([aria-disabled='true']) {
    background-color: var(--button-pressed);
    transform: scale(0.97);
  }
  .woopify-button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
    z-index: 1;
  }
  .woopify-button[data-tone='critical'] {
    --button-fill: #ffe7e6;
    --button-hover: #ffd0cc;
    --button-pressed: #fcb5b1;
    color: #7e100c;
  }
  .woopify-button[data-variant='primary'] {
    --button-fill: var(--woopify-primary, #101010);
    --button-hover: var(--woopify-primary-hover, #0a0a0a);
    --button-pressed: var(--woopify-primary-pressed, #0a0a0a);
    color: var(--woopify-primary-foreground, #fff);
    background-image:
      radial-gradient(50% 50% at 50% 0%, #ffffff33 0%, #fff0 100%),
      radial-gradient(49.59% 37.11% at 50.41% 101.56%, #ffffff26 0%, #fff0 66.46%);
    box-shadow:
      0 1px 0.5px -0.5px #00000021,
      0 1px 2px -0.5px #00000021,
      0 4px 6px -2px #00000021,
      0 2px 3px -1.5px #00000021,
      inset 0 0 4px 1px var(--woopify-primary, #101010),
      inset 0 0 4px 2px #ffffff1a,
      inset 0 0 12px -6px #ffffffbf;
  }
  .woopify-button[data-variant='primary'][data-tone='critical'] {
    color: #fff;
    --button-fill: #d82019;
    --button-hover: #ce1f18;
    --button-pressed: #b31a14;
    box-shadow:
      0 1px 0.5px -0.5px rgb(229 0 0 / 16%),
      0 1px 2px -0.5px rgb(229 0 0 / 16%),
      0 4px 6px -2px rgb(229 0 0 / 16%),
      0 2px 3px -1.5px rgb(255 0 0 / 10%),
      inset 0 0 4px 1px #f50000,
      inset 0 0 4px 2px #ffffff1a,
      inset 0 0 12px -6px #ffffffbf;
  }
  .woopify-button[data-variant='tertiary'] {
    --button-fill: transparent;
    --button-hover: #00000014;
    --button-pressed: #00000021;
  }
  .woopify-button:disabled,
  .woopify-button[aria-disabled='true'] {
    background: #0000000d;
    color: #a6a6a6;
    box-shadow: none;
    cursor: default;
  }
  .woopify-button[data-variant='primary']:disabled,
  .woopify-button[data-variant='primary'][aria-disabled='true'] {
    background: #00000021;
    color: #fff;
  }
  .woopify-button[data-variant='tertiary']:disabled,
  .woopify-button[data-variant='tertiary'][aria-disabled='true'] {
    background: transparent;
  }
  .woopify-button[aria-busy='true']:not([data-variant='primary'], [data-variant='tertiary']) {
    background: #f7f7f7;
  }
  .woopify-button[data-variant][data-tone][aria-busy='true'] {
    background-image: none;
    box-shadow: none;
  }
  @media (forced-colors: active) {
    .woopify-button-spinner {
      border-color: GrayText;
      border-top-color: CanvasText;
      border-left-color: CanvasText;
    }
  }
  .woopify-button[data-fill='true'] {
    inline-size: 100%;
    min-inline-size: 0;
  }
  .sr-only {
    @apply sr-only;
  }
  .woopify-button-spinner {
    position: absolute;
    inline-size: 14px;
    block-size: 14px;
    box-sizing: border-box;
    border: 1.5px solid #00000021;
    border-top-color: #101010;
    border-left-color: #101010;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .woopify-button {
      transition: none;
    }
    .woopify-button:active:not(:disabled):not([aria-disabled='true']) {
      transform: none;
    }
    .woopify-button-spinner {
      animation-duration: 2s;
    }
  }
</style>
