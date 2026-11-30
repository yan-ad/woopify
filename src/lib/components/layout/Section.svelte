<script lang="ts">
  import { getContext, setContext } from 'svelte';
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import { headingContext } from './heading-context';
  interface Props extends ChildrenProps {
    heading?: string;
    subheading?: string;
    accessibilityLabel?: string;
    padding?: 'base' | 'none';
    accessory?: Snippet;
    graphic?: Snippet;
    primaryAction?: Snippet;
    secondaryActions?: Snippet;
    supplemental?: Snippet;
  }
  let {
    children,
    id,
    heading,
    subheading,
    accessibilityLabel,
    padding = 'base',
    accessory,
    graphic,
    primaryAction,
    secondaryActions,
    supplemental,
  }: Props = $props();
  const level = Math.min(getContext<number>(headingContext) ?? 2, 6);
  setContext(headingContext, Math.min(level + 1, 6));
  const uid = $props.id();
</script>

<section
  {id}
  aria-label={accessibilityLabel}
  aria-labelledby={!accessibilityLabel && heading ? uid : undefined}
>
  {#if heading || primaryAction || secondaryActions || supplemental}<header>
      <div class="titles">
        {#if heading}<div class="title">
            {#if graphic}<span aria-hidden="true">{@render graphic()}</span>{/if}<svelte:element
              this={'h' + level}
              id={uid}>{heading}</svelte:element
            >{@render accessory?.()}
          </div>{/if}{#if subheading}<p>{subheading}</p>{/if}
      </div>
      <div class="actions">
        {@render supplemental?.()}{@render secondaryActions?.()}{@render primaryAction?.()}
      </div>
    </header>{/if}
  <div class="body" class:padded={padding === 'base'}>{@render children?.()}</div>
</section>

<style>
  @reference 'tailwindcss';
  section {
    @apply text-[#101010];
    font-size: 0.8125rem;
    line-height: 20px;
    letter-spacing: -0.01em;
    min-inline-size: 0;
  }
  header {
    @apply flex flex-wrap items-center justify-between;
    gap: 8px 16px;
    padding-block-start: 16px;
    margin-block-end: 12px;
  }
  .titles {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-block-size: 28px;
    min-inline-size: 0;
    flex: 1;
  }
  .title,
  .actions {
    @apply flex flex-wrap items-center gap-2;
  }
  .title :is(h2, h3, h4, h5, h6) {
    margin: 0;
    font-size: 0.9375rem;
    font-weight: 500;
    line-height: 22px;
    letter-spacing: -0.01em;
  }
  p {
    margin: 4px 0 0;
    color: #4a4a4a;
    font-size: 0.8125rem;
  }
  .body {
    background: #fff;
    border-radius: 20px;
    min-inline-size: 0;
  }
  .actions:empty {
    display: none;
  }
  .padded {
    padding: 16px;
  }
</style>
