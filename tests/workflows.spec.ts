import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

test("website effects update both prompts, resources, shared settings and the skill ZIP", async ({ browser, context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search recipes and tools" }).fill("gravity page matter.js");
  await page.getByRole("link", { name: "Interactive website effects" }).click();
  const effect = page.getByRole("combobox", { name: "Effect" });
  await expect(effect.getByRole("option")).toHaveCount(10);
  await expect(effect).toHaveValue("particle-scatter");
  const resources = page.getByRole("region", { name: "Recipe resources" });
  await expect(resources.getByRole("link", { name: "Three.js", exact: true })).toBeVisible();
  await effect.selectOption("gravity-page");
  await expect(resources.getByRole("link", { name: "Matter.js", exact: true })).toBeVisible();
  await expect(resources.getByRole("link", { name: "Three.js", exact: true })).toHaveCount(0);

  const preview = page.locator(".prompt-text");
  await expect(preview).toContainText("Effect · Gravity Page");
  await expect(preview).not.toContainText("90,000 dots");
  await page.getByRole("button", { name: "Copy prompt for Interactive website effects" }).click();
  await expect(page.getByRole("button", { name: "Copied prompt for Interactive website effects" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await preview.textContent());

  await page.getByRole("button", { name: "Copy review prompt" }).click();
  await expect(page.getByRole("button", { name: "Copied review prompt" })).toBeVisible();
  const review = await page.evaluate(() => navigator.clipboard.readText());
  expect(review).toContain("Effect: Gravity Page");
  expect(review).toContain("Reset restores initial positions");

  await page.getByRole("button", { name: "Share settings" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied settings link for Interactive website effects." })).toHaveCount(1);
  const share = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(share.searchParams.get("effect")).toBe("gravity-page");
  const guest = await browser.newContext();
  try {
    const sharedPage = await guest.newPage();
    await sharedPage.goto(share.href);
    await expect(sharedPage.getByRole("combobox", { name: "Effect" })).toHaveValue("gravity-page");
    await expect(sharedPage.locator(".prompt-text")).toContainText("Effect · Gravity Page");
  } finally {
    await guest.close();
  }

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download skill" }).click()]);
  const files = unzipSync(await readFile(await download.path()));
  const exported = strFromU8(files["skillwhisk-interactive-website-effects/references/recipe.md"]);
  expect(exported).toContain("Effect · Gravity Page");
  expect(exported).not.toContain("90,000 dots");
  await page.reload();
  await expect(effect).toHaveValue("gravity-page");
});

test("the basic security audit keeps its URL and shares one evidence checklist across outputs", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const recipe = page.getByRole("article", { name: "Basic web app security audit", exact: true });
  await expect(recipe.getByText("SkillWhisk rules", { exact: true })).toBeVisible();
  await recipe.getByRole("link", { name: "Basic web app security audit" }).click();
  await expect(page).toHaveURL(/\/recipes\/web-application-security-audit$/);
  const requirements = page.getByRole("region", { name: "What you need" });
  await expect(requirements.locator("details + p").getByText("SkillWhisk rules", { exact: true })).toBeVisible();

  const scope = page.getByRole("textbox", { name: /Audit scope/ });
  const preview = page.locator(".prompt-text");
  const staticSite = "The supplied static site source has no login or uploads. No deployed header capture is available.";
  await scope.fill(staticSite);
  await expect(preview).toContainText(staticSite);
  await expect(preview).toContainText("Use Not applicable when the supplied evidence shows the feature is absent");
  await expect(preview).toContainText("Use Unverified when the evidence is insufficient");

  const authenticatedApp = "Authenticated Supabase app with supplied handlers, migrations, and a redacted scan report.";
  await scope.fill(authenticatedApp);
  const auditCopy = page.getByRole("button", { name: "Copy prompt for Basic web app security audit" });
  await auditCopy.click();
  await expect(page.getByRole("button", { name: "Copied prompt for Basic web app security audit" })).toBeVisible();
  const audit = await page.evaluate(() => navigator.clipboard.readText());
  const checklist = audit.split("\n\n").find((section) => section.startsWith("## SkillWhisk rules\n")) ?? "";
  expect(checklist.split("\n")).toHaveLength(7);
  expect(checklist).toContain("publishable key with least-privilege grants and row-level security");
  expect(audit).toContain(authenticatedApp);
  expect(audit).toContain("Use existing offline, read-only analysis");

  await page.getByRole("button", { name: "Copy review prompt" }).click();
  await expect(page.getByRole("button", { name: "Copied review prompt" })).toBeVisible();
  const review = await page.evaluate(() => navigator.clipboard.readText());
  expect(review).toContain(checklist);
  expect(review).toContain("Review the completed report against the authorized artifacts");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download skill" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("skillwhisk-web-application-security-audit.zip");
  const files = unzipSync(await readFile(await download.path()));
  const exported = strFromU8(files["skillwhisk-web-application-security-audit/references/recipe.md"]);
  expect(exported).toContain(checklist);
  expect(exported).not.toContain(authenticatedApp);
});

test("recipe details show setup and output, save favorites, and share settings without the brief", async ({ browser, context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/recipes/faceless-short");
  await expect(page.getByRole("region", { name: "What you need" })).toContainText("local rendering tools");
  await expect(page.getByRole("region", { name: "What you get" })).toContainText("faceless-short.mp4");

  await page.getByRole("textbox", { name: /Video brief/ }).fill("Private studio idea");
  await page.getByRole("combobox", { name: "Paste into" }).selectOption("gemini");
  await page.getByText("Setup and fallbacks for Gemini CLI", { exact: true }).click();
  await expect(page.getByRole("region", { name: "What you need" })).toContainText("Reference material for Gemini CLI");
  await expect(page.getByRole("region", { name: "What you need" })).toContainText("Build the scene timeline with Remotion");

  await page.getByRole("combobox", { name: "UI style" }).click();
  await page.getByRole("option", { name: "Editorial", exact: true }).click();
  await page.getByRole("combobox", { name: "Target duration" }).selectOption("15");
  const bookmark = page.getByRole("button", { name: "Save recipe" });
  await expect(bookmark).toHaveText("");
  await bookmark.hover();
  await expect(page.getByRole("tooltip", { name: "Save recipe" })).toBeVisible();
  await bookmark.click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Share settings" }).click();
  const shared = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(shared.pathname).toBe("/recipes/faceless-short");
  expect(shared.searchParams.get("agent")).toBe("gemini");
  expect(shared.searchParams.get("style")).toBe("editorial");
  expect(shared.searchParams.get("duration")).toBe("15");
  expect(shared.href).not.toContain("Private");

  await page.reload();
  await expect(page.getByRole("textbox", { name: /Video brief/ })).toHaveValue("Private studio idea");
  await expect(page.getByRole("button", { name: "Save recipe" })).toHaveAttribute("aria-pressed", "true");

  const guest = await browser.newContext();
  try {
    const sharedPage = await guest.newPage();
    await sharedPage.goto(shared.href);
    await expect(sharedPage.getByRole("combobox", { name: "Paste into" })).toHaveValue("gemini");
    await expect(sharedPage.getByRole("combobox", { name: "UI style" })).toHaveText("Editorial");
    await expect(sharedPage.getByRole("combobox", { name: "Target duration" })).toHaveValue("15");
    await expect(sharedPage.getByRole("textbox", { name: /Video brief/ })).toHaveValue("");
  } finally {
    await guest.close();
  }

  await page.goto("/");
  const savedFilter = page.getByRole("button", { name: "Saved recipes" });
  await expect(savedFilter.locator(".bookmark-icon")).toBeVisible();
  await savedFilter.click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("link", { name: "Faceless short", exact: true }).click();
  await page.getByRole("button", { name: "Save recipe" }).click();
  await page.goto("/");
  await page.getByRole("button", { name: "Saved recipes" }).click();
  await expect(page.getByRole("heading", { name: "No saved recipes yet" })).toBeVisible();
});

test("custom drafts stay local and the downloaded skill contains the selected workflow", async ({ browser, context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/custom");
  await page.getByRole("combobox", { name: "Project type" }).selectOption("security");
  await page.getByRole("textbox", { name: "Recipe name" }).fill("Private audit title");
  await page.getByRole("textbox", { name: "Audit scope" }).fill("Private audit brief");
  await page.getByRole("textbox", { name: /Acceptance checks/ }).fill("Private check");
  await page.getByRole("combobox", { name: "Paste into" }).selectOption("codex");
  await page.getByText("Skills and resources", { exact: true }).click();
  await page.getByRole("searchbox", { name: "Find skills or resources" }).fill("grafana k6");
  await page.getByRole("checkbox", { name: /Grafana k6 Repository/ }).check();

  await page.reload();
  await expect(page.getByRole("textbox", { name: "Recipe name" })).toHaveValue("Private audit title");
  await expect(page.getByRole("textbox", { name: "Audit scope" })).toHaveValue("Private audit brief");
  await expect(page.getByRole("textbox", { name: /Acceptance checks/ })).toHaveValue("Private check");
  await expect(page.locator(".prompt-text")).toContainText("Grafana k6");

  await page.getByRole("button", { name: "Share settings" }).click();
  const shared = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(shared.pathname).toBe("/custom");
  expect(shared.searchParams.get("category")).toBe("security");
  expect(shared.searchParams.get("agent")).toBe("codex");
  expect(shared.searchParams.get("resources")?.split(",")).toContain("k6");
  expect(shared.href).not.toContain("Private");

  const guest = await browser.newContext();
  try {
    const sharedPage = await guest.newPage();
    await sharedPage.goto(shared.href);
    await expect(sharedPage.getByRole("textbox", { name: "Audit scope" })).toHaveValue("");
    await expect(sharedPage.getByRole("textbox", { name: "Recipe name" })).toHaveValue("");
    await expect(sharedPage.locator(".prompt-text")).toContainText("Grafana k6");
  } finally {
    await guest.close();
  }

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download skill" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("skillwhisk-custom-security.zip");
  const files = unzipSync(await readFile(await download.path()));
  expect(Object.keys(files).sort()).toEqual([
    "skillwhisk-custom-security/SKILL.md",
    "skillwhisk-custom-security/references/recipe.md",
  ]);
  const skill = strFromU8(files["skillwhisk-custom-security/SKILL.md"]);
  const instructions = strFromU8(files["skillwhisk-custom-security/references/recipe.md"]);
  expect(skill).toMatch(/^---\nname: skillwhisk-custom-security\ndescription: ".+"\n---/);
  expect(skill).toContain("(references/recipe.md)");
  expect(instructions).toContain("Use existing offline, read-only analysis");
  expect(instructions).toContain("Grafana k6");
  expect(skill + instructions).not.toContain("Private");
});
