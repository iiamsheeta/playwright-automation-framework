import { test } from "@playwright/test";
import {
  completeProvisionalDiagnosis,
  openProvisionalDiagnosis,
} from "./provisional-diagnosis-test-helpers";

test.describe("Full Diagnosis → Treatment → Prescription Flow", () => {
  test("should complete full patient flow", async ({ page }) => {
    const { diagnosisPage } = await openProvisionalDiagnosis(page);
    await diagnosisPage.verifyPageLoaded();
    await diagnosisPage.fillForm();
    await diagnosisPage.selectToothAndFinding("55");
    await diagnosisPage.addComment();

    await completeProvisionalDiagnosis(page, diagnosisPage);
  });
});
