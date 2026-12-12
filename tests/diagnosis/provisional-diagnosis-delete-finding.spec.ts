import { test, expect } from "@playwright/test";
import { openProvisionalDiagnosis } from "./provisional-diagnosis-test-helpers";

test("delete a grouped tooth diagnosis row after selecting findings", async ({
  page,
}) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await expect(diagnosisPage.dentalChartDropdown).toContainText(
    "FDI Deciduous",
  );
  await diagnosisPage.selectToothAndFindings("55", [
    "Bleeding on Probing",
    "Bridge",
  ]);
  await diagnosisPage.selectToothAndFindings("54", [
    "Bleeding on Probing",
    "Bridge",
  ]);

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  const tooth55Row = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b55\b/ });
  const tooth54Row = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b54\b/ });

  await expect(tooth55Row).toContainText(/Bleeding on Probing/i);
  await expect(tooth55Row).toContainText(/Bridge/i);
  await expect(tooth54Row).toContainText(/Bleeding on Probing/i);
  await expect(tooth54Row).toContainText(/Bridge/i);

  await tooth55Row.getByRole("button").last().click();
  await expect(tooth55Row).toBeHidden();
  await expect(tooth54Row).toContainText(/Bleeding on Probing/i);
  await expect(tooth54Row).toContainText(/Bridge/i);

  await tooth54Row.getByRole("button").last().click();
  await expect(tooth54Row).toBeHidden();
  await expect(diagnosisTable.getByText("No data found")).toBeVisible();
  await expect(diagnosisPage.nextStepButton).toBeDisabled();
});
