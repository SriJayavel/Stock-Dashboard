import { test, expect } from '@playwright/test';
import { setupTestAuth, setupMockApi, DEFAULT_BENCHMARKS } from './helpers/mockApi.js';

const marketsRoute = '/#/markets';
const tableSelector = '#markets-indices-table';
const niftySelector = `${tableSelector} tr[data-sym="^NSEI"]`;

test.beforeEach(async ({ page }) => {
  await setupTestAuth(page);
});

test('aligns benchmark loading and populated rows with the table columns', async ({ page }) => {
  await setupMockApi(page);
  let releaseRequest;
  const pending = new Promise(resolve => { releaseRequest = resolve; });
  await page.route('**/api/markets/overview', async route => {
    await pending;
    await route.fallback();
  });

  const nifty = page.locator(niftySelector);
  const table = page.locator(tableSelector);
  try {
    await page.goto(marketsRoute);
    await expect(nifty).toHaveClass(/skeleton-row/);
    const columns = await table.locator('thead th').count();
    await expect(nifty.locator('td')).toHaveCount(columns);
  } finally {
    releaseRequest();
  }

  await expect(nifty.locator('.col-price')).toContainText('24,850.25');
  await expect(nifty).not.toHaveClass(/skeleton-row/);
  const columns = await table.locator('thead th').count();
  await expect(nifty.locator('td')).toHaveCount(columns);
  await expect(nifty).toHaveAttribute('tabindex', '0');
  await expect(nifty.locator('.col-range')).toBeVisible();
  await expect(table.locator('.markets-table-action-btn')).toHaveCount(0);
  await nifty.press('Enter');
  await expect(page).toHaveURL(/#\/symbol\/%5ENSEI\/chart$/i);
});

for (const { report, label, tone, stale = false, offline = false } of [
  { report: 'DELAYED', label: 'delayed', tone: 'stale' },
  { report: undefined, label: 'delayed', tone: 'stale' },
  { report: 'LIVE', label: 'cached', tone: 'stale', stale: true },
  { report: 'OFFLINE', label: 'offline', tone: 'offline', offline: true },
  { report: 'LIVE', label: 'live', tone: 'live' },
]) {
  test(`shows ${label} market data for ${report ?? 'an unconfirmed provider status'}${stale ? ' marked stale' : ''}`, async ({ page }) => {
    const timestamp = new Date().toISOString();
    await setupMockApi(page, {
      marketsOverview: {
        hero: { ...DEFAULT_BENCHMARKS[0], price: offline ? null : DEFAULT_BENCHMARKS[0].price, retrieved_at: timestamp },
        macro: { Indices: offline ? [] : DEFAULT_BENCHMARKS, Forex: [], Commodities: [], Crypto: [] },
        feed_health: report ? { Indices: report } : {},
        market_status: 'open',
        last_successful_update: offline ? null : timestamp,
        is_stale: stale,
      },
    });
    await page.goto(marketsRoute);
    await expect(page.locator('#mkt-feed-source')).toHaveText(new RegExp(`\\b${label}$`, 'i'));
    await expect(page.locator('#mkt-feed-dot')).toHaveClass(new RegExp(`\\b${tone}\\b`));
    if (offline) {
      await expect(page.locator('#mkt-breadth-val')).toHaveText('Feed offline');
      await expect(page.locator(`${niftySelector} .col-price`)).toHaveText('Unavailable');
    }
  });
}
