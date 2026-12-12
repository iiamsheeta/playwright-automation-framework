import { test, expect } from "@playwright/test";
import { openProvisionalDiagnosis } from "./provisional-diagnosis-test-helpers";

test("switch from deciduous to adult dental chart", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await expect(diagnosisPage.dentalChartDropdown).toContainText(
    "FDI Deciduous",
  );
  await diagnosisPage.selectDentalChart("FDI Adult");

  await expect(diagnosisPage.tooth("11")).toBeVisible();
  await expect(diagnosisPage.tooth("55")).toBeHidden();
});
