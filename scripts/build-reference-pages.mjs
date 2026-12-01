import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('src/docs/catalog.json', root), 'utf8'));

// Store text, never HTML. Svelte escapes every value when rendering it.
export function plainText(value) {
  return value
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\\([\\`*_[\]<>])/g, '$1')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function blocks(lines) {
  const result = [];
  let paragraph = [];
  const flush = () => {
    const text = plainText(paragraph.join(' '));
    if (text) result.push({ kind: 'paragraph', text });
    paragraph = [];
  };
  for (const line of lines) {
    if (!line.trim() || /^\s*(?:\*{3,}|-{3,})\s*$/.test(line)) {
      flush();
    } else if (/^\s*\|/.test(line)) {
      flush(); // Large source tables are not reference prose.
    } else if (/^#{3,6}\s/.test(line)) {
      flush();
      result.push({ kind: 'heading', text: plainText(line.replace(/^#+\s*/, '')) });
    } else {
      const item = line.match(/^\s*(?:[*+-]|\d+\.)\s+(.+)/);
      if (item) {
        flush();
        const last = result.at(-1);
        if (last?.kind === 'list') last.items.push(plainText(item[1]));
        else result.push({ kind: 'list', items: [plainText(item[1])] });
      } else if (/^\s+/.test(line) && result.at(-1)?.kind === 'list' && !paragraph.length) {
        const items = result.at(-1).items;
        items[items.length - 1] += ` ${plainText(line)}`;
      } else paragraph.push(line.trim());
    }
  }
  flush();
  return result;
}

function fields(lines) {
  const starts = [];
  lines.forEach((line, index) => {
    if (/^[*+-] \*\*[^*]+\*\*\s*$/.test(line)) starts.push(index);
  });
  const properties = starts.map((start, index) => {
    const body = lines.slice(start + 1, starts[index + 1] ?? lines.length);
    const typeIndex = body.findIndex((line) => /^\s*\*\*.+\*\*\s*$/.test(line));
    const type = typeIndex >= 0 ? plainText(body.splice(typeIndex, 1)[0]) : '';
    const defaultIndex = body.findIndex((line) => /^\s*\*\*Default:/.test(line));
    const defaultValue =
      defaultIndex >= 0
        ? plainText(body.splice(defaultIndex, 1)[0]).replace(/^Default:\s*/, '')
        : null;
    const description = blocks(body);
    return {
      name: plainText(lines[start].replace(/^[*+-]\s+/, '')),
      type,
      defaultValue,
      description,
      paragraphs: description
        .filter((block) => block.kind === 'paragraph')
        .map((block) => block.text),
    };
  });
  return { content: blocks(lines.slice(0, starts[0] ?? lines.length)), properties };
}

export function parseReference(markdown) {
  const clean = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  // Ignore headings and markup inside examples and type-code fences.
  const lines = clean.replace(/^\s*```[^\n]*\n[\s\S]*?^\s*```\s*$/gm, '').split(/\r?\n/);
  const titleIndex = lines.findIndex((line) => line.startsWith('# '));
  const firstSection = lines.findIndex(
    (line, index) => index > titleIndex && line.startsWith('## '),
  );
  const introLines = lines.slice(titleIndex + 1, firstSection < 0 ? lines.length : firstSection);
  const useIndex = introLines.findIndex((line) => /^#### Use cases/i.test(line));
  const useCases =
    useIndex < 0
      ? []
      : blocks(introLines.slice(useIndex + 1)).flatMap((block) =>
          block.kind === 'list' ? block.items : [],
        );
  const intro = blocks(useIndex < 0 ? introLines : introLines.slice(0, useIndex));
  const sections = [];
  let current;
  let excluded = false;
  for (const line of lines.slice(firstSection < 0 ? lines.length : firstSection)) {
    const heading = line.match(/^(#{2,3}) (.+)$/);
    if (heading) {
      if (heading[1].length === 2) {
        if (/^(Examples|Available icons)$/i.test(heading[2])) excluded = true;
        else if (/^(Best practices|Limitations|Content guidelines|Useful for)$/i.test(heading[2]))
          excluded = false;
      }
      if (excluded) continue;
      current = { title: plainText(heading[2]), level: heading[1].length, lines: [] };
      sections.push(current);
    } else if (!excluded && current) current.lines.push(line);
  }
  const guidance = sections.filter((s) =>
    /^(Best practices|Limitations|Content guidelines|Useful for)$/i.test(s.title),
  );
  const reference = sections.filter((s) => !guidance.includes(s));
  const primary = reference.shift();
  return {
    title: plainText(lines[titleIndex]?.replace(/^# /, '') ?? ''),
    intro,
    useCases,
    propertiesTitle: primary?.title ?? null,
    ...(primary ? fields(primary.lines) : { content: [], properties: [] }),
    subsections: reference.map((s) => ({ title: s.title, level: s.level, ...fields(s.lines) })),
    guidance: guidance.map((s) => ({ title: s.title, content: blocks(s.lines) })),
  };
}

const normalize = (url) => url.replace(/\.md$/, '').replace(/\/$/, '');
const files = await readdir(new URL('docs/reference/', root));
const sources = await Promise.all(
  files
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map(async (file) => {
      const markdown = await readFile(new URL(`docs/reference/${file}`, root), 'utf8');
      const url = markdown.match(/https:\/\/shopify\.dev\/docs\/[^\s'"\n]+/)?.[0];
      return { file, markdown, url: url ? normalize(url) : null };
    }),
);
const pages = {};
for (const component of catalog) {
  if (component.source?.startsWith('#')) {
    const previous = JSON.parse(
      await readFile(new URL('src/docs/reference-pages.json', root), 'utf8'),
    );
    pages[component.name] = previous.pages[component.name];
    continue;
  }
  const local =
    sources.find((s) => s.url === normalize(component.source)) ??
    sources.find(
      (s) =>
        s.file === `${component.family}-${component.slug}.md` ||
        s.file.endsWith(`-${component.slug}.md`),
    );
  let markdown = local?.markdown;
  let resolvedUrl = local?.url ?? component.source;
  let status = null;
  if (!markdown) {
    const slug = component.name
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
      .replace(/([a-z\d])([A-Z])/g, '$1-$2')
      .toLowerCase();
    for (const url of new Set([component.source, component.source.replace(/[^/]+$/, slug)])) {
      const response = await fetch(`${normalize(url)}.md`, { signal: AbortSignal.timeout(20000) });
      status = response.status;
      if (response.ok) {
        markdown = await response.text();
        resolvedUrl = normalize(url);
        break;
      }
    }
    if (!markdown) throw new Error(`No reference markdown for ${component.name}: HTTP ${status}`);
  }
  pages[component.name] = {
    name: component.name,
    slug: component.slug,
    ...parseReference(markdown),
    provenance: {
      sourceUrl: component.source,
      resolvedUrl,
      markdownUrl: `${resolvedUrl}.md`,
      localPath: local ? `docs/reference/${local.file}` : null,
      origin: local ? 'local-markdown' : 'url-fallback',
      sha256: createHash('sha256').update(markdown).digest('hex'),
    },
  };
}
const output = new URL('src/docs/reference-pages.json', root);
await writeFile(output, `${JSON.stringify({ schemaVersion: 1, pages }, null, 2)}\n`);
execFileSync(process.execPath, [
  fileURLToPath(new URL('node_modules/oxfmt/bin/oxfmt', root)),
  '--write',
  fileURLToPath(output),
]);
console.log(`Built ${Object.keys(pages).length} reference pages → ${fileURLToPath(output)}`);
