<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    children,
    invalid = false,
    disabled = false,
    readOnly = false,
    multiline = false,
  }: {
    children?: Snippet;
    invalid?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    multiline?: boolean;
  } = $props();
</script>

<div class="control" class:invalid class:disabled class:readonly={readOnly} class:multiline>
  {@render children?.()}
</div>

<style>
  .control {
    display: flex;
    align-items: center;
    min-inline-size: 0;
    min-block-size: 30px;
    padding-inline: 12px;
    border-radius: 12px;
    background: white;
    box-shadow: inset 0 0 0 1px #8c8c8c;
  }
  .control:not(.multiline) {
    min-block-size: 32px;
  }
  .control:focus-within {
    outline: none;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 4px 5px -2px #0000000a,
      0 0 0 1px #5083f0,
      0 0 0 3px rgb(53 115 246 / 6%),
      0 4px 20px 2px rgb(53 115 246 / 6%),
      inset 0 0 8px 1px rgb(53 115 246 / 5%);
  }
  .control.invalid {
    box-shadow: inset 0 0 0 1px #e2221a;
  }
  .control.disabled {
    background: #f7f7f7;
    color: #a6a6a6;
  }
  .control.readonly {
    background: #fafafa;
  }
  .control.multiline {
    align-items: flex-start;
  }
  @media (forced-colors: active) {
    .control:focus-within {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }

  .control.invalid:focus-within {
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 4px 5px -2px #0000000a,
      0 0 0 1px #ff394b,
      0 0 0 3px rgb(235 0 20 / 8%),
      0 4px 20px 2px rgb(235 0 20 / 6%),
      inset 0 0 8px 1px rgb(216 59 78 / 5%);
  }
</style>
