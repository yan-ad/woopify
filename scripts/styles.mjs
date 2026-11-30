import { compile } from '@tailwindcss/node';
/** Freeze Tailwind internals but preserve the public Woopify theme API. */
export function freezeTheme(css) {
  let previous;
  do {
    previous = css;
    css = css.replace(/var\(--(?!tw-|woopify-)[\w-]+,\s*((?:[^()]|\([^()]*\))*)\)/g, '$1');
  } while (css !== previous);
  return css;
}
export async function compileStyle(content, filename) {
  if (!content.includes('@reference') && !content.includes('@apply')) return content;
  const compiler = await compile(content, {
    base: process.cwd(),
    from: filename,
    onDependency() {},
  });
  return freezeTheme(compiler.build([]));
}
