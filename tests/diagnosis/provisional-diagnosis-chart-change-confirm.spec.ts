import { test, expect } from "@playwright/test";
import { openProvisionalDiagnosis } from "./provisional-diagnosis-test-helpers";

test("confirming a dental chart change resets prior tooth findings", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  await expect(
    diagnosisTable.getByRole("row").filter({ hasText: /Bleeding From Gums/i }),
  ).toBeVisible();

  await diagnosisPage.selectDentalChart("FDI Adult");

  await expect(diagnosisPage.tooth("11")).toBeVisible();
  await expect(diagnosisPage.tooth("55")).toBeHidden();
  await expect(diagnosisTable.getByText("No data found")).toBeVisible();
  await expect(diagnosisPage.nextStepButton).toBeDisabled();
});
