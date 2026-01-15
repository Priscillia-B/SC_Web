import { test, expect } from "./fixtures.js";


let currentEquipmentName = "";

async function ensureEquipment(page) {
  await page.goto('/#/equipements');
  await page.getByRole('button', { name: 'Nouvel équipement' }).click();

  const timestamp = Date.now();
  const eqName = `Eq-${timestamp}`; // Nom unique

  await page.locator('#name').fill(eqName);
  await page.locator('#description').fill('Temp equipment for test');
  await page.getByRole('button', { name: 'Sauvegarder' }).click();

  await expect(page.getByText('Equipement créé !')).toBeVisible();
  await page.getByText('Equipement créé !').click();

  return eqName;
}

test.beforeEach(async ({ page, login, createEvent }) => {
  await login();

  currentEquipmentName = await ensureEquipment(page);

  const myEvent = await createEvent();
  const eventName = myEvent.name;
  await page.getByTestId(`project-card-${eventName}`).click();
});

test("should navigate to timeline tab", async ({ page }) => {
  await page.locator('a[href*="/timeline"]').click();
  await expect(page).toHaveURL(/\/timeline$/);

  await expect(page.getByRole("button", { name: "Jour", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Semaine", exact: true })).toBeVisible();
});

test("should switch view modes correctly", async ({ page }) => {
  await page.locator('a[href*="/timeline"]').click();

  await page.getByRole("button", { name: "Semaine", exact: true }).click();
  await page.getByRole("button", { name: "Mois", exact: true }).click();
  await page.getByRole("button", { name: "Jour", exact: true }).click();
});

test("should add a measure on map and see it in timeline", async ({ page }) => {
  await page.waitForSelector('.leaflet-container');
  await page.waitForTimeout(1000);

  await page.getByTitle("Ajout de mesures de sécurité").click();

  // Vérification précise du titre
  await expect(page.getByRole('heading', { name: "Type d'équipement", exact: true })).toBeVisible();

  await page.locator('div.flex.flex-col.gap-1 > button').first().click();

  await page.locator('.leaflet-container').click({ position: { x: 400, y: 300 } });

  const validateBtn = page.getByTitle("Valider");
  await expect(validateBtn).toBeVisible();
  await validateBtn.click();

  await expect(page.getByText("Mesure ajoutée !")).toBeVisible();

  await page.locator('a[href*="/timeline"]').click();

  const taskLocator = page.getByText("Équipement non défini", { exact: true });

  await expect(taskLocator).toBeVisible({ timeout: 10000 });
});

test("should show empty timeline initially", async ({ page }) => {
  await page.locator('a[href*="/timeline"]').click();
  await expect(page.getByText(currentEquipmentName)).not.toBeVisible();
});

test("should navigate weeks in Hour view", async ({ page }) => {
  await page.locator('a[href*="/timeline"]').click();
  await page.getByRole("button", { name: "Heure", exact: true }).click();

  const prevBtn = page.locator('button:has(svg.lucide-chevron-left)');
  const nextBtn = page.locator('button:has(svg.lucide-chevron-right)');

  await expect(prevBtn).toBeVisible();
  await expect(nextBtn).toBeVisible();

  const rangeDisplay = page.locator('div.text-sm.font-medium.text-gray-700').filter({ hasText: '➜' }).first();
  await expect(rangeDisplay).toBeVisible();

  const initialText = await rangeDisplay.textContent();

  await nextBtn.click();
  await expect(rangeDisplay).not.toHaveText(initialText, { timeout: 5000 });

  await prevBtn.click();
  await expect(rangeDisplay).toHaveText(initialText, { timeout: 5000 });
});


test("should open measurement details when clicking on a task in timeline", async ({ page }) => {

  await page.waitForSelector('.leaflet-container');
  await page.waitForTimeout(1000);

  await page.getByTitle("Ajout de mesures de sécurité").click();
  await expect(page.getByRole('heading', { name: "Type d'équipement" })).toBeVisible();

  await page.locator('div.flex.flex-col.gap-1 > button')
    .filter({ hasText: currentEquipmentName })
    .click();

  await page.locator('.leaflet-container').click({ position: { x: 400, y: 300 } });
  await page.getByTitle("Valider").click();
  await expect(page.getByText("Mesure ajoutée !")).toBeVisible();

  await page.locator('a[href*="/timeline"]').click();

  const taskLocator = page.getByText(currentEquipmentName).first();

  await expect(taskLocator).toBeVisible({ timeout: 15000 });

  await page.waitForTimeout(200);

  await taskLocator.click({ force: true });
  await expect(page.locator('.swal2-popup')).toBeVisible();
  await page.locator('.swal2-confirm').click();
  await expect(page.locator('.swal2-popup')).not.toBeVisible();
});

test("should display legend info", async ({ page }) => {
  await page.locator('a[href*="/timeline"]').click();
  await page.getByRole("button", { name: "Heure" }).click();
  await expect(page.getByText('Interaction', { exact: false })).toBeVisible();
});