import { test, expect } from "@playwright/test";
import { openProvisionalDiagnosis } from "./provisional-diagnosis-test-helpers";

test("canceling a dental chart change preserves diagnosis data", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");

  await diagnosisPage.dentalChartDropdown.click();
  await page
    .locator(".cdk-overlay-pane")
    .getByRole("option", { name: "FDI Adult", exact: true })
    .click();

  const confirmationHeading = page.getByRole("heading", {
    name: "Change Dental Chart?",
  });
  await expect(confirmationHeading).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(confirmationHeading).toBeHidden();

  await expect(diagnosisPage.dentalChartDropdown).toContainText(
    "FDI Deciduous",
  );

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  const toothRow = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b55\b/ });

  await expect(toothRow).toContainText(/Bleeding From Gums/i);
});
