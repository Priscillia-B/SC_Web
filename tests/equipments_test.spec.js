import { test, expect } from './fixtures.js';

// Equipment page tests: check that the equipment list renders correctly.
// Uses shared `login` helper for authentication.
test('equipment page display', async ({ page, login }) => {
  await login();
  await expect(page.getByRole('button', { name: 'Se déconnecter' }).filter({ hasText: 'Se déconnecter' })).toBeVisible();

  await page.getByRole('link', { name: 'Équipements' }).click();
  
  await expect(page.getByRole('heading', { name: 'Catalogue équipements' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Rechercher...' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nouvel équipement' })).toBeVisible();
});
