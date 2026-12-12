import { test, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";
import { TreatmentPlanPage } from "../../pages/treatment-plan/TreatmentPlanPage";
import { PrescriptionPage } from "../../pages/prescription/PrescriptionPage";
import { SignaturePage } from "../../pages/signature/SignaturePage";

test("select multiple clinical findings for one tooth", async ({ page }) => {
  test.setTimeout(120_000);

  const appointmentPage = new AppointmentPage(page);
  const patientPage = new PatientPage(page);
  const diagnosisPage = new ProvisionalDiagnosisPage(page);
  const treatmentPage = new TreatmentPlanPage(page);
  const prescriptionPage = new PrescriptionPage(page);
  const signaturePage = new SignaturePage(page);

  await page.goto("/user/appointment");

  const hasConfirmedAppointment =
    await appointmentPage.hasGreenConfirmedAppointment();

  if (!hasConfirmedAppointment) {
    await patientPage.navigateToPatientModule();
    await appointmentPage.openCreateAppointment();
    await appointmentPage.fillAppointmentForm();
    await appointmentPage.saveAppointment();
  }

  await page.goto("/user/appointment");
  await appointmentPage.openProvisionalDiagnosisFlow();
  await diagnosisPage.verifyPageLoaded();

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
  await diagnosisPage.goToNextStep();

  await treatmentPage.verifyPageLoaded();
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("55");
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)");
  await treatmentPage.goToNextStep();

  await prescriptionPage.verifyPageLoaded();
  await prescriptionPage.addMedicine();
  await prescriptionPage.goToNextStep();

  await signaturePage.verifyPageLoaded();
  await signaturePage.openSignaturePad();
  await signaturePage.drawSignature();
  await signaturePage.submitSignature();
  await signaturePage.saveDiagnosis();
});
