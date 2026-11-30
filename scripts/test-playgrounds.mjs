import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';

const catalog = JSON.parse(await fs.readFile('src/docs/catalog.json', 'utf8'));
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {}),
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const component of catalog) {
    await page.goto(
      `${process.env.PLAYGROUND_BASE_URL ?? 'http://localhost:5173'}/#${component.slug}`,
    );
    await page.locator('.playground-view aside').waitFor();
    await page.waitForTimeout(100);
    assert.equal(await page.locator('.playground-view [role="alert"]').count(), 0, component.name);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
      component.name,
    );
    assert.equal(errors.length, 0, errors.join('\n'));
  }
  console.log(
    `Passed: ${catalog.length} playground routes render without errors or page overflow.`,
  );
} finally {
  await browser.close();
}
