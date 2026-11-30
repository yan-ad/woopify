export type Command = '--auto' | '--show' | '--hide' | '--toggle';
export function sendCommand(
  id: string | undefined,
  command: Command = '--auto',
  source?: HTMLElement,
) {
  if (!id) return;
  document
    .getElementById(id)
    ?.dispatchEvent(new CustomEvent('woopify-command', { detail: { command, source } }));
}
export function interest(id: string | undefined, open: boolean, source: HTMLElement) {
  if (id)
    document
      .getElementById(id)
      ?.dispatchEvent(new CustomEvent('woopify-interest', { detail: { open, source } }));
}
export function glyph(icon: string) {
  return (
    (
      {
        plus: '+',
        search: '⌕',
        'chevron-down': '⌄',
        'chevron-right': '›',
        x: '×',
        check: '✓',
        delete: '−',
        info: 'ⓘ',
        edit: '✎',
        'arrow-right': '→',
      } as Record<string, string>
    )[icon] ?? '•'
  );
}
