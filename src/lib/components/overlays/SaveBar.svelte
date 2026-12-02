<script lang="ts">
  import { feedbackPhase } from '../../utilities/feedback-portal';
  import { feedbackExit } from '../../utilities/feedback-exit';
  import Button from '../actions/Button.svelte';
  import { onMount, type Snippet } from 'svelte';
  import { acquireFeedbackPortal } from '../../utilities/feedback-portal';
  import { createSaveBarController } from '../../utilities/save-bar-controller';
  import type { SaveBarOptions } from '../../utilities/save-bar-types';
  let {
    open = $bindable(false),
    id,
    message = 'Unsaved changes',
    saveLabel = 'Save',
    discardLabel = 'Discard',
    onSave,
    onDiscard,
    onError,
    primaryAction,
    secondaryActions,
  }: SaveBarOptions & {
    open?: boolean;
    primaryAction?: Snippet<[{ save: () => Promise<boolean>; pending: boolean }]>;
    secondaryActions?: Snippet<[{ discard: () => Promise<boolean>; pending: boolean }]>;
  } = $props();
  export const controller = createSaveBarController();
  const saveState = controller.state;
  let host: HTMLDivElement;
  $effect(() =>
    controller.update({ id, message, saveLabel, discardLabel, onSave, onDiscard, onError }),
  );
  let lastOpen = false;
  $effect(() => {
    if (open !== lastOpen) {
      lastOpen = open;
      void (open ? controller.show() : controller.hide());
    }
  });
  $effect(() => {
    open = $saveState.showing;
    lastOpen = open;
  });
  onMount(() => {
    const portal = acquireFeedbackPortal();
    portal.target.append(host);
    return () => {
      host.remove();
      portal.release();
    };
  });
  export const show = () => controller.show();
  export const hide = () => controller.hide();
  export const save = () => controller.save();
  export const discard = () => controller.discard();
  export const leaveConfirmation = () => controller.leaveConfirmation();
  export const guardNavigation = (navigate: () => void | Promise<void>) =>
    controller.guardNavigation(navigate);
  let bar = $state<HTMLDivElement>();
  let visiblePending = $state<'save' | 'discard' | null>(null);
  $effect.pre(() => {
    // Delay activity feedback for quick actions; retain the painted state during exit.
    const pending = $saveState.pending;
    if (!$saveState.showing) return;
    if (!pending) {
      visiblePending = null;
      return;
    }
    const timer = setTimeout(() => {
      visiblePending = pending;
    }, 120);
    return () => clearTimeout(timer);
  });
  let lastJiggle = 0;
  $effect(() => {
    const revision = $saveState.jiggle;
    if (!revision || revision === lastJiggle || !bar?.animate) return;
    lastJiggle = revision;
    bar.getAnimations?.().forEach((animation) => animation.cancel());
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      bar.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-8px) rotate(-1deg)' },
          { transform: 'translateX(7px) rotate(1deg)' },
          { transform: 'translateX(-5px)' },
          { transform: 'translateX(3px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 380, easing: 'ease-out' },
      );
    }
  });
</script>

