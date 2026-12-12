import { test, expect } from "@playwright/test";
import { startTreatmentPlanning } from "./treatment-plan-test-helpers";

test("switch treatment scheduling between Today and Later", async ({ page }) => {
  test.setTimeout(120_000);

  const { treatmentPage } = await startTreatmentPlanning(page);
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("55");
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)");

  const panel = page.getByRole("tabpanel", { name: /treatment planning/i });
  const todayButton = panel.getByRole("button", { name: "Today", exact: true });
  const laterButton = panel.getByRole("button", { name: "Later", exact: true });
  const calendarButton = panel
    .locator("button")
    .filter({ hasText: "calendar_today" });

  await expect(todayButton).toBeVisible();
  await expect(laterButton).toBeVisible();
  await expect(calendarButton).toBeDisabled();

  await laterButton.click();
  await expect(calendarButton).toBeEnabled();

  await todayButton.click();
  await expect(calendarButton).toBeDisabled();
});
