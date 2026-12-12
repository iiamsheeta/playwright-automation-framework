import { test, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";
import { TreatmentPlanPage } from "../../pages/treatment-plan/TreatmentPlanPage";
import { PrescriptionPage } from "../../pages/prescription/PrescriptionPage";
import { SignaturePage } from "../../pages/signature/SignaturePage";

test("complete diagnosis flow with adult chart, multiple teeth, findings, and treatments", async ({
  page,
}) => {
  test.setTimeout(180_000);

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
  await diagnosisPage.goToNextStep();

  await treatmentPage.verifyPageLoaded();
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("11");
  await treatmentPage.selectFirstAvailableProcedure();

  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("12", 1);
  await treatmentPage.selectFirstAvailableProcedure(1);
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
