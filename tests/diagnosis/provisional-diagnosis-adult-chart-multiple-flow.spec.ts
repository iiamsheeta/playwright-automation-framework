import { test, expect } from "@playwright/test";
import {
  completeProvisionalDiagnosis,
  openProvisionalDiagnosis,
} from "./provisional-diagnosis-test-helpers";

test("complete diagnosis flow with adult chart, multiple teeth, findings, and treatments", async ({
  page,
}) => {
  test.setTimeout(180_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await diagnosisPage.selectDentalChart("FDI Adult");
  await diagnosisPage.fillForm();
  await diagnosisPage.selectToothAndFindings("11", [
    "Bleeding From Gums",
    "Bleeding on Probing",
  ]);
  await diagnosisPage.selectToothAndFindings("12", ["Caries"]);

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  const tooth11Row = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b11\b/ });
  const tooth12Row = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b12\b/ });

  await expect(tooth11Row).toContainText(/Bleeding From Gums/i);
  await expect(tooth11Row).toContainText(/Bleeding on Probing/i);
  await expect(tooth12Row).toContainText(/Caries/i);
  await expect(diagnosisPage.nextStepButton).toBeEnabled();

  await diagnosisPage.addComment();
  await completeProvisionalDiagnosis(page, diagnosisPage, [
    { tooth: "11" },
    { tooth: "12" },
  ]);
});
