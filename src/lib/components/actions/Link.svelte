<script lang="ts">
  import type { ChildrenProps } from '../../types';
  import { safeHref } from '../../types';
  import { sendCommand, interest, type Command } from './commands';
  let {
    children,
    id,
    accessibilityLabel,
    href,
    download,
    target = 'auto',
    tone = 'auto',
    lang,
    command = '--auto',
    commandFor,
    interestFor,
    onclick,
  }: ChildrenProps & {
    accessibilityLabel?: string;
    href?: string;
    download?: string;
    target?: string;
    tone?: 'auto' | 'neutral' | 'critical';
    lang?: string;
    command?: Command;
    commandFor?: string;
    interestFor?: string;
    onclick?: (event: MouseEvent) => void;
  } = $props();
  function click(e: MouseEvent) {
    onclick?.(e);
    if (commandFor && !e.defaultPrevented) {
      e.preventDefault();
      sendCommand(commandFor, command, e.currentTarget as HTMLElement);
    }
  }
</script>

{#if commandFor || !safeHref(href)}<button
    type="button"
    {id}
    {lang}
    aria-label={accessibilityLabel}
    aria-describedby={interestFor}
    data-tone={tone}
    onclick={click}
    onmouseenter={(e) => interest(interestFor, true, e.currentTarget)}
    onmouseleave={(e) => interest(interestFor, false, e.currentTarget)}
    onfocus={(e) => interest(interestFor, true, e.currentTarget)}
    onblur={(e) => interest(interestFor, false, e.currentTarget)}>{@render children?.()}</button
  >{:else}<a
    {id}
    {lang}
    href={safeHref(href)}
    {download}
    target={target === 'auto' ? undefined : target}
    rel={target === '_blank' ? 'noopener noreferrer' : undefined}
    aria-label={accessibilityLabel}
    data-tone={tone}
    aria-describedby={interestFor}
    onclick={click}
    onmouseenter={(e) => interest(interestFor, true, e.currentTarget)}
    onmouseleave={(e) => interest(interestFor, false, e.currentTarget)}
    onfocus={(e) => interest(interestFor, true, e.currentTarget)}
    onblur={(e) => interest(interestFor, false, e.currentTarget)}>{@render children?.()}</a
  >{/if}

<style>
  @reference 'tailwindcss';
  a,
  button {
    @apply cursor-pointer underline-offset-2;
    color: var(--woopify-inline-link-color, var(--woopify-primary, #101010));
    background: none;
    border: 0;
    padding: 0;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-size: 13px;
    font-weight: 400;
    line-height: 20px;
    letter-spacing: -0.13px;
    border-radius: 4px;
    text-decoration: var(--woopify-inline-link-decoration, none);
  }
  a:hover,
  button:hover {
    text-decoration: underline;
  }
  [data-tone='critical'] {
    color: #b42318;
  }
  [data-tone='neutral'] {
    color: #303030;
  }
  a:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: 3px;
    border-radius: 4px;
  }
</style>
