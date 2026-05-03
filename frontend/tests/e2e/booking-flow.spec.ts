import { test, expect } from "@playwright/test";

/**
 * Critical user journey:
 * seat map → hover tooltip → select 2 seats → checkout → confirm → reservations → cancel
 *
 * Requires the full stack to be running (make up, or dev servers locally).
 */
test("booking and cancellation journey", async ({ page }) => {
  // ── 1. Land on the seat map ─────────────────────────────────────────────────
  await page.goto("/");
  await expect(page.getByText("Select your Seats")).toBeVisible();

  // ── 2. Hover a seat and verify the tooltip shows ID, type, and price ────────
  // Find the first available seat button (disabled buttons are reserved)
  const firstAvailable = page
    .locator("button[aria-label*='available']")
    .first();
  await firstAvailable.hover();

  // Tooltip becomes visible via the CSS group-hover pattern (150 ms transition)
  const tooltip = page.locator(".group").first().locator("div.absolute");
  await expect(tooltip).toBeVisible({ timeout: 2000 });
  const tooltipText = (await tooltip.textContent()) ?? "";
  expect(tooltipText).toMatch(/window|aisle|middle/i);
  expect(tooltipText).toMatch(/\$\d+/);

  // ── 3. Select 2 available seats ─────────────────────────────────────────────
  const availableSeats = page.locator("button[aria-label*='available']");
  const seat1 = availableSeats.nth(0);
  const seat2 = availableSeats.nth(1);

  await seat1.click();
  await seat2.click();

  // ── 4. Bottom bar reflects the selection ────────────────────────────────────
  await expect(page.getByText("2 seats selected")).toBeVisible();

  // ── 5. Proceed to checkout ──────────────────────────────────────────────────
  await page.getByRole("button", { name: "Confirm and Continue" }).click();
  await expect(page).toHaveURL("/checkout");
  await expect(page.getByText("Enter your information")).toBeVisible();

  // ── 6. Fill passenger details (one form per seat) ───────────────────────────
  // DOB for an adult: 30 years ago
  const today = new Date();
  const adultDob = new Date(
    today.getFullYear() - 30,
    today.getMonth(),
    today.getDate()
  )
    .toISOString()
    .split("T")[0];

  const nameInputs = page.locator('input[placeholder*="Jane"]');
  const dobInputs = page.locator('input[type="date"]');
  const phoneInputs = page.locator('input[type="tel"]');

  await nameInputs.nth(0).fill("Alice Smith");
  await dobInputs.nth(0).fill(adultDob);
  await phoneInputs.nth(0).fill("+1 555 0100");

  await nameInputs.nth(1).fill("Bob Jones");
  await dobInputs.nth(1).fill(adultDob);
  await phoneInputs.nth(1).fill("+1 555 0101");

  // ── 7. Submit the booking ───────────────────────────────────────────────────
  await page.getByRole("button", { name: "Confirm Booking" }).click();

  // ── 8. Confirmation page ────────────────────────────────────────────────────
  await expect(page).toHaveURL("/confirmation");
  await expect(page.getByText("Booking Confirmed")).toBeVisible();

  // ── 9. Navigate to reservations ────────────────────────────────────────────
  await page.getByRole("link", { name: "View My Reservations" }).click();
  await expect(page).toHaveURL("/reservations");

  // ── 10. New booking is listed as active ────────────────────────────────────
  const activeRow = page.locator("tr", { has: page.getByText("active") }).first();
  await expect(activeRow).toBeVisible();

  // ── 11. Cancel the booking ──────────────────────────────────────────────────
  page.once("dialog", (dialog) => dialog.accept());
  await activeRow.getByRole("button", { name: "Cancel" }).click();

  // ── 12. Status changes to cancelled ────────────────────────────────────────
  await expect(page.getByText("cancelled").first()).toBeVisible();
});
