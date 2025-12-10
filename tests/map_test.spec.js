import { test, expect } from './fixtures.js';

// Map tests: verify map UI and drawing mode controls are available.
// Tests use the shared `login` helper and navigate to project map view.
test('map display', async ({ page, login }) => {
    await login();
    await expect(page.getByRole('button', { name: 'Se déconnecter' }).filter({ hasText: 'Se déconnecter' })).toBeVisible();

    await page.getByRole('link', { name: 'Événements' }).click();
    await page.getByRole('heading', { name: 'Course contre la faim' }).click();
    await page.getByRole('link').nth(4).click();

    await expect(page.getByRole('button').nth(1)).toBeVisible();
    await expect(page.locator('button:nth-child(7)')).toBeVisible();
    await expect(page.locator('canvas')).toBeVisible();
});
