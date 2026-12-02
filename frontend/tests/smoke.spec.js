import { test, expect } from '@playwright/test';
import { setupTestAuth, setupMockApi } from './helpers/mockApi.js';

const chartRoute = '/#/symbol/TCS.NS/chart';

test.beforeEach(async ({ page }) => {
  await setupTestAuth(page);
  await setupMockApi(page);
});

test('loads a provider-backed chart with attributed status', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(chartRoute);
  await expect(page.locator('#tv-chart-container')).toHaveAccessibleName(/TCS\.NS.*Last close/);
  await expect(page.locator('#tv-bb-status')).toContainText(/Direct|Yahoo|Cached/i);
  await expect(page.locator('#tv-bb-tz')).toContainText(/IST|UTC|EDT/);
  await expect(page.locator('#tv-bb-age')).toContainText('Updated');
  expect(errors).toEqual([]);
});

test('opens an equity deep link and its requested panel', async ({ page }) => {
  await page.goto('/#/symbol/INFY.NS/fundamentals');
  await expect(page.locator('#panel-fundamentals')).toHaveClass(/active/);
  await expect(page.locator('#stock-symbol')).toHaveText('INFY.NS');
  await expect(page).toHaveURL(/#\/symbol\/INFY\.NS\/fundamentals$/);
});

test('routes keyboard shortcuts through search, drawer, and Analyze tabs', async ({ page }) => {
  await page.goto(chartRoute);
  await expect(page.locator('#tv-chart-container')).toHaveAccessibleName(/Last close/);
  const search = page.locator('#global-search-input');
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).not.toBeFocused();

  const drawer = page.locator('#watchlist-drawer');
  await page.locator('#watchlist-drawer-toggle').click();
  await expect(drawer).toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(drawer).not.toHaveClass(/open/);

  await page.keyboard.press('3');
  await expect(page).toHaveURL(/\/fundamentals$/);
  await page.keyboard.press('1');
  await expect(page).toHaveURL(/\/chart$/);
});

test('restores the selected chart interval and range after reload', async ({ page }) => {
  await page.goto(chartRoute);
  await expect(page.locator('#tv-chart-container')).toHaveAccessibleName(/Last close/);
  const weekly = page.locator('.interval-btn[data-interval="1wk"]');
  const fiveYears = page.locator('.range-btn[data-range="5y"]');
  await weekly.click();
  await expect(weekly).toHaveClass(/active/);
  await fiveYears.click();
  await expect(fiveYears).toHaveClass(/active/);
  await page.reload();
  await expect(page.locator('#tv-chart-container')).toHaveAccessibleName(/Last close/);
  await expect(weekly).toHaveClass(/active/);
  await expect(fiveYears).toHaveClass(/active/);
});
