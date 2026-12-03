import { test, expect } from '@playwright/test';

const mockTickerData = [
  {
    symbol: 'BTCUSDT',
    lastPrice: '65000.00',
    priceChangePercent: '2.50',
    highPrice: '66000.00',
    lowPrice: '64000.00',
    volume: '1500000',
  },
  {
    symbol: 'ETHUSDT',
    lastPrice: '3500.00',
    priceChangePercent: '-1.20',
    highPrice: '3600.00',
    lowPrice: '3400.00',
    volume: '800000',
  },
  {
    symbol: 'SOLUSDT',
    lastPrice: '150.00',
    priceChangePercent: '5.40',
    highPrice: '155.00',
    lowPrice: '142.00',
    volume: '400000',
  },
];

test.describe('Crypto Tracker Watchlist & Navigation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Mock REST API for top coins using wildcard pattern for robust matching
    await page.route('**/api/v3/ticker/24hr', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockTickerData),
      });
    });
  });

  test('should complete full watchlist and navigation user flow', async ({ page }) => {
    // 1. Open home page
    await page.goto('/');

    // Verify table renders BTC and ETH
    await expect(page.locator('text=BTC')).toBeVisible();
    await expect(page.locator('text=ETH')).toBeVisible();

    // 2. Search for ETH
    const searchInput = page.locator('input[placeholder*="Поиск"]');
    await searchInput.fill('ETH');

    // Verify filtered list contains ETH and not BTC
    await expect(page.locator('text=ETH')).toBeVisible();
    await expect(page.locator('text=BTC')).not.toBeVisible();

    // 3. Click add to favorites for ETH (the star button in the ETH row)
    const ethRow = page.locator('tr').filter({ hasText: 'ETH' });
    const starButton = ethRow.locator('button[aria-label="Toggle watchlist"]');
    await starButton.click();

    // 4. Clear search
    await searchInput.clear();

    // 5. Switch to Favorites tab
    const favoritesTab = page.locator('button', { hasText: 'Избранное ⭐' });
    await favoritesTab.click();

    // Verify ETH is in favorites list
    await expect(page.locator('tr').filter({ hasText: 'ETH' })).toBeVisible();
    await expect(page.locator('text=BTC')).not.toBeVisible();

    // 6. Reload page and verify localStorage persistence
    await page.reload();

    await page.goto('/');
    await favoritesTab.click();
    await expect(page.locator('tr').filter({ hasText: 'ETH' })).toBeVisible();

    // 7. Click on ETH row/link and verify navigation to /coin/ETHUSDT
    const ethLink = page.locator('a[href="/coin/ETHUSDT"]');
    await ethLink.click();

    await expect(page).toHaveURL(/\/coin\/ETHUSDT/);
    await expect(page.locator('h1', { hasText: 'ETH' })).toBeVisible();
    await expect(page.locator('text=Максимум (24ч)')).toBeVisible();
    await expect(page.locator('text=Минимум (24ч)')).toBeVisible();
  });
});
