import { test, expect } from "@playwright/test";
import { TreatmentPlanPage } from "../../pages/treatment-plan/TreatmentPlanPage";
import { openProvisionalDiagnosis } from "./provisional-diagnosis-test-helpers";

test("diagnosis form values persist after navigating back", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);
  const treatmentPage = new TreatmentPlanPage(page);

  await diagnosisPage.fillForm();
  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");
  await diagnosisPage.addComment();
  await diagnosisPage.goToNextStep();
  await treatmentPage.verifyPageLoaded();

  await page.getByRole("tab", { name: /Provisional Diagnosis/i }).click();
  await diagnosisPage.verifyPageLoaded();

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
  await expect(diagnosisPage.chiefComplaint).toHaveValue(
    "Patient has tooth pain",
  );
  await expect(diagnosisPage.extraOralFinding).toHaveValue(
    "Swelling near gum",
  );
  await expect(diagnosisPage.pastMedicalHistory).toHaveValue(
    "No major history",
  );
  await expect(diagnosisPage.additionalComment).toHaveValue(
    "Initial diagnosis recorded",
  );
});
