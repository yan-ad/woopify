import type { ThemedToken } from 'shiki';
let shared: Promise<import('shiki').HighlighterCore> | undefined;
export async function highlight(
  code: string,
  language: 'svelte' | 'bash' | 'typescript' | 'php' = 'svelte',
): Promise<ThemedToken[][]> {
  shared ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]);
    return createHighlighterCore({
      themes: [import('shiki/themes/github-dark.mjs')],
      langs: [
        import('shiki/langs/svelte.mjs'),
        import('shiki/langs/bash.mjs'),
        import('shiki/langs/typescript.mjs'),
        import('shiki/langs/php.mjs'),
      ],
      engine: createJavaScriptRegexEngine(),
    });
  })();
  return (await shared).codeToTokens(code, { lang: language, theme: 'github-dark' }).tokens;
}
