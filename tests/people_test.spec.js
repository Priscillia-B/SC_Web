import { test, expect } from './fixtures.js';

test.beforeEach(async ({ page, login }) => {
  await login();
  await expect(page.getByText('Connecté', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Employés' }).click();
  await expect(page.getByText('Chargement...')).toBeHidden({ timeout: 15000 });
  await expect(page.getByRole('heading', { name: 'Gestion des Employés' })).toBeVisible();
});

test('create new person success', async ({ page }) => {
  const timestamp = Date.now();
  const uniqueEmail = `neo.${timestamp}@matrix.com`;

  await page.getByRole('button', { name: 'Ajouter un nouveau membre' }).click();

  await page.getByLabel('Prénom').fill('Thomas');
  await page.getByLabel('Nom', { exact: true }).fill('Anderson'); 
  await page.getByLabel('Email').fill(uniqueEmail);

  await page.getByRole('button', { name: 'Enregistrer' }).click();

  await expect(page.getByText('Membre ajouté avec succès !')).toBeVisible();

  const card = page.locator('.bg-white').filter({ hasText: uniqueEmail });
  await expect(card).toBeVisible();

  await expect(card.getByRole('heading', { name: /Thomas Anderson/i })).toBeVisible();
});

test('edit person flow', async ({ page }) => {
  const timestamp = Date.now();
  const emailToEdit = `edit.${timestamp}@test.com`;

  await page.getByRole('button', { name: 'Ajouter un nouveau membre' }).click();
  await page.getByLabel('Prénom').fill('Original');
  await page.getByLabel('Nom', { exact: true }).fill('Name');
  await page.getByLabel('Email').fill(emailToEdit);
  await page.getByRole('button', { name: 'Enregistrer' }).click();

  const card = page.locator('.bg-white').filter({ hasText: emailToEdit });
  await card.getByTitle('Modifier').click();

  await page.getByLabel('Prénom').fill('Updated');
  await page.getByLabel('Nom', { exact: true }).fill('Version');
  
  await page.locator('button[type="submit"]').click();

  await expect(page.getByText('Informations mises à jour.')).toBeVisible();

  const updatedCard = page.locator('.bg-white').filter({ hasText: emailToEdit });

  await expect(updatedCard.getByRole('heading', { name: /Updated Version/i })).toBeVisible();
});

test('delete person flow', async ({ page }) => {
  const timestamp = Date.now();
  const emailToDelete = `delete.${timestamp}@test.com`;

  await page.getByRole('button', { name: 'Ajouter un nouveau membre' }).click();
  await page.getByLabel('Prénom').fill('To');
  await page.getByLabel('Nom', { exact: true }).fill('Delete');
  await page.getByLabel('Email').fill(emailToDelete);
  await page.getByRole('button', { name: 'Enregistrer' }).click();

  const card = page.locator('.bg-white').filter({ hasText: emailToDelete });
  await card.getByTitle('Supprimer').click();

  await expect(page.getByText('Êtes-vous sûr ?')).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer' }).click();

  await expect(page.getByText('Employé supprimé !')).toBeVisible();
  await expect(card).toBeHidden();
});

test('filter people by search', async ({ page }) => {
  const timestamp = Date.now();
  const userA = `UniqueName${timestamp}`;
  const userB = `OtherName${timestamp}`;

  // User A
  await page.getByRole('button', { name: 'Ajouter un nouveau membre' }).click();
  await page.getByLabel('Prénom').fill(userA);
  await page.getByLabel('Nom', { exact: true }).fill('Test');
  await page.getByLabel('Email').fill(`${userA}@test.com`);
  await page.getByRole('button', { name: 'Enregistrer' }).click();

  await page.getByText('Membre ajouté avec succès !').click(); // Fermer le toast

  // User B
  await page.getByRole('button', { name: 'Ajouter un nouveau membre' }).click();
  await page.getByLabel('Prénom').fill(userB);
  await page.getByLabel('Nom', { exact: true }).fill('Test');
  await page.getByLabel('Email').fill(`${userB}@test.com`);
  await page.getByRole('button', { name: 'Enregistrer' }).click();

  // Recherche
  await page.getByPlaceholder('Rechercher un membre...').fill(userA);
  await expect(page.getByRole('heading', { name: userA })).toBeVisible();
  await expect(page.getByRole('heading', { name: userB })).toBeHidden();
});