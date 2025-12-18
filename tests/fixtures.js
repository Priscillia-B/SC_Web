import { test as base, expect } from '@playwright/test';

/**
 * Centralized fixtures for Playwright tests.
 * Provides robust helpers for authentication and navigation so individual
 * tests don't repeat login/navigation logic.
 *
 * Helpers exported:
 * - `login(username?, password?)` : attempts to sign in using many selector fallbacks
 * - `navigateTo(route)` : navigate to a hash route (e.g. '/projects')
 *
 * These helpers are intentionally defensive: they try several selector
 * strategies to be resilient to small UI differences. Adjust selectors if
 * your app uses specific `data-testid` attributes (recommended).
 */

export const test = base.extend({
  // Default test user (can be overridden with env vars)
  testUser: {
    username: process.env.TEST_USER_USERNAME || 'admin',
    password: process.env.TEST_USER_PASSWORD || 'adminpassword',
  },

  // login fixture yields a callable function that performs login.
  login: async ({ page, testUser }, use) => {
    const doLogin = async (username = testUser.username, password = testUser.password) => {
      // Navigate to root (uses playwright.config.js baseURL if set)
      await page.goto('/');

      // Try common username selectors in order
      const usernameSelectors = [
        'input[name="username"]',
        'input#username',
        'input[placeholder*="Nom d" i]',
        'input[placeholder*="username" i]',
        'input[aria-label*="Nom d" i]',
        'input[type="text"]',
      ];

      const passwordSelectors = [
        'input[name="password"]',
        'input#password',
        'input[placeholder*="Mot de passe" i]',
        'input[aria-label*="Mot de passe" i]',
        'input[type="password"]',
      ];

      // Fill username
      for (const sel of usernameSelectors) {
        const loc = page.locator(sel).first();
        if (await loc.count()) {
          await loc.fill(username);
          break;
        }
      }

      // Fill password
      for (const sel of passwordSelectors) {
        const loc = page.locator(sel).first();
        if (await loc.count()) {
          await loc.fill(password);
          break;
        }
      }

      // Click login button (several fallbacks)
      const loginButtons = [
        'button[type="submit"]',
        'button:has-text("Se connecter")',
        'button:has-text("Connexion")',
        'button:has-text("Login")',
        '[data-testid="login"]',
      ];

      for (const sel of loginButtons) {
        const btn = page.locator(sel).first();
        if (await btn.count()) {
          await btn.click();
          await page.waitForLoadState('networkidle').catch(() => {});
          return;
        }
      }

      // Last resort: try accessible role
      try {
        await page.getByRole('button', { name: /Se connecter|Connexion|Login/i }).click();
        await page.waitForLoadState('networkidle').catch(() => {});
      } catch (e) {
        // swallow - tests will observe missing UI if login didn't work
      }
    };

    await use(doLogin);
  },

  // navigateTo fixture yields a small helper to navigate to app routes
  navigateTo: async ({ page }, use) => {
    const nav = async (route) => {
      // Accept: '/projects', 'projets', '/#/projects'
      if (typeof route !== 'string') route = '/';
      if (route.startsWith('/#/')) {
        await page.goto(route);
      } else {
        // Ensure route begins with '/'
        if (!route.startsWith('/')) route = '/' + route;
        // Use hash-based routing convention used in the app
        await page.goto(`/#${route}`);
      }
      await page.waitForLoadState('networkidle').catch(() => {});
    };

    await use(nav);
  },

  // Helper to create an event
  createEvent: async ({ page }, use) => {
    const makeEvent = async (overrides = {}) => {
      // Generate default data (future dates to avoid validation errors)
      const timestamp = Date.now();
      const tomorrow = new Date(timestamp + 86400000).toISOString().slice(0, 16);
      const afterTomorrow = new Date(timestamp + 172800000).toISOString().slice(0, 16);

      const eventData = {
        name: overrides.name || `Event Test ${timestamp}`,
        start: overrides.start || tomorrow,
        end: overrides.end || afterTomorrow,
        description: overrides.description || 'Auto-generated test description.',
      };

      // Ensure we are on the projects page
      if (!page.url().includes('/projects')) {
        await page.goto('/#/projects');
      }

      // Open Modal and fill the form
      await page.getByRole('button', { name: 'Nouvel événement' }).click();
      await page.getByPlaceholder('Ex: Marché de Noël 2025').fill(eventData.name);
      await page.locator('input[type="datetime-local"]').first().fill(eventData.start);
      await page.locator('input[type="datetime-local"]').last().fill(eventData.end);
      await page.getByPlaceholder("Détails de l'événement (optionnel)...").fill(eventData.description);

      // Submit and wait for success confirmation
      await page.getByRole('button', { name: 'Créer' }).click();
      await expect(page.getByText(`"${eventData.name}" a été ajouté.`)).toBeVisible();

      return eventData;
    };

    await use(makeEvent);
  },
});

export { expect };
