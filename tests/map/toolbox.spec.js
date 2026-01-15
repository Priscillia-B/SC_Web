import { test, expect } from "../fixtures";

// Helper to format ISO date to datetime-local input format (YYYY-MM-DDTHH:mm)
const formatForInput = (isoString) => {
  return new Date(isoString).toISOString().slice(0, 16);
};

// eslint-disable-next-line no-unused-vars
test.beforeEach(async ({ mapContext }) => {
  // Setup handled by fixture
});

test("Should open geometry panel, customize style, and create a Polygon", async ({
  page,
}) => {
  await page.getByTitle("Ajout de géométries").click();

  await expect(page.getByText("Options")).toBeVisible();

  await page.getByPlaceholder("Ajouter un nom...").fill("VIP Zone");
  await page
    .getByPlaceholder("Ajouter une description...")
    .fill("Restricted access");

  await page.getByTitle("#ef4444").click();

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy + 50);
    await page.waitForTimeout(200);
  }

  const createPromise = page.waitForResponse(
    (resp) =>
      resp.url().includes("/api/v1/geometries") &&
      resp.request().method() === "POST"
  );

  await page.getByTitle("Valider").click();

  const response = await createPromise;
  // Success
  expect(response.status()).toBeGreaterThanOrEqual(200);
  expect(response.status()).toBeLessThan(300);

  await expect(page.getByText("Géométrie enregistrée !")).toBeVisible();
});

test("Should switch geometry type and create a Line", async ({ page }) => {
  await page.getByTitle("Ajout de géométries").click();

  // Switch from Zone (Polygon) to Line inside GeometryPanel
  await page.getByRole("button", { name: "Ligne" }).click();

  await page.getByPlaceholder("Ajouter un nom...").fill("Marathon Route");

  // Draw Line
  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 100, cy);
    await page.waitForTimeout(200);
  }

  await page.getByTitle("Valider").click();
  await expect(page.getByText("Géométrie enregistrée !")).toBeVisible();
});

test("Should create a Point of Attention", async ({ page }) => {
  await page.getByTitle("Ajout de points d'attention").click();

  await expect(page.getByPlaceholder("Ajouter un nom...")).toBeVisible();
  await page.getByPlaceholder("Ajouter un nom...").fill("Water Station");

  const map = page.locator(".leaflet-container");
  await map.click({ position: { x: 400, y: 300 } });

  await page.getByTitle("Valider").click();
  await expect(page.getByText("Point d'attention enregistré !")).toBeVisible();
});

test("Should configure and create a Path with speeds and dates", async ({
  page,
}) => {
  await page.getByTitle("Ajout de parcours").click();

  await expect(page.getByText("Configuration du parcours")).toBeVisible();

  // Fill path details
  await page.getByPlaceholder("Ajouter un nom...").fill("Main Race Path");
  await page.locator('input[name="startDate"]').fill("2026-05-12T10:00");
  await page.locator('input[name="slowestSpeed"]').fill("9");
  await page.locator('input[name="fastestSpeed"]').fill("14");

  // Draw path
  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy + 50);
    await page.waitForTimeout(200);
  }

  await page.getByTitle("Valider").click();
  await expect(page.getByText("Parcours enregistré !")).toBeVisible();
});

test("Should show validation error for invalid Path configuration", async ({
  page,
  mapContext,
}) => {
  const { eventData } = mapContext;
  await page.getByTitle("Ajout de parcours").click();

  // Setup invalid speeds (Min > Max)
  const validDate = formatForInput(eventData.start);
  await page.locator('input[name="startDate"]').fill(validDate);

  await page.locator('input[name="startDate"]').fill("2026-05-12T10:00");
  await page.locator('input[name="slowestSpeed"]').fill("20");
  await page.locator('input[name="fastestSpeed"]').fill("10");

  // Draw to enable validation
  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy + 50);
    await page.waitForTimeout(200);
  }

  await page.getByTitle("Valider").click();

  await expect(
    page.getByText("La vitesse maximale doit être supérieure")
  ).toBeVisible();
});

test("Should create a single point measure (Option 1: No Equipment)", async ({
  page,
}) => {
  await page.getByTitle("Ajout de mesures de sécurité").click();

  const panel = page
    .locator("div")
    .filter({ has: page.getByRole("heading", { name: "Type d'équipement" }) })
    .last();

  // Without equipment option
  await panel.getByRole("button").nth(0).click();

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();
  if (box) {
    await page.waitForTimeout(200);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }

  await page.getByTitle("Valider").click();
  await expect(page.getByText("Mesure ajoutée !")).toBeVisible();
});

