import { expect, type Page, test } from "@playwright/test";

const modal = (page: Page) => page.locator("dialog[open]");
const content = (page: Page) => page.locator("#content");

async function addParticipant(page: Page, name: string, email: string) {
  await page.locator("#openModal").click();
  await modal(page).getByLabel("Name").fill(name);
  await modal(page).getByLabel("Email").fill(email);
  await modal(page).getByRole("button", { name: "Ok" }).click();
  await expect(content(page).getByText(`${name} (${email})`)).toBeVisible();
}

async function addTask(page: Page, title: string) {
  await page.locator("#openModal").click();
  await modal(page).getByLabel("Title").fill(title);
  await modal(page).getByRole("button", { name: "Ok" }).click();
  await expect(content(page).getByText(title)).toBeVisible();
}

test("party lifecycle: participants, tasks, assignment, deletion", async ({
  page,
}) => {
  // create the party
  await page.goto("/");
  await page.getByRole("button", { name: "New Party" }).click();
  await page.getByLabel("Title").fill("E2E Party");
  await page.getByRole("button", { name: "Ok" }).click();
  await expect(page).toHaveURL(/\/[0-9a-zA-Z]{8}\/details$/);
  await expect(page.getByLabel("Title")).toHaveValue("E2E Party");

  // add two participants, remove one
  await page.getByRole("link", { name: "Go Right" }).click();
  await expect(page).toHaveURL(/\/participants$/);
  await addParticipant(page, "Alice", "alice@example.com");
  await addParticipant(page, "Bob", "bob@example.com");

  await content(page).getByText("Bob (bob@example.com)").click();
  await expect(modal(page).getByLabel("Name")).toHaveValue("Bob");
  await modal(page).getByRole("button", { name: "Delete" }).click();
  await expect(content(page).getByText("Alice")).toBeVisible();
  await expect(content(page).getByText("Bob")).toHaveCount(0);

  // add two tasks, remove one
  await page.getByRole("link", { name: "Go Right" }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await addTask(page, "Buy Beer");
  await addTask(page, "Bake Cake");

  await content(page).getByText("Bake Cake").click();
  await expect(modal(page).getByLabel("Title")).toHaveValue("Bake Cake");
  await modal(page).getByRole("button", { name: "Delete" }).click();
  await expect(content(page).getByText("Buy Beer")).toBeVisible();
  await expect(content(page).getByText("Bake Cake")).toHaveCount(0);

  // assign the remaining task
  await content(page).getByText("Buy Beer").click();
  await modal(page).locator("select[name=assignee]").selectOption({
    label: "Alice",
  });
  await modal(page).getByRole("button", { name: "Ok" }).click();
  await expect(content(page).getByText("Buy Beer (Alice)")).toBeVisible();

  // delete the party
  const partyUrl = page.url().replace(/tasks$/, "details");
  await page.goto(partyUrl);
  await expect(page.getByLabel("Title")).toHaveValue("E2E Party");
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto(partyUrl);
  await expect(page.getByText("Party doesnt exist.")).toBeVisible();
});
