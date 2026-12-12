import { test, expect } from "@playwright/test";
import { PrescriptionPage } from "../../pages/prescription/PrescriptionPage";
import { startTreatmentPlanning } from "./treatment-plan-test-helpers";

test("add treatment steps for multiple diagnosed teeth", async ({ page }) => {
  test.setTimeout(120_000);

  const { treatmentPage } = await startTreatmentPlanning(page, {
    diagnoses: [
      { tooth: "55", findings: ["Bleeding From Gums"] },
      { tooth: "54", findings: ["Bleeding From Gums"] },
    ],
  });
  const prescriptionPage = new PrescriptionPage(page);
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("55", 0);
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)", 0);

  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("54", 1);
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)", 1);

  const treatmentPanel = page.getByRole("tabpanel", {
    name: /Treatment Planning/i,
  });
  const treatmentFields = treatmentPanel.getByRole("combobox");

  await expect(treatmentFields.nth(0)).toHaveValue("55");
  await expect(treatmentFields.nth(1)).toHaveValue("Pulpotomy (Baby Tooth)");
  await expect(treatmentFields.nth(3)).toHaveValue("54");
  await expect(treatmentFields.nth(4)).toHaveValue("Pulpotomy (Baby Tooth)");
  await expect(treatmentPage.nextStepButton).toBeEnabled();

  await treatmentPage.goToNextStep();
  await prescriptionPage.verifyPageLoaded();
});
