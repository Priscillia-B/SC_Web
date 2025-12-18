import { test, expect } from "./fixtures.js";

// Authentication tests: verify login form, validation and login/logout flows.
// Use shared `login` fixture to avoid repeating credentials.
test.describe.configure({ mode: 'serial' });
// Ensure the login page shows inputs and the login button
test("loads auth page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Nom d'utilisateur")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Nom d'utilisateur" })
  ).toBeVisible();
  await expect(page.getByText("Mot de passe")).toBeVisible();
  await expect(
    page.getByPlaceholder("Entrez votre mot de passe")
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Se connecter" })
  ).toBeVisible();
});

// Submitting empty credentials shows a validation message
test("empty fields fails", async ({ page }) => {
  await page.goto("/");
  // Désactive la validation HTML5 pour laisser React gérer l'erreur
  await page.evaluate(() => (document.querySelector("form").noValidate = true));
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByText("Tous les champs sont requis")).toBeVisible();
});

// Invalid credentials should produce an authentication error
test("invalid username/password fails", async ({ page, login }) => {
  await login("ndialdza", "d,zkaldza");
  await expect(
    page.getByText("Nom d'utilisateur ou mot de passe invalide")
  ).toBeVisible();
});

// Successful login should show the app home content
test("admin logs in", async ({ page, login }) => {
  await login();
  await expect(
    page.getByRole("button", { name: "Commencer la planification" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Événements" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Équipements" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Employés" })).toBeVisible();
});

// After logout the login form should be visible again
test("logging off", async ({ page, login }) => {
  await login();
  await page.getByRole("button").filter({ hasText: "Connecté" }).click();
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(
    page.getByRole("button", { name: "Se connecter" })
  ).toBeVisible();
});

// Verify password mismatch validation
test("change password mismatch fails", async ({ page, login }) => {
  await login();
  await page.getByRole("button").filter({ hasText: "Connecté" }).click();
  await page.getByRole("button", { name: "Modifier le mot de passe" }).click();

  await page.getByLabel("Nouveau mot de passe").fill("MonNouveauMdp123");
  await page.getByLabel("Confirmer le mot de passe").fill("PasLeMemeMdp");

  await page.getByRole("button", { name: "Changer" }).click();
  await expect(
    page.getByText("Les mots de passe ne correspondent pas")
  ).toBeVisible();
});

// Verify successful password change flow
test("change password success", async ({ page, login }) => {
  const originalPassword = "adminpassword";
  const newPassword = "NouveauSuperMotDePasse!";

  await login("admin", originalPassword);

  const userButton = page.getByRole("button").filter({ hasText: "Connecté" });
  await userButton.waitFor({ state: 'visible', timeout: 5000 });
  await userButton.click();


  const changePasswordBtn = page.getByRole("button", { name: "Modifier le mot de passe" });
  await changePasswordBtn.waitFor({ state: 'visible', timeout: 5000 });
  await changePasswordBtn.click();

  await page.getByLabel("Nouveau mot de passe").fill(newPassword);
  await page.getByLabel("Confirmer le mot de passe").fill(newPassword);

  const submitBtn = page.getByRole("button", { name: "Changer" });
  await expect(submitBtn).toBeEnabled({ timeout: 5000 });
  await submitBtn.click();

  await expect(
    page.getByText("Mot de passe modifié avec succès !")
  ).toBeVisible({ timeout: 10000 });

  await page.waitForTimeout(1000);

  await page.getByRole("button").filter({ hasText: "Connecté" }).click();
  await page.getByRole("button", { name: "Se déconnecter" }).click();

  await expect(
    page.getByRole("button", { name: "Se connecter" })
  ).toBeVisible({ timeout: 5000 });

  await login("admin", newPassword);
  await expect(userButton).toBeVisible({ timeout: 10000 });

  await userButton.click();
  await changePasswordBtn.click();

  await page.getByLabel("Nouveau mot de passe").fill(originalPassword);
  await page.getByLabel("Confirmer le mot de passe").fill(originalPassword);

  const resetBtn = page.getByRole("button", { name: "Changer" });
  await expect(resetBtn).toBeEnabled({ timeout: 5000 });
  await resetBtn.click();

  await expect(
    page.getByText("Mot de passe modifié avec succès !")
  ).toBeVisible({ timeout: 10000 });

  await page.waitForTimeout(1000);
});