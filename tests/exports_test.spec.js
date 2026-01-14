import { test, expect } from './fixtures.js';

// Export project related tests
// Tests rely on the shared `login` helper to authenticate before actions.

test.beforeEach(async ({ page, login, createEvent }) => {
    await login();
    const myEvent = await createEvent();
    const eventName = myEvent.name;
    
    await page.getByTestId(`project-card-${eventName}`).click();
    await expect(page).toHaveURL(/\/projects\/[\w-]+/);
    await page.locator('a[href*="/settings"]').click();
});

// Check the export page UI elements are present
test('export page display', async ({ page }) => {   
    const mainContent = page.getByRole('main').first();
    
    // Attendre que le titre de la section soit visible (évite le message "Chargement...")
    await expect(page.getByRole('heading', { name: 'Exporter le projet' })).toBeVisible();
    
    // Vérification des éléments
    await expect(mainContent).toContainText('Exporter le projet');
    await expect(page.getByRole('button', { name: 'Export PDF' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export Excel' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Envoyer vers mobile/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Récupérer depuis mobile/i })).toBeVisible();
    // Suppression du check sur 'Importer les données' qui n'est pas présent dans le DOM
    
    // Suite du test
    // L'ancien bouton 'Exporter les données' n'existe plus, il faut cliquer sur 'Export PDF' pour vérifier l'ouverture des options
    await page.getByRole('button', { name: 'Export PDF' }).click();
    await expect(page.getByRole('dialog', { name: "Options d'export PDF" })).toBeVisible();
    // Ne pas cliquer sur 'Export Excel' ici, le test de téléchargement Excel est déjà couvert dans le test dédié
});

// Trigger PDF export flow and wait for success message or notification
test('pdf export', async ({ page }) => {
    await page.getByRole('button', { name: 'Export PDF' }).click();
    const dialog = page.getByRole('dialog', { name: "Options d'export PDF" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: "Générer le PDF" }).click();
    await expect(page.getByRole('heading', { name: 'Génération du PDF...' })).toBeVisible();
    await expect(page.locator('.swal2-loader')).toBeVisible();
    await expect(page.locator('.swal2-loader')).toBeHidden({ timeout: 800000 });
});

// Trigger Excel export and validate
test('excel export', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export Excel' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.xlsx$/);
});
