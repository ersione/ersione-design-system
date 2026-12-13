import { expect, test } from '@playwright/test';
import { buildSync } from 'esbuild';

for (const mode of ['development', 'production']) {
  const scenario = mode === 'development' ? 'StrictMode initial mount' : 'immediate reopen';
  test(`dialog ignores stale close after ${scenario} and still handles native close`, async ({ page }) => {
    const bundle = buildSync({
      entryPoints: ['tests/browser/fixtures/dialog.tsx'],
      bundle: true, write: false, jsx: 'automatic',
      define: { 'process.env.NODE_ENV': JSON.stringify(mode) },
    });
    await page.setContent('<div id="root"></div>');
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const dialog = page.locator('dialog');
    await expect(dialog).toBeAttached();
    if (mode === 'production') await page.getByRole('button', { name: '즉시 다시 열기' }).click();

    // Native dialog close events are queued for the next rendering opportunity.
    await page.evaluate(() => new Promise<void>(done =>
      requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('data-changes', '0');
    await expect(dialog).toHaveAttribute('data-closes', '0');

    await page.getByRole('button', { name: '완료' }).click();
    await expect(dialog).toBeHidden();
    await expect(dialog).toHaveAttribute('data-changes', '1');
    await expect(dialog).toHaveAttribute('data-closes', '1');
  });
}
