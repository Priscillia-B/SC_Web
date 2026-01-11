import { test, expect } from './fixtures.js';

// Export project related tests
// Tests rely on the shared `login` helper to authenticate before actions.

test.beforeEach(async ({ page, login, createEvent }) => {
    await login();
    const myEvent = await createEvent();
    const eventName = myEvent.name;
    
    await page.getByTestId(`project-card-${eventName}`).click();
    await expect(page).toHaveURL(/\/projects\/[\w-]+/);
    // Clique sur l'onglet paramètres (settings) au lieu de l'onglet export
    await page.locator('a[href*="/settings"]').click();
});

// Check the export page UI elements are present
test('export page display', async ({ page }) => {
    const mainContent = page.getByRole('main').first();
    
    // Attendre que le titre de la section soit visible (évite le message "Chargement...")
    await expect(page.getByRole('heading', { name: 'Exporter les données' })).toBeVisible();
    
    // Vérification des éléments
    await expect(mainContent).toContainText('Exporter les données');
    await expect(page.getByRole('button', { name: 'Exporter les données' })).toBeVisible();
    
    await expect(page.getByRole('button', { name: /Envoyer vers mobile/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Récupérer depuis mobile/i })).toBeVisible();
    
    await expect(mainContent).toContainText('Importer les données');
    
    // Suite du test
    await page.getByRole('button', { name: 'Exporter les données' }).click();
    await expect(page.getByRole('button', { name: 'PDF export' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Excel export' })).toBeVisible();
});

// Trigger PDF export flow and wait for download button to appear
test('pdf export', async ({ page }) => {
    await page.getByRole('button', { name: 'Exporter les données' }).click();
    await page.getByRole('button', { name: 'PDF export' }).click();

    const dialog = page.getByRole('dialog', { name: "Options d'export PDF" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Exporter' }).click();

    await expect(page.getByRole('heading', { name: 'Génération du PDF...' })).toBeVisible();
    await expect(page.locator('.swal2-loader')).toBeVisible();

    await page.getByRole('button', { name: 'Télécharger' }).waitFor({
        state: 'visible',
        timeout: 60000,
    });

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Télécharger' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('export.pdf');
});

// Trigger Excel export and validate
test('excel export', async ({ page }) => {
    await page.getByRole('button', { name: 'Exporter les données' }).click();
    await page.getByRole('button', { name: 'Excel export' }).click();

    const downloadButton = page.getByRole('button', { name: 'Télécharger' });
    await downloadButton.waitFor({ state: 'visible', timeout: 30000 });
    
    const download1Promise = page.waitForEvent('download');
    await downloadButton.click();
    const download1 = await download1Promise;
    expect(download1.suggestedFilename()).toBe('export.xlsx');
});

