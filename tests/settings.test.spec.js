import { test, expect } from "./fixtures.js";

// Setup: Login, create a fresh event, and navigate to the Settings tab
test.beforeEach(async ({ page, login, createEvent }) => {
  await login();
  await expect(page.getByText('Connecté', { exact: true })).toBeVisible();
  const myEvent = await createEvent();
  const eventName = myEvent.name;

  const projectCard = page
    .locator("div.group")
    .filter({ hasText: eventName })
    .first();
  await projectCard.click();

  await expect(page).toHaveURL(/\/projects\/[\w-]+/);
  await page.locator('a[href*="/settings"]').first().click();
});

// Update form fields
test("should update project details successfully", async ({ page }) => {
  const newName = "Updated Project Name";
  const newDescription = "This description was updated by Playwright.";

  await page.getByLabel("Nom de l'événement").fill(newName);
  await page.getByLabel("Description").fill(newDescription);

  await page.getByLabel("Date de début").fill("2026-01-01T09:00");
  await page.getByLabel("Date de fin").fill("2026-01-05T18:00");

  await page
    .getByRole("button", { name: "Sauvegarder les modifications" })
    .click();

  await expect(page.getByText("Événement mis à jour !")).toBeVisible();

  // Verify values persist (optional: reload page to be sure)
  await expect(page.getByLabel("Nom de l'événement")).toHaveValue(newName);
  await expect(page.getByLabel("Description")).toHaveValue(newDescription);
});

// Danger Zone - Delete Teams
test("should delete all teams", async ({ page }) => {
  await page.getByRole("button", { name: "Supprimer les équipes" }).click();

  const confirmButton = page.getByRole("button", {
    name: "Supprimer toutes les équipes",
  });
  await expect(confirmButton).toBeVisible();
  await confirmButton.click();

  await expect(
    page.getByText("Toutes les équipes ont été supprimées !")
  ).toBeVisible();
});

// Danger Zone - Delete Project
test("should delete the project and redirect", async ({ page }) => {
  await page.getByRole("button", { name: "Supprimer l'événement" }).click();

  const confirmButton = page.locator(".swal2-confirm");
  await expect(confirmButton).toBeVisible();
  await confirmButton.click();

  await expect(page.getByText("Événement supprimé !")).toBeVisible();
  await expect(page).toHaveURL(/.*\/projects$/);
});
