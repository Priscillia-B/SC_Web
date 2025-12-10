import { test, expect } from './fixtures.js';

// Test to display and verify the project teams page
// Uses the `login` fixture to avoid repeating the authentication procedure

// Check the display and elements of the project teams page
test('display project teams', async ({ page, login }) => {
    await login();
    await expect(page.getByRole('button', { name: 'Se déconnecter' }).filter({ hasText: 'Se déconnecter' })).toBeVisible();

    await page.getByRole('link', { name: 'Événements' }).click();
    await page.getByRole('heading', { name: 'Course contre la faim' }).click();
    await page.getByRole('link').filter({ hasText: /^$/ }).nth(2).click();

    await expect(page.getByRole('heading', { name: 'Gestion des Équipes' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer une Équipe' })).toBeVisible();
    await expect(page.getByText('#1|Cellule Sécurité Place KleberAjouter un membreBob Brown (bobb@jaimail.de)')).toBeVisible();
    await expect(page.getByRole('combobox').first()).toBeVisible();
    await expect(page.getByRole('img', { name: 'Modifier' }).first()).toBeVisible();
    await expect(page.getByRole('button').nth(1)).toBeVisible();
    await expect(page.locator('.lucide.lucide-user-plus').first()).toBeVisible();
});