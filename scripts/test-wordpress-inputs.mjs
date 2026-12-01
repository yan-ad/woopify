import { chromium } from '@playwright/test';
const b = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
try {
  const p = await b.newPage();
  const diffs = [];
  for (const route of [
    'text-field',
    'email-field',
    'urlfield',
    'password-field',
    'search-field',
    'number-field',
    'money-field',
    'text-area',
    'date-field',
    'select',
  ]) {
    await p.goto('http://localhost:5173/#' + route);
    const panel = p.getByRole('complementary', { name: 'Properties' });
    await panel.waitFor();
    const read = () =>
      p
        .locator(
          '.playground .preview input:not([type=hidden]),.playground .preview textarea,.playground .preview select',
        )
        .first()
        .evaluate((e) => {
          const keys = [
            'border',
            'boxShadow',
            'backgroundColor',
            'color',
            'padding',
            'margin',
            'fontSize',
            'lineHeight',
            'minHeight',
            'height',
            'borderRadius',
            'outline',
            'opacity',
            'backgroundImage',
          ];
          const style = (n) => Object.fromEntries(keys.map((k) => [k, getComputedStyle(n)[k]]));
          return { input: style(e), wrapper: style(e.parentElement) };
        });
    const input = p
      .locator(
        '.playground .preview input:not([type=hidden]),.playground .preview textarea,.playground .preview select',
      )
      .first();
    if (!(await input.count())) {
      console.log('SKIP', route);
      continue;
    }
    for (const state of ['default', 'focus', 'error', 'error-focus', 'readonly', 'disabled']) {
      for (const key of ['disabled', 'readOnly']) {
        const c = panel.getByRole('checkbox', { name: key, exact: true });
        if (await c.count()) await c.uncheck();
      }
      const error = panel.getByRole('textbox', { name: 'error', exact: true });
      if (await error.count()) await error.fill(state.startsWith('error') ? 'Example error' : '');
      if (state === 'readonly' || state === 'disabled') {
        const c = panel.getByRole('checkbox', {
          name: state === 'readonly' ? 'readOnly' : 'disabled',
          exact: true,
        });
        if (!(await c.count())) continue;
        await c.check();
      }
      const readings = [];
      for (const wp of [false, true]) {
        await p.evaluate((enabled) => {
          document.querySelector('link[data-wordpress-admin-styles]').disabled = !enabled;
        }, wp);
        if (wp)
          await p.waitForFunction(
            () => document.querySelector('link[data-wordpress-admin-styles]')?.sheet,
          );
        if (state.includes('focus')) await input.focus();
        else await p.locator('.app-header').click();
        readings.push(await read());
      }
      if (JSON.stringify(readings[0]) !== JSON.stringify(readings[1])) {
        const changes = {};
        for (const part of ['input', 'wrapper'])
          for (const k in readings[0][part])
            if (readings[0][part][k] !== readings[1][part][k])
              changes[part + '.' + k] = [readings[0][part][k], readings[1][part][k]];
        diffs.push({ route, state, changes });
      }
    }
  }
  console.log(JSON.stringify(diffs, null, 2));
  if (diffs.length) throw new Error('WordPress input style differences detected');
} finally {
  await b.close();
}
