import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const viewport = { width: 1440, height: 1000 };
const navigationTimeoutMs = 30000;
const subjectTimeoutMs = 15000;
const pageTimeoutMs = 55000;
const catalogBytes = await readFile(new URL('src/docs/catalog.json', root));
const catalog = JSON.parse(catalogBytes);
const entries = Array.from({ length: catalog.length });

// Preserve catalog/DOM order and sort attribute maps, not HTML or option order.
function attributes(element) {
  return Object.fromEntries(
    [...element.attributes]
      .map(({ name, value }) => [name, value])
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}

async function firstSubject(page) {
  const deadline = Date.now() + subjectTimeoutMs;
  while (Date.now() < deadline) {
    // frameElements preserve document iframe order (rather than attachment order).
    for (const iframe of await page.locator('iframe').all()) {
      try {
        const handle = await iframe.elementHandle({ timeout: 500 });
        const frame = await handle?.contentFrame();
        await handle?.dispose();
        if (frame && (await frame.locator('#subject').count())) return { frame, iframe };
      } catch {
        // Frames can detach during hydration; retry until the bounded deadline.
      }
    }
    await page.waitForTimeout(100);
  }
  return null;
}

async function capture(context, item) {
  if (item.source?.startsWith('#')) {
    const previous = JSON.parse(
      await readFile(new URL('src/docs/reference-playgrounds.json', root), 'utf8'),
    );
    return previous.entries.find((entry) => entry.name === item.name);
  }
  const page = await context.newPage();
  page.setDefaultTimeout(2000);
  page.setDefaultNavigationTimeout(navigationTimeoutMs);
  const record = {
    name: item.name,
    slug: item.slug,
    source: item.source,
    finalUrl: null,
    httpStatus: null,
    redirects: [],
    status: 'failed',
    failure: null,
    iframeCount: null,
    playground: null,
  };
  let timer;
  try {
    const work = async () => {
      const response = await page.goto(item.source, { waitUntil: 'domcontentloaded' });
      record.finalUrl = page.url();
      record.httpStatus = response?.status() ?? null;
      let request = response?.request();
      while (request) {
        record.redirects.unshift(request.url());
        request = request.redirectedFrom();
      }
      const selected = await firstSubject(page);
      record.iframeCount = await page.locator('iframe').count();
      if (!selected) {
        record.failure = {
          kind: record.iframeCount === 0 ? 'missing-iframe' : 'missing-subject',
          message: `No iframe containing #subject observed within ${subjectTimeoutMs}ms after DOMContentLoaded.`,
        };
        return;
      }
      const { frame, iframe } = selected;
      // Let initial parent-to-frame state messages settle; never wait on networkidle.
      await page.waitForTimeout(300);
      const panel = await iframe.evaluate((element) => {
        // Live DOM inspection shows Stage > iframe and sibling aside in PropPlayground.
        // Do not fall back to main/document: that would capture search/version controls.
        let parent = element.parentElement;
        while (
          parent &&
          ![...parent.classList].some((name) => name.startsWith('_PropPlayground_'))
        ) {
          parent = parent.parentElement;
        }
        if (!parent) return null;
        const controls = [...parent.querySelectorAll('input, select, textarea, button')].map(
          (control, order) => {
            const labels = [...(control.labels ?? [])]
              .filter((label) => parent.contains(label))
              .map((label) => label.textContent.trim());
            const labelledBy = (control.getAttribute('aria-labelledby') ?? '')
              .split(/\s+/)
              .map((id) => document.getElementById(id))
              .filter((label) => label && parent.contains(label))
              .map((label) => label.textContent.trim());
            const options = control.options ?? control.list?.options ?? [];
            return {
              order,
              property: control.getAttribute('data-component-extra-property'),
              label:
                labels.join(' ') ||
                labelledBy.join(' ') ||
                control.getAttribute('aria-label') ||
                (control.localName === 'button' ? control.textContent.trim() : null),
              tag: control.localName,
              kind: control.localName === 'input' ? control.type : control.localName,
              options: [...options].map((option) => ({
                label: option.label,
                value: option.value,
                selected: 'selected' in option ? option.selected : null,
                disabled: option.disabled,
              })),
              value: control.value ?? null,
              checked: control.matches('input[type="checkbox"], input[type="radio"]')
                ? control.checked
                : null,
              min: control.getAttribute('min'),
              max: control.getAttribute('max'),
              step: control.getAttribute('step'),
              disabled: control.disabled,
            };
          },
        );
        const style = getComputedStyle(parent);
        return {
          root: {
            tag: parent.localName,
            className: parent.className,
            display: style.display,
            gridTemplateColumns: style.gridTemplateColumns,
          },
          iframe: {
            title: element.title,
            src: element.getAttribute('src'),
            sandbox: element.getAttribute('sandbox'),
          },
          controls,
        };
      });
      if (!panel) {
        record.failure = {
          kind: 'missing-playground-parent',
          message:
            'Subject exists but no nearest PropPlayground ancestor; controls were not guessed.',
        };
        return;
      }
      const preview = await frame.evaluate(`(() => {
        const attributes = ${attributes.toString()};
        const subject = document.querySelector('#subject');
        const container = document.querySelector('#preview-container');
        if (!subject) throw new Error('Subject detached before capture');
        const style = container ? getComputedStyle(container) : null;
        return {
          subject: { tag: subject.localName, outerHTML: subject.outerHTML, attributes: attributes(subject), childrenHTML: subject.innerHTML },
          container: container ? {
            attributes: attributes(container), computedWidth: style.width, display: style.display,
            layoutType: style.display === 'contents' ? 'inline' : style.display,
            boundingWidth: container.getBoundingClientRect().width,
            bodyDisplay: getComputedStyle(document.body).display,
            bodyPlaceItems: getComputedStyle(document.body).placeItems
          } : null
        };
      })()`);
      record.playground = { ...panel, ...preview };
      record.status = response && !response.ok() ? 'failed' : 'captured';
      if (record.status === 'failed')
        record.failure = {
          kind: 'http-error',
          message: `HTTP ${response.status()}; observed playground retained.`,
        };
    };
    await Promise.race([
      work(),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Page capture exceeded ${pageTimeoutMs}ms`)),
          pageTimeoutMs,
        );
      }),
    ]);
  } catch (error) {
    record.status = 'failed';
    record.finalUrl = page.url();
    record.failure = { kind: 'capture-error', message: String(error.message).split('\n')[0] };
  } finally {
    clearTimeout(timer);
    await page.close({ runBeforeUnload: false });
  }
  return record;
}

const browser = await chromium.launch({ executablePath, headless: true, timeout: 15000 });
let browserVersion;
try {
  browserVersion = browser.version();
  const context = await browser.newContext({
    viewport,
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(4, catalog.length) }, async () => {
      while (next < catalog.length) {
        const index = next++;
        entries[index] = await capture(context, catalog[index]);
        console.log(
          `${index + 1}/${catalog.length} ${entries[index].name}: ${entries[index].status}${entries[index].failure ? ` (${entries[index].failure.kind})` : ''}`,
        );
      }
    }),
  );
  await context.close();
} finally {
  await browser.close();
}

const capturedAt = new Date().toISOString();
const failures = entries.filter((entry) => entry.status !== 'captured');
const output = {
  schemaVersion: 1,
  capturedAt,
  catalogSha256: createHash('sha256').update(catalogBytes).digest('hex'),
  capture: {
    executablePath,
    browserVersion,
    viewport,
    concurrency: 4,
    waitUntil: 'domcontentloaded',
    navigationTimeoutMs,
    subjectTimeoutMs,
    pageTimeoutMs,
  },
  summary: {
    total: entries.length,
    captured: entries.length - failures.length,
    failed: failures.length,
  },
  entries,
};
await writeFile(
  new URL('src/docs/reference-playgrounds.json', root),
  `${JSON.stringify(output, null, 2)}\n`,
);
const redirects = entries.filter((entry) => entry.source !== entry.finalUrl);
await writeFile(
  new URL('docs/playground-sync.md', root),
  `# Reference playground sync

Run \`node scripts/sync-playgrounds.mjs\` from any working directory after installing project dependencies and system Google Chrome. Then run \`npx oxfmt --write scripts/sync-playgrounds.mjs docs/playground-sync.md src/docs/reference-playgrounds.json\`. No browser download is needed.

## Coverage

- Capture: ${capturedAt}; Chrome ${browserVersion}; viewport 1440 × 1000, en-US, UTC, light mode.
- Every catalog source was navigated directly: **${entries.length - failures.length}/${entries.length} captured**, **${failures.length} failed**. No replacement URLs or inferred previews.
- At most four pages; DOMContentLoaded navigation (30s), then up to 15s for the first document-order iframe containing \`#subject\`; 55s overall page deadline. Pages and browser close in finally blocks.
- Redirected/different final URLs: ${redirects.length ? redirects.map((entry) => `\n  - ${entry.name}: ${entry.source} → ${entry.finalUrl}`).join('') : 'none'}.

## Metadata

\`src/docs/reference-playgrounds.json\` is the canonical snapshot: schema version, UTC capture time, catalog SHA-256, browser/settings, summary, and entries in catalog order. Each entry records source/final URL, HTTP status, navigation redirect URL chain (including source/final), iframe count, capture status/failure and nullable playground.

A playground contains its observed parent/iframe identity; controls in zero-based DOM order with property, associated label, native tag/kind, ordered select/datalist options (label/value/selected/disabled), live value/checked, raw min/max/step attributes and disabled state; subject tag/outerHTML/sorted attributes/childrenHTML; and preview-container attributes/computed width/display/bounding width/layout type plus body layout. Missing scalar metadata is null; no options is an empty array. Non-checkbox/radio checked state is null.

## Failures

${failures.length ? failures.map((entry) => `- **${entry.name}** (\`${entry.failure.kind}\`): ${entry.failure.message} Source: ${entry.source}; final: ${entry.finalUrl}; HTTP: ${entry.httpStatus}; iframes: ${entry.iframeCount}.`).join('\n') : 'None observed in this run.'}

## Scope and limitations

The live DOM was inspected before selecting controls: the preview iframe sits in a Stage div beside the properties aside within a PropPlayground div. Extraction ascends only to that nearest observed PropPlayground class prefix and reads native inputs/selects/textareas/buttons there; it never falls back to page-wide selectors or includes iframe-demo controls or description-trigger spans. Labels use native label association, then scoped aria-labelledby/aria-label/button text. Datalist options are retained, including large icon lists.

Only the first subject preview and its initial state are captured, after a 300ms state-message settling window. No interactions, exhaustive variants, screenshots, shadow DOM, event semantics, or proof of runtime upgrade/loading are included. The HTML is remote untrusted data, not code to execute. \`layoutType: inline\` denotes observed display:contents; otherwise layoutType is the actual CSS display value. A contents container can have computed width auto and bounding width zero; those measurements are preserved, not replaced with guessed widths. Missing preview containers stay null. Network/hydration delays or future DOM changes may yield honest failures; rerun to refresh. Stable key/catalog/DOM ordering is used, but timestamps, upstream markup and computed layout can change. A partial run writes failures and exits 1; launch/write errors are fatal.
`,
);
if (failures.length) process.exitCode = 1;
