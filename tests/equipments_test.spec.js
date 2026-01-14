import { test, expect } from './fixtures.js';

test.beforeEach(async ({ login, page }) => {
  await login();
  await expect(page.getByText('Connecté', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Équipements' }).click();
});

// Equipment page tests: check that the equipment list renders correctly.
test('equipment page display', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Catalogue équipements' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Rechercher...' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nouvel équipement' })).toBeVisible();
});

// Create a new equipment via the modal and verify it appears in the list
test('create equipment flow', async ({ page }) => {
  await page.getByRole('button', { name: 'Nouvel équipement' }).click();

  // Target SweetAlert inputs by the IDs defined in the HTML string of EquipmentForm
  await page.locator('#name').fill('Barrière Automatique');
  await page.locator('#description').fill('Test de création via Playwright');
  await page.getByRole('button', { name: 'Sauvegarder' }).click();
  
  await expect(page.getByText('Equipement créé !')).toBeVisible();
  await expect(page.getByText('Barrière Automatique').first()).toBeVisible();
});

test('delete equipment flow', async ({ page }) => {
  const nameToDelete = 'Barrières Héras';

  const card = page.locator('.group', { hasText: nameToDelete }).first();
  await card.getByTitle('Supprimer').click();

  await expect(page.getByText('Êtes-vous sûr ?')).toBeVisible();
  await page.getByRole('button', { name: 'Oui, supprimer !' }).click();

  await expect(page.getByText('Equipement supprimé !')).toBeVisible();
  await expect(page.getByText(nameToDelete)).not.toBeVisible();
});