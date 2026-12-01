import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import CodePanel from '../src/docs/CodePanel.svelte';
import { highlight } from '../src/docs/highlight';
afterEach(cleanup);
it('highlights Svelte imports and markup with Shiki tokens', async () => {
  const code = `<script>\nimport { Button } from '@yan-ad/woopify';\n</script>\n<Button>Save</Button>`;
  const tokens = await highlight(code);
  expect(
    tokens
      .flat()
      .map((t) => t.content)
      .join(''),
  ).toBe(code.replaceAll('\n', ''));
  expect(new Set(tokens.flat().map((t) => t.color)).size).toBeGreaterThan(2);
});
it('displays and copies the same full source with imports', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  const code = `<script>\nimport { Button } from '@yan-ad/woopify';\n</script>\n<Button>Save</Button>`;
  const { container, getByRole } = render(CodePanel, { code });
  expect(container.querySelector('code')?.textContent).toContain(
    "import { Button } from '@yan-ad/woopify'",
  );
  await fireEvent.click(getByRole('button', { name: 'Copy code' }));
  expect(writeText).toHaveBeenCalledWith(code);
  await waitFor(() => expect(container.querySelector('span[style*="color"]')).not.toBeNull());
});
