/** A noninteractive visual bridge keeps the pill in place while its content changes. */
export function beginFeedbackMorph(host: HTMLElement | undefined) {
  if (!host || !host.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    return undefined;
  const source = [...host.querySelectorAll<HTMLElement>('.save-bar, .toast')].find((node) => {
    const parent = node.closest<HTMLElement>('.positioner') ?? node;
    return !parent.hidden && node.getBoundingClientRect().width > 0;
  });
  if (!source) return undefined;
  const from = source.getBoundingClientRect();
  const style = getComputedStyle(source);
  const shell = document.createElement('div');
  shell.setAttribute('aria-hidden', 'true');
  shell.inert = true;
  shell.dataset.feedbackMorph = '';
  Object.assign(shell.style, {
    position: 'fixed',
    top: `${from.top}px`,
    left: `${from.left}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    borderRadius: style.borderRadius,
    background: style.backgroundColor,
    boxShadow: style.boxShadow,
    overflow: 'hidden',
    pointerEvents: 'none',
  });
  const content = source.cloneNode(true) as HTMLElement;
  content.removeAttribute('id');
  content.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
  Object.assign(content.style, {
    margin: '0',
    boxShadow: 'none',
    width: `${from.width}px`,
    maxWidth: 'none',
  });
  shell.append(content);
  host.append(shell);
  host.dataset.feedbackMorphing = '';
  return {
    finish() {
      requestAnimationFrame(() => {
        const target = [...host.querySelectorAll<HTMLElement>('.save-bar, .toast')].find((node) => {
          if (shell.contains(node)) return false;
          return !(node.closest<HTMLElement>('.positioner') ?? node).hidden && node.offsetWidth > 0;
        });
        if (!target) {
          shell.remove();
          delete host.dataset.feedbackMorphing;
          return;
        }
        const to = target.getBoundingClientRect();
        const background = getComputedStyle(target).backgroundColor;
        target.style.opacity = '0';
        delete host.dataset.feedbackMorphing;
        const animation = shell.animate(
          [
            {
              left: `${from.left}px`,
              top: `${from.top}px`,
              width: `${from.width}px`,
              height: `${from.height}px`,
              background: style.backgroundColor,
            },
            {
              left: `${to.left}px`,
              top: `${to.top}px`,
              width: `${to.width}px`,
              height: `${to.height}px`,
              background,
            },
          ],
          { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' },
        );
        content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
        target.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 160,
          delay: 120,
          fill: 'backwards',
        });
        // The CSS visible state owns opacity after the reveal. Do not retain a
        // forwards-filled animation that would override a later close transition.
        target.style.removeProperty('opacity');
        animation.finished
          .catch(() => {})
          .finally(() => {
            shell.remove();
            target.style.removeProperty('opacity');
          });
      });
    },
    cancel() {
      shell.remove();
      delete host.dataset.feedbackMorphing;
    },
  };
}