<div bind:this={host} data-woopify-save-bar-host>
  <div
    class="positioner"
    use:feedbackExit={$saveState.showing && $feedbackPhase === 'save'}
    hidden={!$saveState.showing || $feedbackPhase !== 'save'}
    inert={!$saveState.showing || $feedbackPhase !== 'save'}
    aria-hidden={!$saveState.showing || $feedbackPhase !== 'save'}
  >
    <div
      bind:this={bar}
      class="save-bar"
      {id}
      role="region"
      aria-label={$saveState.options.message ?? 'Unsaved changes'}
      aria-busy={$saveState.pending !== null}
    >
      <span class="message" role="status">{$saveState.options.message ?? 'Unsaved changes'}</span>
      <div class="actions">
        {#if secondaryActions}{@render secondaryActions({
            discard,
            pending: $saveState.pending !== null,
          })}{:else}<Button
            variant="secondary"
            disabled={visiblePending !== null}
            loading={visiblePending === 'discard'}
            onclick={() => void controller.discard()}
            >{$saveState.options.discardLabel ?? 'Discard'}</Button
          >
        {/if}
        {#if primaryAction}{@render primaryAction({
            save,
            pending: $saveState.pending !== null,
          })}{:else}<Button
            variant="primary"
            disabled={visiblePending !== null}
            loading={visiblePending === 'save'}
            onclick={() => void controller.save()}>{$saveState.options.saveLabel ?? 'Save'}</Button
          >
        {/if}
      </div>
    </div>
    {#if $saveState.error}<p class="error" role="alert">{$saveState.error}</p>{/if}
  </div>
</div>

<style>
  :global([data-feedback-morphing]) .positioner {
    transition: none !important;
  }

  .positioner[hidden] {
    display: none;
    opacity: 0;
    translate: 0 calc(-100% - 16px);
    transition:
      translate 300ms cubic-bezier(0.4, 0, 1, 1),
      opacity 70ms linear 230ms,
      display 300ms;
    transition-behavior: allow-discrete;
  }
  .positioner {
    opacity: 1;
    translate: 0;
    transition:
      opacity 200ms cubic-bezier(0.2, 0, 0, 1),
      display 200ms;
    transition-behavior: allow-discrete;
    position: fixed;
    inset-block-start: 8px;
    inset-inline: 12px;
    z-index: 10000;
    display: flex;
    align-items: center;
    flex-direction: column;
    pointer-events: none;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  @starting-style {
    .positioner {
      opacity: 0;
      translate: 0;
    }
  }
  :global([data-feedback-morphing]) .save-bar {
    transition: none !important;
  }
  .save-bar {
    scale: 1;
    clip-path: inset(0 round 999px);
    transform-origin: center top;
    transition:
      scale 420ms cubic-bezier(0.22, 1, 0.36, 1),
      clip-path 420ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  @starting-style {
    .positioner:not([hidden]) .save-bar {
      scale: 0.9 0.7;
      clip-path: inset(10% calc(50% - 22px) round 999px);
    }
  }
  .save-bar {
    --woopify-primary: #fff;
    --woopify-primary-foreground: #101010;
    --woopify-primary-hover: #f2f2f2;
    --woopify-primary-pressed: #e3e3e3;
    display: flex;
    align-items: center;
    gap: 24px;
    max-inline-size: 100%;
    box-sizing: border-box;
    padding: 4px 4px 4px 12px;
    border-radius: 999px;
    background: #080808;
    color: #f2f2f2;
    box-shadow:
      0 2px 4px #0003,
      0 8px 20px #00000026;
    pointer-events: auto;
  }
  .message {
    font-size: 14px;
    line-height: 20px;
    overflow-wrap: anywhere;
    min-inline-size: 0;
  }
  .actions {
    display: flex;
    flex: none;
    align-items: center;
    gap: 4px;
  }
  .actions :global(.woopify-button) {
    font-size: 14px;
    line-height: 20px;
    min-block-size: 32px;
    padding: 6px 14px;
  }
  .actions :global(.woopify-button[data-variant='secondary']) {
    background: #303030;
    color: #f2f2f2;
    box-shadow: none;
  }
  .actions :global(.woopify-button[data-variant='secondary']:not(:disabled):hover) {
    background: #404040;
  }
  .actions :global(.woopify-button[data-variant='secondary']:not(:disabled):active) {
    background: #505050;
  }
  .actions :global(.woopify-button[data-variant='primary']) {
    background: #fff;
    color: #101010;
    box-shadow: none;
  }
  .actions :global(.woopify-button:focus-visible) {
    outline-color: #8cc8ff;
    outline-offset: 1px;
  }
  .error {
    margin: 8px 0 0;
    max-inline-size: min(480px, 100%);
    padding: 8px 12px;
    border-radius: 8px;
    background: #fff0ee;
    color: #8e1f0b;
    font-size: 13px;
    pointer-events: auto;
  }
  @media (prefers-reduced-motion: reduce) {
    .save-bar {
      scale: 1;
      clip-path: none;
      transition: none;
    }
    @starting-style {
      .positioner:not([hidden]) .save-bar {
        scale: 1;
        clip-path: none;
      }
    }
    .positioner,
    .positioner[hidden] {
      translate: none;
      transition:
        opacity 80ms linear,
        display 80ms;
      transition-behavior: allow-discrete;
    }
    @starting-style {
      .positioner {
        translate: none;
      }
    }
  }
  @media (max-width: 400px) {
    .save-bar {
      gap: 8px;
      padding-inline-start: 12px;
    }
    .message {
      font-size: 12px;
    }
    .actions :global(.woopify-button) {
      font-size: 13px;
      padding-inline: 10px;
    }
  }
  @media (forced-colors: active) {
    .save-bar {
      border: 1px solid CanvasText;
      background: Canvas;
      color: CanvasText;
    }
  }
</style>
