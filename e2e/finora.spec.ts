import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import { Client } from "pg";

config({ path: "backend/.env", quiet: true });
if (process.env.NODE_ENV === "production" || !process.env.DATABASE_URL)
  throw Error("Use a development database only.");
test("account, currency totals, filters, edit, delete and logout", async ({
  page,
}, info) => {
  const email = randomUUID() + "@example.test",
    password = randomUUID();
  const checkScreen = async (name: string) => {
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      )
      .toBe(true);
    if (process.env.FINORA_SCREENSHOTS)
      await page.screenshot({
        path: ".local/" + info.project.name + "-" + name + ".png",
        fullPage: true,
      });
  };
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });
  const field = (name: string) => page.locator('[name="' + name + '"]');
  try {
    await page.goto("/");
    await expect(link("Sign up")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await checkScreen("login");
    await link("Sign up").click();
    await field("name").fill("Sokha");
    await field("email").fill(email);
    await field("password").fill(password);
    await button("Create account").click();
    await expect(page.getByText(/Account created/)).toBeVisible();
    await field("password").fill(password);
    await button("Sign in").click();
    await expect(page.getByText("No transactions yet")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Sokha")).toBeVisible();
    async function add(
      kind: string,
      amount: string,
      currency: string,
      category: string,
    ) {
      await link("Add " + kind).click();
      await field("amount").fill(amount);
      await field("currency").selectOption(currency);
      await field("category").fill(category);
      await button("Save " + kind).click();
      await expect(page.getByText(category, { exact: true })).toBeVisible();
    }
    await add("income", "1350.20", "USD", "Salary");
    await add("income", "380000", "KHR", "Freelance");
    await add("expense", "18.89", "USD", "Groceries");
    await add("expense", "12500", "KHR", "Lunch");
    await expect(page.getByText("$1,331.31")).toBeVisible();
    await expect(page.getByText("៛367,500")).toBeVisible();
    await checkScreen("dashboard");
    await link("View all").click();
    await page.getByLabel("Currency").selectOption("KHR");
    await page.getByLabel("Type").selectOption("EXPENSE");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await page.getByText("Lunch").click();
    await expect(field("amount")).toHaveValue("12500.00");
    await field("amount").fill("8500");
    await button("Save changes").click();
    await expect(page.getByText("−៛8,500")).toBeVisible();
    await page.getByText("Lunch").click();
    await button("Delete transaction").click();
    await button("Delete").click();
    await expect(page.getByText("No matching transactions")).toBeVisible();
    await button("Clear filters").click();
    await expect(page.getByRole("listitem")).toHaveCount(3);
    await link("Dashboard").click();
    await expect(page.getByRole("heading", { name: "៛380,000" })).toBeVisible();
    await add("expense", "9999999999999999.99", "USD", "Precision check");
    await expect(page.getByText("−$9,999,999,999,998,668.68")).toBeVisible();
    await checkScreen("large");
    await button("Sign out").click();
    await page.reload();
    await expect(button("Sign in")).toBeVisible();
  } finally {
    const db = new Client({ connectionString: process.env.DATABASE_URL });
    await db.connect();
    try {
      await db.query('DELETE FROM "User" WHERE email=$1', [email]);
    } finally {
      await db.end();
    }
  }
});
