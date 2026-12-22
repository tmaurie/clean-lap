import { expect, test } from "./test";

test("l'accueil signale la fin de saison", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByText("Aucune course à venir pour le moment."),
  ).toBeVisible();
  await expect(page.locator("[data-countdown]")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /voir le week-end/i }),
  ).toHaveCount(0);
});

test("la page week-end renvoie au calendrier en fin de saison", async ({
  page,
}) => {
  const response = await page.goto("/weekend");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: /aucun week-end en cours/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /voir le calendrier/i }),
  ).toHaveAttribute("href", "/calendar");
  await expect(
    page.getByRole("link", { name: /ajouter le week-end à mon agenda/i }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /me prévenir|désactiver le rappel/i }),
  ).toHaveCount(0);
});
