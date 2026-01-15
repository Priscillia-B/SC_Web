import { test, expect } from "../fixtures";

// eslint-disable-next-line no-unused-vars
test.beforeEach(async ({ mapContext }) => {
  // Setup handled by fixture
});

test("Should display project header information", async ({
    page,
    mapContext,
  }) => {
    const { eventData } = mapContext;
  
    await expect(
      page.getByRole("heading", { name: eventData.name }).first()
    ).toBeVisible();
  
    const startDate = new Date(eventData.start);
    const endDate = new Date(eventData.end);
  
    const options = { day: "2-digit", month: "2-digit", year: "numeric" };
    const startDisplay = startDate.toLocaleDateString("fr-FR", options);
    const endDisplay = endDate.toLocaleDateString("fr-FR", options);
  
    const dateRegex = new RegExp(`Du.*${startDisplay}.*au.*${endDisplay}`, "i");
  
    await expect(page.getByText(dateRegex)).toBeVisible();
  });
  
  test("Should allow address search and result selection", async ({ page }) => {
    const searchInput = page.getByPlaceholder("Rechercher une adresse...");
  
    await searchInput.click();
    await searchInput.fill("Strasbourg");
  
    const resultsList = page.locator("ul > li");
    await expect(resultsList.first()).toBeVisible();
  
    await resultsList.filter({ hasText: "Strasbourg" }).first().click();
  
    await expect(searchInput).toHaveValue(/Strasbourg/);
    await expect(page.locator("button:has(svg.lucide-x)")).toBeVisible();
  });
  
  test("Should clear the search input when clicking the X button", async ({ page }) => {
    const searchInput = page.getByPlaceholder("Rechercher une adresse...");
  
    await searchInput.fill("Paris");
    
    const clearButton = page.locator("button:has(svg.lucide-x)");
    await expect(clearButton).toBeVisible();
  
    await clearButton.click();
  
    await expect(searchInput).toBeEmpty();
    await expect(clearButton).toBeHidden();
  });
  
  test("Should toggle the sidebar visibility", async ({ page }) => {
    const hideButton = page.getByTitle("Masquer la liste");
    
    await expect(hideButton).toBeVisible();
    await hideButton.click();
  
    const showButton = page.getByTitle("Afficher la liste");
    await expect(showButton).toBeVisible();
    
    await showButton.click();
    await expect(hideButton).toBeVisible();
  });
  
  test("Should open and close the equipment filter dropdown", async ({ page }) => {
    const filterButton = page.getByRole('button', { name: /Filtrer les mesures|équipements sélectionnés/i });
  
    await expect(filterButton).toBeVisible();
  
    await filterButton.click();
    
    const allOption = page.getByText("Tout voir");
    await expect(allOption).toBeVisible();
  
    await filterButton.click();
    await expect(allOption).toBeHidden();
  });