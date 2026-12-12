import { test, expect } from "@playwright/test";
import { openProvisionalDiagnosis } from "./provisional-diagnosis-test-helpers";

test("clinical finding for a tooth enables the next diagnosis step", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await expect(diagnosisPage.nextStepButton).toBeDisabled();

  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  const toothFindingRow = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b55\b/ })
    .filter({ hasText: /Bleeding From Gums/i });

  await expect(toothFindingRow).toBeVisible();
  await expect(diagnosisPage.nextStepButton).toBeEnabled();
});
