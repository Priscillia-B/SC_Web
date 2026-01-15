/* eslint-disable */
import { test as base, expect } from "@playwright/test";

/**
 * Centralized fixtures for Playwright tests.
 * Provides robust helpers for authentication and navigation so individual
 * tests don't repeat logic.
 *
 * These helpers are intentionally defensive: they try several selector
 * strategies to be resilient to small UI differences. Adjust selectors if
 * your app uses specific `data-testid` attributes (recommended).
 */

export const test = base.extend({
  // Default test user (can be overridden with env vars)
  testUser: {
    username: process.env.TEST_USER_USERNAME || "admin",
    password: process.env.TEST_USER_PASSWORD || "adminpassword",
  },

  // login fixture yields a callable function that performs login.
  login: async ({ page, testUser }, use) => {
    const doLogin = async (
      username = testUser.username,
      password = testUser.password
    ) => {
      // Navigate to root (uses playwright.config.js baseURL if set)
      await page.goto("/");

      // Try common username selectors in order
      const usernameSelectors = [
        'input[name="username"]',
        "input#username",
        'input[placeholder*="Nom d" i]',
        'input[placeholder*="username" i]',
        'input[aria-label*="Nom d" i]',
        'input[type="text"]',
      ];

      const passwordSelectors = [
        'input[name="password"]',
        "input#password",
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
          await page.waitForLoadState("networkidle").catch(() => {});
          return;
        }
      }

      // Last resort: try accessible role
      try {
        await page
          .getByRole("button", { name: /Se connecter|Connexion|Login/i })
          .click();
        await page.waitForLoadState("networkidle").catch(() => {});
      } catch {
        // swallow - tests will observe missing UI if login didn't work
      }
    };

    await use(doLogin);
  },

  // navigateTo fixture yields a small helper to navigate to app routes
  navigateTo: async ({ page }, use) => {
    const nav = async (route) => {
      // Accept: '/projects', 'projets', '/#/projects'
      if (typeof route !== "string") route = "/";
      if (route.startsWith("/#/")) {
        await page.goto(route);
      } else {
        // Ensure route begins with '/'
        if (!route.startsWith("/")) route = "/" + route;
        // Use hash-based routing convention used in the app
        await page.goto(`/#${route}`);
      }
      await page.waitForLoadState("networkidle").catch(() => {});
    };

    await use(nav);
  },

  // Helper to create an event
  createEvent: async ({ page }, use) => {
    const makeEvent = async (overrides = {}) => {
      const timestamp = Date.now();
      const eventData = {
        name: overrides.name || `Event Test ${timestamp}`,
        start: overrides.start || "2026-05-10T08:00",
        end: overrides.end || "2026-05-20T18:00",
        description:
          overrides.description || "Auto-generated test description.",
      };

      await page.goto("/#/projects");

      await page.waitForURL(/.*\/projects/);

      const newEventBtn = page.getByRole("button", {
        name: "Nouvel événement",
      });
      await expect(newEventBtn).toBeVisible({ timeout: 10000 });

      await newEventBtn.click();

      await page
        .getByPlaceholder("Ex: Marché de Noël 2025")
        .fill(eventData.name);
      await page
        .locator('input[type="datetime-local"]')
        .first()
        .fill(eventData.start);
      await page
        .locator('input[type="datetime-local"]')
        .last()
        .fill(eventData.end);
      await page
        .getByPlaceholder("Détails de l'événement (optionnel)...")
        .fill(eventData.description);

      await page.getByRole("button", { name: "Créer" }).click();

      await expect(
        page.getByText(`"${eventData.name}" a été ajouté.`)
      ).toBeVisible();

      return eventData;
    };

    await use(makeEvent);
  },

  // Connect user, create an event and navigate to map.
  mapContext: async ({ page, login, createEvent }, use) => {
    await login();
    await expect(page.getByText("Connecté", { exact: true })).toBeVisible();

    const eventData = await createEvent();

    await page.waitForTimeout(1000);

    await page
      .locator(`h2:has-text("${eventData.name}")`)
      .filter({ hasNot: page.locator(".swal2-container") })
      .first()
      .click();

    await expect(page.locator(".leaflet-container")).toBeVisible({
      timeout: 10000,
    });

    await use({ eventData });
  },
});

export { expect };
