import { test, expect } from './fixtures.js';

// Authentication tests: verify login form, validation and login/logout flows.
// Use shared `login` and `logout` fixtures to avoid repeating credentials.

// Ensure the login page shows inputs and the login button
test('loads auth page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Nom d\'utilisateur')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Nom d\'utilisateur' })).toBeVisible();
  await expect(page.getByText('Mot de passe')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Mot de passe' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
});

// Submitting empty credentials shows a validation message
test('empty fields fails', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('paragraph')).toContainText('Username and password are required');
});

// Invalid credentials should produce an authentication error
test('invalid username/password fails', async ({ page, login }) => {
  await login('ndialdza', 'd,zkaldza');
  await expect(page.getByRole('paragraph')).toContainText('Invalid username or password');
});

// Successful login should show the app header and nav links
test('admin logs in', async ({ page, login }) => {
  await login(); // default admin/adminpassword from fixtures
  await expect(page.getByRole('heading', { name: 'Bienvenue sur StrasEvent' })).toBeVisible();
  // Target the logout button with visible text to avoid ambiguity with title-only buttons
  await expect(page.getByRole('button', { name: 'Se déconnecter' }).filter({ hasText: 'Se déconnecter' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Événements' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Équipements' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Employés' })).toBeVisible();
});

// After logout the login form should be visible again
test('logging off', async ({ page, login, logout }) => {
  await login();
  await logout();
  await expect(page.getByText('Nom d\'utilisateur')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Nom d\'utilisateur' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Mot de passe' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
});
