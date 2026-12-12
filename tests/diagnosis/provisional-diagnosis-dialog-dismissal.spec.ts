import { test, expect } from "@playwright/test";
import { openProvisionalDiagnosis } from "./provisional-diagnosis-test-helpers";

test("dismiss clinical findings dialog without saving a finding", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await diagnosisPage.safeClick(diagnosisPage.tooth("55"));
  await expect(diagnosisPage.dialog).toBeVisible();

  await diagnosisPage.dialogCloseBtn.click();
  await expect(diagnosisPage.dialog).toBeHidden();

  await diagnosisPage.safeClick(diagnosisPage.tooth("55"));
  await expect(diagnosisPage.dialog).toBeVisible();
});