test("Should create a polyline measure (Option 2: First Equipment)", async ({
  page,
}) => {
  await page.getByTitle("Ajout de mesures de sécurité").click();

  const panel = page
    .locator("div")
    .filter({ has: page.getByRole("heading", { name: "Type d'équipement" }) })
    .last();

  await panel.getByRole("button").nth(1).click();

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();
  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await page.mouse.click(cx, cy);
    await page.waitForTimeout(300);
    await page.mouse.click(cx + 50, cy + 50);
    await page.waitForTimeout(300);
  }

  await page.getByTitle("Valider").click();
  await expect(page.getByText("Mesure ajoutée !")).toBeVisible();
});

test("Should clear current drawing on Cancel and prevent submission", async ({
  page,
}) => {
  await page.getByTitle("Ajout de géométries").click();

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();
  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy + 50);
    await page.waitForTimeout(200);
  }

  await page.getByTitle("Annuler").click();
  await expect(page.getByText("Options")).toBeVisible();

  let requestWasSent = false;
  const onRequest = (request) => {
    if (
      request.url().includes("/api/v1/geometries") &&
      request.method() === "POST"
    ) {
      requestWasSent = true;
    }
  };

  page.on("request", onRequest);

  await page.getByTitle("Valider").click();
  await page.waitForTimeout(1000);

  page.off("request", onRequest);
  expect(requestWasSent).toBe(false);
});

test("Should display correct banner text when switching modes", async ({
  page,
}) => {
  await page.getByTitle("Ajout de mesures de sécurité").click();
  await expect(page.getByText("Ajout de mesures de sécurité")).toBeVisible();

  await page.getByTitle("Suppression").click();
  await expect(page.getByText("Mode suppression")).toBeVisible();

  await page.getByTitle("Edition").click();
  await expect(page.getByText("Sélectionnez un élément")).toBeVisible();

  await page.locator("button:has(svg.lucide-mouse-pointer)").click();
  await expect(page.getByText("Mode suppression")).toBeHidden();
});

test("Should edit an existing geometry's properties (Title & Description)", async ({
  page,
}) => {
  await page.getByTitle("Ajout de géométries").click();
  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy + 50);
    await page.waitForTimeout(200);
  }
  await page.getByTitle("Valider").click();
  await expect(page.getByText("Géométrie enregistrée !")).toBeVisible();

  await page.getByTitle("Edition").click();
  await expect(page.getByText("Sélectionnez un élément")).toBeVisible();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.click(cx + 10, cy + 10);
  }

  await expect(page.getByText("Modifier la géométrie")).toBeVisible();

  await page.getByPlaceholder("Ajouter un nom...").fill("Updated Zone Name");
  await page
    .getByPlaceholder("Ajouter une description...")
    .fill("Updated Description");

  const updatePromise = page.waitForResponse(
    (resp) =>
      resp.url().includes("/api/v1/geometries") &&
      resp.request().method() === "PATCH"
  );

  await page.getByTitle("Valider").click();

  const response = await updatePromise;
  expect(response.status()).toBeGreaterThanOrEqual(200);
  expect(response.status()).toBeLessThan(300);

  await expect(page.getByText("Géométrie enregistrée")).toBeVisible();
});

test("Should show validation error when creating a Polygon with insufficient points (< 3)", async ({
  page,
}) => {
  await page.getByTitle("Ajout de géométries").click();
  await expect(page.getByText("Options")).toBeVisible();

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
    await page.mouse.click(cx + 50, cy);
    await page.waitForTimeout(200);
  }
  await page.getByTitle("Valider").click();

  await expect(
    page.getByText("Un polygone doit avoir au moins 3 points.")
  ).toBeVisible();
  await expect(page.getByText("Impossible")).toBeVisible();
});

test("Should show validation error when creating a Line with insufficient points (< 2)", async ({
  page,
}) => {
  await page.getByTitle("Ajout de géométries").click();
  await page.getByRole("button", { name: "Ligne" }).click();

  const map = page.locator(".leaflet-container");
  const box = await map.boundingBox();

  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.click(cx, cy);
    await page.waitForTimeout(200);
  }
  await page.getByTitle("Valider").click();

  await expect(
    page.getByText("Une ligne doit avoir au moins 2 points.")
  ).toBeVisible();
  await expect(page.getByText("Impossible")).toBeVisible();
});

test("Should prevent deleting a point if Polygon becomes invalid (< 3 points)", async ({ page }) => {
    await page.getByTitle("Ajout de géométries").click();
  
    const map = page.locator(".leaflet-container");
    const box = await map.boundingBox();
  
    if (box) {
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      await page.mouse.click(cx, cy);
      await page.waitForTimeout(300);
      await page.mouse.click(cx + 50, cy);
      await page.waitForTimeout(300);
      await page.mouse.click(cx + 50, cy + 50);
      await page.waitForTimeout(500); 
      await page.mouse.click(cx, cy);
    }
  
    await expect(page.getByText("Impossible")).toBeVisible();
    await expect(page.getByText("Un polygone doit avoir au moins 3 points")).toBeVisible();
  });