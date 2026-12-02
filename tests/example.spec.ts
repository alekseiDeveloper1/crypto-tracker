import { test, expect } from '@playwright/test';

test('главная страница открывается и имеет заголовок', async ({ page }) => {
  await page.goto('/');

  // Проверяем, что тег <title> не пустой
  await expect(page).toHaveTitle(/Create Next App/i);

  // Проверяем, что страница отрендерила основной контент
  await expect(page.locator('main')).toBeVisible();
});
