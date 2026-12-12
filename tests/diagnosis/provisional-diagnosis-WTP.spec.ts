import { test } from "@playwright/test";
import {
  completeProvisionalDiagnosis,
  openProvisionalDiagnosis,
} from "./provisional-diagnosis-test-helpers";

test("should skip treatment planning and complete flow", async ({ page }) => {
  const { diagnosisPage } = await openProvisionalDiagnosis(page);
  await diagnosisPage.fillForm();
  await diagnosisPage.selectToothAndFinding("55");
  await diagnosisPage.addComment();

  await completeProvisionalDiagnosis(page, diagnosisPage, []);
});
