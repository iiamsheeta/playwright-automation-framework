import { test } from "@playwright/test";
import {
  completeProvisionalDiagnosis,
  openProvisionalDiagnosis,
} from "./provisional-diagnosis-test-helpers";

test("complete the full patient flow with multiple diagnosis teeth", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await diagnosisPage.fillForm();
  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");
  await diagnosisPage.selectToothAndFinding("54", "Bleeding From Gums");
  await diagnosisPage.addComment();
  await completeProvisionalDiagnosis(page, diagnosisPage, [
    { tooth: "55", procedure: "Pulpotomy (Baby Tooth)" },
    { tooth: "54", procedure: "Pulpotomy (Baby Tooth)" },
  ]);
});
