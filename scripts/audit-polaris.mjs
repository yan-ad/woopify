import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Browser inspection only: never replay source HTML or captured script text.
const catalog = JSON.parse(await readFile(new URL('../src/docs/catalog.json', import.meta.url)));
const output = new URL('../.playwright/polaris-audit/', import.meta.url);
const report = new URL('../docs/polaris-visual-audit.json', import.meta.url);
await mkdir(output, { recursive: true });
const localOnly = process.env.AUDIT_LOCAL_ONLY === '1';
const filter = new Set(
  (process.env.AUDIT_FILTER || '')
    .split(',')
    .map((slug) => slug.trim())
    .filter(Boolean),
);
for (const slug of filter) {
  if (!catalog.some((item) => item.slug === slug))
    throw new Error(`Unknown AUDIT_FILTER slug: ${slug}`);
}
const concurrency = Math.min(2, Math.max(1, Number(process.env.AUDIT_CONCURRENCY) || 2));
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 1,
  colorScheme: 'light',
  reducedMotion: 'reduce',
  locale: 'en-US',
  timezoneId: 'UTC',
});
const results = Array.from({ length: catalog.length });
if (filter.size || (!localOnly && process.env.AUDIT_RESUME === '1')) {
  try {
    const previous = JSON.parse(await readFile(report, 'utf8'));
    for (const entry of previous.components) {
      const i = catalog.findIndex((c) => c.slug === entry.slug);
      if (
        i >= 0 &&
        (filter.size
          ? !filter.has(entry.slug)
          : entry.status === 'captured' ||
            (entry.status === 'unavailable' && entry.name === 'URLField'))
      )
        results[i] = entry;
    }
  } catch {}
}
const properties = [
  'display',
  'visibility',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'lineHeight',
  'letterSpacing',
  'color',
  'backgroundColor',
  'backgroundImage',
  'borderRadius',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderLeft',
  'boxShadow',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'gap',
  'rowGap',
  'columnGap',
  'width',
  'height',
  'minWidth',
  'maxWidth',
  'boxSizing',
  'alignItems',
  'justifyContent',
  'opacity',
  'content',
];
function inspect(root, properties) {
  const nodes = [];
  const walk = (el, path) => {
    const computed = getComputedStyle(el);
    const styles = Object.fromEntries(properties.map((p) => [p, computed[p]]));
    const r = el.getBoundingClientRect();
    nodes.push({
      path,
      tag: el.localName,
      id: el.id || null,
      text: [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .join(' ')
        .slice(0, 200),
      rect: { x: r.x, y: r.y, width: r.width, height: r.height },
      styles,
      pseudo: Object.fromEntries(
        ['::before', '::after', '::marker', '::placeholder'].map((p) => {
          const s = getComputedStyle(el, p);
          return [p, Object.fromEntries(properties.map((k) => [k, s[k]]))];
        }),
      ),
    });
    [...el.children].forEach((child, i) => walk(child, `${path}/${child.localName}[${i}]`));
    if (el.shadowRoot)
      [...el.shadowRoot.children].forEach((child, i) =>
        walk(child, `${path}/#shadow/${child.localName}[${i}]`),
      );
  };
  walk(root, root.localName);
  return {
    nodes,
    fonts: [...document.fonts].map((f) => ({
      family: f.family,
      status: f.status,
      style: f.style,
      weight: f.weight,
      stretch: f.stretch,
    })),
    fontSetStatus: document.fonts.status,
    images: nodes
      .filter((n) => n.tag === 'img')
      .map((_n) => {
        const all = [];
        const visit = (r) => {
          all.push(...r.querySelectorAll('img'));
          for (const e of r.querySelectorAll('*')) if (e.shadowRoot) visit(e.shadowRoot);
        };
        visit(root);
        return all.map((i) => ({
          src: i.currentSrc,
          complete: i.complete,
          naturalWidth: i.naturalWidth,
        }));
      })
      .flat()
      .filter((v, i, a) => a.findIndex((x) => x.src === v.src) === i),
    scripts: [...document.scripts].filter((s) => s.src).map((s) => s.src),
    stylesheets: [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href),
    resources: performance.getEntriesByType('resource').map((r) => ({
      name: r.name,
      initiatorType: r.initiatorType,
      transferSize: r.transferSize,
      decodedBodySize: r.decodedBodySize,
      duration: r.duration,
    })),
  };
}
async function settle(frame) {
  await frame.evaluate(async () => {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]);
    const images = [];
    const visit = (r) => {
      images.push(...r.querySelectorAll('img'));
      for (const e of r.querySelectorAll('*')) if (e.shadowRoot) visit(e.shadowRoot);
    };
    visit(document);
    await Promise.all(
      images.map((i) =>
        Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]),
      ),
    );
    const freeze = (r) => {
      for (const a of r.getAnimations()) {
        try {
          a.pause();
          a.currentTime = 0;
        } catch {}
      }
      for (const e of r.querySelectorAll('*')) if (e.shadowRoot) freeze(e.shadowRoot);
    };
    freeze(document);
  });
}
async function firstSubject(page) {
  const end = Date.now() + 25000;
  while (Date.now() < end) {
    for (const iframe of await page.locator('iframe').all()) {
      try {
        const h = await iframe.elementHandle({ timeout: 400 });
        const frame = await h?.contentFrame();
        await h?.dispose();
        if (frame && (await frame.locator('#subject').count())) return frame;
      } catch {
        /* Hydration can replace the iframe; retry within deadline. */
      }
    }
    await page.waitForTimeout(100);
  }
  return null;
}
// Move only the capture origin; preserve natural geometry and any existing transform.
async function normalizeOrigin(target) {
  await target.scrollIntoViewIfNeeded();
  const before = await target.evaluate((element) => {
    const r = element.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  // Locator clips use page coordinates, including the iframe's own offset.
  const pageBefore = await target.boundingBox();
  if (!pageBefore) throw new Error('Capture root has no bounding box');
  const delta = {
    x: Math.round(pageBefore.x) - pageBefore.x,
    y: Math.round(pageBefore.y) - pageBefore.y,
  };
  await target.evaluate((element, delta) => {
    if (getComputedStyle(element).translate !== 'none')
      throw new Error('Capture root already has an individual translate; cannot overwrite it');
    element.style.setProperty('translate', `${delta.x}px ${delta.y}px`, 'important');
  }, delta);
  const after = await target.boundingBox();
  const aligned =
    after &&
    Math.abs(after.x - Math.round(after.x)) < 0.001 &&
    Math.abs(after.y - Math.round(after.y)) < 0.001;
  return {
    status: aligned ? 'normalized' : 'unknown',
    method: 'CSS individual translate to nearest integer page origin; no resize, crop or padding',
    before,
    pageBefore,
    delta,
    after,
  };
}
function referenceAlignment(record) {
  if (record.referenceAlignment) return record.referenceAlignment;
  const rect = record.reference?.nodes?.[0]?.rect;
  return {
    status: 'unknown',
    reason:
      rect && [rect.x, rect.y].some((value) => Math.abs(value - Math.round(value)) > 0.001)
        ? 'Saved raw reference has a fractional capture origin; possible capture padding/antialiasing requires live recapture'
        : 'Saved reference lacks page-coordinate origin normalization evidence; live recapture required',
    savedRootRect: rect,
  };
}
function histogram(data) {
  const h = {};
  for (const p of properties) {
    h[p] = {};
    for (const n of data.nodes.filter(
      (n) => n.rect.width > 0 && n.rect.height > 0 && !['style', 'script'].includes(n.tag),
    )) {
      const v = n.styles[p];
      h[p][v] = (h[p][v] || 0) + 1;
    }
  }
  return h;
}
function differences(reference, local) {
  const a = histogram(reference),
    b = histogram(local);
  return properties
    .filter((p) => JSON.stringify(a[p]) !== JSON.stringify(b[p]))
    .map((property) => ({ property, reference: a[property], local: b[property] }));
}
async function pixelDiff(a, b) {
  const fixture = await context.newPage();
  try {
    return await fixture.evaluate(
      async ({ a, b }) => {
        const load = (src) =>
          new Promise((resolve, reject) => {
            const i = new Image();
            i.onload = () => resolve(i);
            i.onerror = () => reject(new Error('PNG decode failed'));
            i.src = src;
          });
        const [x, y] = await Promise.all([load(a), load(b)]);
        if (x.width !== y.width || x.height !== y.height)
          return {
            status: 'unknown',
            method: 'raw PNG dimensions; no padding, resizing or cropping',
            reason: 'Natural screenshot dimensions differ; exact pixel comparison unavailable',
            referenceDimensions: [x.width, x.height],
            localDimensions: [y.width, y.height],
            sameDimensions: false,
          };
        const w = x.width,
          h = x.height;
        const render = (i) => {
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(i, 0, 0);
          return ctx.getImageData(0, 0, w, h).data;
        };
        const p = render(x),
          q = render(y);
        let changed = 0,
          sum = 0;
        for (let i = 0; i < p.length; i += 4) {
          let different = false;
          for (let j = 0; j < 4; j++) {
            const d = Math.abs(p[i + j] - q[i + j]);
            sum += d;
            if (d) different = true;
          }
          if (different) changed++;
        }
        return {
          status: 'measured',
          method:
            'exact raw RGBA canvas pixels; equal dimensions; origin (0,0); no padding/cropping/resizing; threshold 0',
          referenceDimensions: [x.width, x.height],
          localDimensions: [y.width, y.height],
          sameDimensions: x.width === y.width && x.height === y.height,
          comparisonDimensions: [w, h],
          changedPixels: changed,
          changedPixelRatio: changed / (w * h),
          meanAbsoluteChannelDelta: sum / (w * h * 4),
        };
      },
      {
        a: `data:image/png;base64,${a.toString('base64')}`,
        b: `data:image/png;base64,${b.toString('base64')}`,
      },
    );
  } finally {
    await fixture.close();
  }
}
async function capture(item, index) {
  let saved;
  let referencePng;
  let savedReferenceError;
  if (localOnly) {
    try {
      saved = JSON.parse(await readFile(new URL(`${item.slug}.json`, output), 'utf8'));
      referencePng = await readFile(new URL(`${item.slug}-reference.png`, output));
      if (
        !saved.reference?.nodes?.length ||
        !Number.isFinite(saved.referenceBoundingWidth) ||
        saved.referenceBoundingWidth <= 0
      )
        throw new Error('Saved reference inspection or bounding width missing');
    } catch (error) {
      savedReferenceError = error.message;
    }
  }
  const ref = localOnly ? null : await context.newPage(),
    local = await context.newPage();
  for (const p of [ref, local].filter(Boolean)) {
    p.setDefaultTimeout(6000);
    p.setDefaultNavigationTimeout(23000);
  }
  const record = {
    ...(localOnly ? saved : {}),
    name: item.name,
    slug: item.slug,
    source: item.source,
    status: 'failed',
    assets: localOnly ? saved?.assets || [] : [],
    networkFailures: localOnly ? saved?.networkFailures || [] : [],
    warnings: localOnly ? saved?.warnings || [] : [],
    referenceMode: localOnly ? 'saved' : 'live',
    localCapturedAt: null,
  };
  delete record.reason;
  delete record.local;
  delete record.styleDifferences;
  delete record.pixels;
  delete record.localAlignment;
  const pending = [];
  ref?.on('response', (r) => {
    const url = r.url();
    if (/cdn\.shopify\.com|\.(woff2?|ttf)(\?|$)/i.test(url))
      pending.push(
        (async () => {
          const headers = await r.allHeaders();
          record.assets.push({
            url,
            status: r.status(),
            resourceType: r.request().resourceType(),
            headers: Object.fromEntries(
              ['content-type', 'etag', 'last-modified', 'cache-control', 'content-length']
                .filter((k) => headers[k])
                .map((k) => [k, headers[k]]),
            ),
            versionInPath: url.match(/(?:\/v[\d.]+\/|polaris-[\d.]+\.js)/g) || [],
          });
        })().catch(() => {}),
      );
  });
  ref?.on('requestfailed', (r) =>
    record.networkFailures.push({ url: r.url(), error: r.failure()?.errorText }),
  );
  let timeout;
  try {
    await Promise.race([
      (async () => {
        if (localOnly && savedReferenceError) {
          record.status = 'unknown';
          record.reason = `Saved reference unavailable; no live fetch: ${savedReferenceError}`;
          record.pixels = { status: 'unknown', reason: record.reason };
          return;
        }
        if (!localOnly) {
          const response = await ref.goto(item.source, { waitUntil: 'commit' });
          record.httpStatus = response?.status();
          record.finalUrl = ref.url();
          const frame = await firstSubject(ref);
          if (!frame) {
            record.status = 'unavailable';
            record.reason =
              item.name === 'URLField'
                ? 'URLField live source unavailable: no iframe #subject'
                : 'No live iframe #subject';
            return;
          }
          await ref.waitForTimeout(500);
          await settle(frame);
          let target = frame.locator('#preview-container');
          let box = await target.boundingBox();
          if (!box || box.width === 0 || box.height === 0) {
            target = frame.locator('#subject').first();
            box = await target.boundingBox();
          }
          if (!box || box.width === 0 || box.height === 0) {
            record.warnings.push(
              'Subject has no visible box (closed overlay or display:contents); capture preview container visible trigger/content.',
            );
            target = frame.locator('#preview-container');
            await target.evaluate((e) => {
              e.style.display = 'flow-root';
            });
            box = await target.boundingBox();
          }
          if (!box || box.width === 0 || box.height === 0)
            throw new Error('No visible reference root');
          record.referenceRoot = await target.evaluate((e) => `#${e.id}`);
          record.referenceBoundingWidth = box.width;
          await target.evaluate((e) => {
            e.style.backgroundColor = '#fff';
            e.style.padding = '0';
          });
          record.referenceAlignment = await normalizeOrigin(target);
          record.referenceCapturedAt = new Date().toISOString();
          record.reference = await target.evaluate(inspect, properties);
          referencePng = await target.screenshot({
            animations: 'disabled',
            caret: 'hide',
            timeout: 10000,
          });
          await writeFile(new URL(`${item.slug}-reference.png`, output), referencePng);
        }
        await local.goto(
          `${process.env.PLAYGROUND_BASE_URL || 'http://localhost:5173'}/#${item.slug}`,
          { waitUntil: 'domcontentloaded' },
        );
        const preview = local.locator('.playground-view .preview');
        await preview.waitFor({ timeout: 23000 });
        await preview.evaluate((e, width) => {
          e.style.setProperty('width', `${width}px`, 'important');
          e.style.setProperty('inline-size', `${width}px`, 'important');
          e.style.setProperty('max-width', 'none', 'important');
          e.style.setProperty('min-width', '0', 'important');
          e.style.setProperty('padding', '0', 'important');
          e.style.setProperty('background', '#fff', 'important');
        }, record.referenceBoundingWidth);
        await settle(local);
        await local.waitForTimeout(120);
        record.localAlignment = await normalizeOrigin(preview);
        record.referenceAlignment = referenceAlignment(record);
        record.local = await preview.evaluate(inspect, properties);
        record.localCapturedAt = new Date().toISOString();
        const localPng = await preview.screenshot({
          animations: 'disabled',
          caret: 'hide',
          timeout: 10000,
        });
        await writeFile(new URL(`${item.slug}-local.png`, output), localPng);
        record.styleDifferences = differences(record.reference, record.local);
        record.pixels = await pixelDiff(referencePng, localPng);
        record.pixels.provenance = {
          referenceMode: record.referenceMode,
          referenceCapturedAt: record.referenceCapturedAt || null,
          localCapturedAt: record.localCapturedAt,
          referenceAlignment: record.referenceAlignment.status,
          localAlignment: record.localAlignment.status,
        };
        if (
          record.referenceAlignment.status !== 'normalized' ||
          record.localAlignment.status !== 'normalized'
        ) {
          record.pixels.status = 'unknown';
          record.pixels.reason =
            record.referenceAlignment.reason || 'Capture origin alignment unverified';
        }
        const imageFailed = [...record.reference.images, ...record.local.images].some(
          (i) => !i.complete || !i.naturalWidth,
        );
        const fontFailed =
          record.networkFailures.some((r) => /fonts|woff|ttf/i.test(r.url)) ||
          record.reference.fontSetStatus !== 'loaded' ||
          record.local.fontSetStatus !== 'loaded';
        if (imageFailed || fontFailed) {
          record.pixels.status = 'unknown';
          record.pixels.reason = imageFailed
            ? 'An image failed to load'
            : 'Font loading incomplete or failed';
        }
        record.status = 'captured';
      })(),
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Component capture exceeded 52000ms')), 52000);
      }),
    ]);
  } catch (error) {
    record.reason = error.message;
  } finally {
    clearTimeout(timeout);
    await Promise.all([ref?.close(), local.close()]);
    await Promise.all(pending);
  }
  record.assets.sort((a, b) => a.url.localeCompare(b.url));
  await writeFile(new URL(`${item.slug}.json`, output), JSON.stringify(record, null, 2) + '\n');
  results[index] = {
    name: item.name,
    slug: item.slug,
    source: item.source,
    referenceMode: record.referenceMode,
    referenceCapturedAt: record.referenceCapturedAt,
    referenceAlignment: record.referenceAlignment,
    localAlignment: record.localAlignment,
    localCapturedAt: record.localCapturedAt,
    status: record.status,
    reason: record.reason,
    referenceRoot: record.referenceRoot,
    referenceBoundingWidth: record.referenceBoundingWidth,
    pixels: record.pixels,
    differingStyleProperties: record.styleDifferences?.map((d) => d.property),
    loadedReferenceFonts: record.reference?.fonts.filter((f) => f.status === 'loaded'),
    loadedLocalFonts: record.local?.fonts.filter((f) => f.status === 'loaded'),
    cdnScripts: record.reference?.scripts,
    assets: record.assets,
    networkFailures: record.networkFailures,
    warnings: record.warnings,
    artifacts: {
      json: `.playwright/polaris-audit/${item.slug}.json`,
      reference: record.reference ? `.playwright/polaris-audit/${item.slug}-reference.png` : null,
      local: record.local ? `.playwright/polaris-audit/${item.slug}-local.png` : null,
    },
  };
  console.log(
    `${index + 1}/${catalog.length} ${item.slug}: ${record.status} ${record.pixels?.changedPixelRatio ?? record.reason ?? ''}`,
  );
  await save();
}
async function save() {
  await writeFile(
    report,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        catalogCount: catalog.length,
        completed: results.filter(Boolean).length,
        concurrency,
        referenceMode: filter.size
          ? 'mixed; see per-component provenance'
          : localOnly
            ? 'saved'
            : 'live',
        auditFilter: [...filter],
        browser: 'System Google Chrome / Playwright',
        methodology: {
          reference: localOnly
            ? 'Saved per-slug reference inspection, asset evidence and unchanged reference PNG; no live reference navigation; missing saved references remain unknown'
            : 'Live source first iframe containing #subject; visible #preview-container or #subject; closed overlays use visible container trigger',
          normalization:
            '1440x1100 CSS viewport, DPR 1, light, reduced motion; natural component height; local content width set to reference bounding width; root white background and zero padding; screenshot animations disabled; new captures translated to integer page origins without replacing transforms; exact raw pixels only for equal natural dimensions, never padded/cropped/resized',
          styles:
            'All light/open-shadow DOM elements and before/after/marker/placeholder styles; distributions are inventories, not semantic node equivalence',
          limits: [
            'Baseline state only; not every variant or interaction',
            'Closed shadow roots cannot be traversed',
            'Loaded FontFace status and font resource requests are evidence, not proof every glyph used that font',
            'CDN version labels and response validators do not prove immutable response contents',
            'Exact pixel differences include antialiasing and differing content; no perceptual equivalence inferred',
            'Style distributions compare different DOM architectures; inspect per-node artifacts for anatomy',
            'No captured JavaScript is replayed; canvas metric uses trusted blank browser context',
          ],
        },
        components: results.filter(Boolean),
      },
      null,
      2,
    ) + '\n',
  );
}
let next = 0;
try {
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (next < catalog.length) {
        const index = next++;
        if ((!filter.size || filter.has(catalog[index].slug)) && !results[index])
          await capture(catalog[index], index);
      }
    }),
  );
} finally {
  await save();
  await browser.close();
  formatReport();
}
function formatReport() {
  const formatted = spawnSync(
    process.execPath,
    [
      fileURLToPath(new URL('../node_modules/oxfmt/bin/oxfmt', import.meta.url)),
      '--write',
      fileURLToPath(report),
    ],
    { stdio: 'inherit' },
  );
  if (formatted.error) throw formatted.error;
  if (formatted.status !== 0)
    throw new Error(`Audit summary formatting failed: ${formatted.status}`);
}
