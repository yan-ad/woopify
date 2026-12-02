/** Keep a hidden feedback surface painted until its upward exit finishes. */
export function feedbackExit(node: HTMLElement, showing: boolean) {
  let previous = showing;
  let animation: Animation | undefined;
  function reset() {
    node.style.removeProperty('display');
    node.style.removeProperty('translate');
    node.style.removeProperty('opacity');
    node.style.removeProperty('transition');
  }
  return {
    update(next: boolean) {
      if (next === previous) return;
      const wasShowing = previous;
      previous = next;
      animation?.cancel();
      animation = undefined;
      reset();
      if (
        next ||
        !wasShowing ||
        !node.animate ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      )
        return;
      // hidden/inert/aria-hidden take effect immediately; only the visual exit remains.
      if (node.closest('[data-feedback-morphing]')) return;
      node.style.transition = 'none';
      node.style.setProperty('display', 'flex', 'important');
      node.style.translate = '0 0';
      node.style.opacity = '1';
      const distance = Math.max(16, node.getBoundingClientRect().bottom + 16);
      const current = node.animate(
        [
          { translate: '0 0', opacity: 1, offset: 0 },
          { translate: `0 -${distance * 0.85}px`, opacity: 1, offset: 0.75 },
          { translate: `0 -${distance}px`, opacity: 0, offset: 1 },
        ],
        { duration: 300, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
      );
      animation = current;
      void current.finished
        .catch(() => {})
        .then(() => {
          if (animation !== current) return;
          animation = undefined;
          reset();
          current.cancel();
        });
    },
    destroy() {
      animation?.cancel();
      reset();
    },
  };
}
