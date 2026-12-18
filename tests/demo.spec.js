import { test, expect } from "./story.js";

test("Démonstration du sprint 1", async ({ page }) => {
  await page.goto("/");
  const fill = (name, value) =>
    page.locator('[name="' + name + '"]').fill(value);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const save = async () => {
    await click("Enregistrer");
    await expect(page.locator("dialog")).toHaveCount(0);
  };
  await fill("login", "admin");
  await fill("password", "incorrect");
  await click("Se connecter");
  await expect(page.getByRole("alert")).toBeVisible();
  await fill("password", "Admin123!");
  await click("Se connecter");
  await expect(page.locator("nav button")).toHaveText([
    "Produits",
    "Catégories",
    "Employés",
  ]);
  await click("Catégories");
  await click("Ajouter une catégorie");
  await fill("name", "Équipement");
  await save();
  await click("Produits");
  await click("Ajouter un produit");
  await fill("name", "Caméra");
  await fill("ref", "CAM-1");
  await page.locator("dialog select").selectOption({ label: "Équipement" });
  await fill("stock", "12");
  await save();
  const row = page.locator("tbody tr").filter({ hasText: "CAM-1" });
  await expect(row).toContainText("12");
  await row.getByTitle("Modifier").click();
  await fill("name", "Caméra HD");
  await save();
  await expect(row).toContainText("Caméra HD");
  await row.getByTitle("Supprimer").click();
  await page.locator("dialog .delete").click();
  await expect(row).toHaveCount(0);
  await click("Employés");
  await click("Ajouter un employé");
  await fill("name", "Sam Test");
  await fill("login", "sam");
  await fill("password", "Demotest1!");
  await save();
  await expect(page.locator("tbody")).toContainText("Sam Test");
});
