import { test } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";
import { TreatmentPlanPage } from "../../pages/treatment-plan/TreatmentPlanPage";
import { PrescriptionPage } from "../../pages/prescription/PrescriptionPage";
import { SignaturePage } from "../../pages/signature/SignaturePage";

test("complete the full patient flow with multiple diagnosis teeth", async ({ page }) => {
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
  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");
  await diagnosisPage.selectToothAndFinding("54", "Bleeding From Gums");
  await diagnosisPage.addComment();
  await diagnosisPage.goToNextStep();

  await treatmentPage.verifyPageLoaded();
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("55");
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)");

  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("54", 1);
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)", 1);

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
