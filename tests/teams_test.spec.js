import { test, expect } from "./fixtures.js";

test.beforeEach(async ({ page, login, createEvent }) => {
  await login();
  await expect(page.getByText('Connecté', { exact: true })).toBeVisible();
  const myEvent = await createEvent();
  const eventName = myEvent.name;

  await page.getByTestId(`project-card-${eventName}`).click();
  await expect(page).toHaveURL(/\/projects\//);
  await page.locator('a[href*="/teams"]').first().click();
});

// Create a new team and verify it appears in the list
test("should create a new team successfully", async ({ page }) => {
  await page.getByRole("button", { name: "Créer une Équipe" }).click();
  await page.getByLabel("Numéro d'équipe").fill("10");
  await page.getByLabel("Nom de l'équipe").fill("Security Alpha");

  await page.getByLabel("Nom de l'équipe").blur(); 
  await expect(page.getByRole("button", { name: "Créer" })).toBeEnabled(); 
  await page.getByRole("button", { name: "Créer" }).click();

  await expect(page.getByTestId("team-card-Security Alpha")).toBeVisible();
  await expect(page.getByText("#10", { exact: true })).toBeVisible();
});

// Validation: Ensure unique team numbers are enforced
test("should prevent duplicate team numbers", async ({ page }) => {
  // Team 1
  await page.getByRole("button", { name: "Créer une Équipe" }).click();
  await page.getByLabel("Numéro d'équipe").fill("1");
  await page.getByLabel("Nom de l'équipe").fill("Team A");

  await page.getByLabel("Nom de l'équipe").blur();
  await expect(page.getByRole("button", { name: "Créer" })).toBeEnabled();
  await page.getByRole("button", { name: "Créer" }).click();

  await expect(page.getByTestId("team-card-Team A")).toBeVisible();

  await page.getByRole("button", { name: "Créer une Équipe" }).click();
  await page.getByLabel("Numéro d'équipe").fill("1");
  await page.getByLabel("Nom de l'équipe").fill("Team B");

  await page.getByLabel("Nom de l'équipe").blur();
  await expect(page.getByRole("button", { name: "Créer" })).toBeEnabled();
  await page.getByRole("button", { name: "Créer" }).click();

  await expect(
    page.getByText("Le numéro d'équipe #1 est déjà utilisé")
  ).toBeVisible();
});

// Inline Editing: Update team name and number directly from the card
test("should edit team name and number", async ({ page }) => {
  await page.getByRole("button", { name: "Créer une Équipe" }).click();
  await page.getByLabel("Numéro d'équipe").fill("5");
  await page.getByLabel("Nom de l'équipe").fill("Original Name");
  await page.getByLabel("Nom de l'équipe").blur();
  await expect(page.getByRole("button", { name: "Créer" })).toBeEnabled();
  await page.getByRole("button", { name: "Créer" }).click();

  const card = page.getByTestId("team-card-Original Name");

  await card.getByTitle("Modifier").last().click();
  await card.getByRole("textbox").fill("Updated Name");
  await card.getByTitle("Valider").click();

  const updatedCard = page.getByTestId("team-card-Updated Name");
  
  await updatedCard.getByTitle("Modifier").first().click();
  await updatedCard.getByRole("spinbutton").fill("99");
  await updatedCard.getByTitle("Valider").click();

  await expect(updatedCard.getByText("Updated Name", { exact: true })).toBeVisible();
  await expect(updatedCard.getByText("#99", { exact: true })).toBeVisible();
});

// Deletion: Remove a team and confirm the action via the modal
test("should delete a team", async ({ page }) => {
  await page.getByRole("button", { name: "Créer une Équipe" }).click();
  await page.getByLabel("Numéro d'équipe").fill("66");
  await page.getByLabel("Nom de l'équipe").fill("To Delete");

  await page.getByLabel("Nom de l'équipe").blur();
  await expect(page.getByRole("button", { name: "Créer" })).toBeEnabled();
  await page.getByRole("button", { name: "Créer" }).click();

  const card = page.getByTestId("team-card-To Delete");
  await page.getByTestId("delete-team-To Delete").click();

  await page.getByRole("button", { name: "Supprimer" }).click();

  await expect(card).toBeHidden();
});