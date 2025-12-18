import { test, expect } from './fixtures.js';

// Export project related tests
// Tests rely on the shared `login` helper to authenticate before actions.

test.beforeEach(async ({ page, login, createEvent }) => {
    await login();
    const myEvent = await createEvent();
    const eventName = myEvent.name;
    
    await page.getByTestId(`project-card-${eventName}`).click();
    await expect(page).toHaveURL(/\/projects\/[\w-]+/);
    await page.locator('a[href*="/export"]').click();
});

// Check the export page UI elements are present
test('export page display', async ({ page }) => {
    await expect(page.getByRole('main')).toContainText('Exporter les données');
    await expect(page.getByRole('button', { name: 'Exporter les données' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Envoyer vers mobile' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Récupérer depuis mobile' })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('Importer les données');
    await page.getByRole('button', { name: 'Exporter les données' }).click();
    await expect(page.getByRole('button', { name: 'PDF export' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Excel export' })).toBeVisible();
});

// Trigger PDF export flow and wait for download button to appear
test('pdf export', async ({ page }) => {
    await page.getByRole('button', { name: 'Exporter les données' }).click();
    await page.getByRole('button', { name: 'PDF export' }).click();

    await expect(page.getByRole('heading', { name: 'Génération du PDF...' })).toBeVisible();
    await expect(page.locator('.swal2-loader')).toBeVisible();
    await page.getByRole('button', { name: 'Télécharger' }).waitFor({
        state: 'visible',
        timeout: 30_000,
    });
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Télécharger' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('export.pdf');

});

// Trigger Excel export and validate that a download is started
test('excel export', async ({ page }) => {
    await page.getByRole('button', { name: 'Exporter les données' }).click();
    await page.getByRole('button', { name: 'Excel export' }).click();
    await expect(page.getByRole('button', { name: 'Télécharger' })).toBeVisible();
    const download1Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Télécharger' }).click();
    const download1 = await download1Promise;
    expect(download1.suggestedFilename()).toBe('export.xlsx');
});

