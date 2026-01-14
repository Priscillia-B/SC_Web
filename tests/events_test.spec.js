import { test, expect } from './fixtures.js';

// Events page tests: List display, creation flow, and navigation.

test.beforeEach(async ({ login, page }) => {
    await login();
    await expect(page.getByText('Connecté', { exact: true })).toBeVisible();
});

// Verify the page loads and displays key elements
test('loads events list', async ({ page }) => {
    await page.getByRole('link', { name: 'Événements' }).click();
    await expect(page.getByRole('heading', { name: 'Mes Événements' })).toBeVisible();
    await expect(page.getByPlaceholder('Rechercher...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nouvel événement' })).toBeVisible();
});

// Create a new project successfully
test('create new event success', async ({ page }) => {
    await page.getByRole('link', { name: 'Événements' }).click();
    await page.getByRole('button', { name: 'Nouvel événement' }).click();

    await page.getByPlaceholder('Ex: Marché de Noël 2025').fill('Festival Test Playwright');
    await page.locator('input[type="datetime-local"]').first().fill('2025-12-01T09:00');
    await page.locator('input[type="datetime-local"]').last().fill('2025-12-02T18:00');
    await page.getByPlaceholder('Détails de l\'événement (optionnel)...').fill('Description créée automatiquement par le test');
    await page.getByRole('button', { name: 'Créer' }).click();

    await expect(page.getByText('"Festival Test Playwright" a été ajouté.')).toBeVisible();
    await expect(page.getByText('Festival Test Playwright').first()).toBeVisible();
});

// Validation error when End Date is before Start Date
test('create event date validation fails', async ({ page }) => {
    await expect(page.getByText('Admin User')).toBeVisible(); 

    await page.getByRole('link', { name: 'Événements' }).click();

    await expect(page.getByRole('heading', { name: 'Mes Événements' })).toBeVisible();

    await page.getByRole('button', { name: 'Nouvel événement' }).click();
    await page.getByPlaceholder('Ex: Marché de Noël 2025').fill('Event Invalide');
    await page.locator('input[type="datetime-local"]').first().fill('2025-12-25T12:00');
    await page.locator('input[type="datetime-local"]').last().fill('2025-12-20T12:00');
    await page.getByRole('button', { name: 'Créer' }).click();

    await expect(page.getByText('La date de début doit être antérieure à la date de fin.')).toBeVisible();
});

// Search filter works
test('filter events by name', async ({ page }) => {
    await page.getByRole('link', { name: 'Événements' }).click();

    const searchInput = page.getByPlaceholder('Rechercher...');
    await searchInput.fill('NonExistentEventXYZ');

    // Should show empty state
    await expect(page.getByText('Aucun résultat trouvé')).toBeVisible();

    // Clear and search for something likely to exist (created in previous test)
    await searchInput.fill('Festival');
    // Wait for list to update (verify "Aucun résultat" is gone)
    await expect(page.getByText('Aucun résultat trouvé')).toBeHidden();
});

// Navigation to event details
test('navigate to event details', async ({ page, createEvent }) => {
    const myEvent = await createEvent(); 
    const projectCard = page.getByTestId(`project-card-${myEvent.name}`);

    await expect(projectCard).toBeVisible();
    await projectCard.click();

    await expect(page).toHaveURL(/\/projects\/[\w-]+/);
    await expect(page.getByText(myEvent.name).first()).toBeVisible();
});
