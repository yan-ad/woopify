import { compile } from '@tailwindcss/node';
/** Resolve Tailwind theme variables so a host Tailwind theme cannot restyle the kit. */
export function freezeTheme(css) {
  let previous;
  do {
    previous = css;
    css = css.replace(/var\(--(?!tw-)[\w-]+,\s*((?:[^()]|\([^()]*\))*)\)/g, '$1');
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
