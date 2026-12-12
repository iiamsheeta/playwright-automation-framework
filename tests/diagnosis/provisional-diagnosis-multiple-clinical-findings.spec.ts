import { test, expect } from "@playwright/test";
import {
  completeProvisionalDiagnosis,
  openProvisionalDiagnosis,
} from "./provisional-diagnosis-test-helpers";

test("select multiple clinical findings for one tooth", async ({ page }) => {
  test.setTimeout(120_000);

  const { diagnosisPage } = await openProvisionalDiagnosis(page);

  await diagnosisPage.fillForm();
  await diagnosisPage.safeClick(diagnosisPage.tooth("55"));
  await expect(diagnosisPage.dialog).toBeVisible();

  const findingsDropdown = diagnosisPage.dialog.getByRole("combobox", {
    name: /Clinical Findings/i,
  });
  await findingsDropdown.click();

  const bleedingFromGums = diagnosisPage.findingCheckbox("Bleeding From Gums");
  const bleedingOnProbing = diagnosisPage.findingCheckbox("Bleeding on Probing");

  await expect(bleedingFromGums).toBeVisible();
  await expect(bleedingOnProbing).toBeVisible();
  await bleedingFromGums.check({ force: true });
  if (!(await bleedingFromGums.isVisible().catch(() => false))) {
    await findingsDropdown.click();
  }
  await expect(bleedingFromGums).toBeChecked();

  await bleedingOnProbing.check({ force: true });
  if (!(await bleedingOnProbing.isVisible().catch(() => false))) {
    await findingsDropdown.click();
  }
  await expect(bleedingFromGums).toBeChecked();
  await expect(bleedingOnProbing).toBeChecked();

  await diagnosisPage.dialogSubmitBtn.click();
  await expect(diagnosisPage.dialog).toBeHidden();

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  const toothRow = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b55\b/ });

  await expect(toothRow).toContainText(/Bleeding From Gums/i);
  await expect(toothRow).toContainText(/Bleeding on Probing/i);
  await expect(diagnosisPage.nextStepButton).toBeEnabled();

  await diagnosisPage.addComment();
  await completeProvisionalDiagnosis(page, diagnosisPage);
});
