import { test, expect } from "../fixtures";

// Fonction utilitaire pour formater la date en JJ/MM/AAAA HH:mm
function formatDateForInput(isoString) {
  const d = new Date(isoString);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

// eslint-disable-next-line no-unused-vars
test.beforeEach(async ({ mapContext }) => {
    // Setup handled by fixture
});

test("Should handle timeline visibility", async ({ page }) => {
  const toggleBtn = page.getByTitle("Afficher/Masquer la frise chronologique");

  await toggleBtn.click();
  await expect(page.getByText("Masquer la frise")).toBeVisible();
  await expect(page.getByTitle("Lecture automatique")).toBeVisible();

  await toggleBtn.click();
  await expect(page.getByTitle("Lecture automatique")).toBeHidden();
});

test("Should handle Play button and date input", async ({
  page,
  mapContext,
}) => {
  const { eventData } = mapContext;

  await page.getByTitle("Afficher/Masquer la frise chronologique").click();

  const playBtn = page.getByTitle("Lecture automatique");
  await expect(playBtn).toBeVisible();
  await playBtn.click();

  await expect(page.getByTitle("Pause")).toBeVisible();
  await page.getByTitle("Pause").click();

  const dateInput = page.locator('input[placeholder="JJ/MM/AAAA HH:mm"]');
  await expect(dateInput).toBeVisible();

  // On utilise la date de début du projet
  const validDateString = formatDateForInput(eventData.start);

  await dateInput.click();
  await dateInput.fill("");
  await dateInput.fill(validDateString);

  await dateInput.blur();

  await expect(dateInput).toHaveValue(validDateString);
});
