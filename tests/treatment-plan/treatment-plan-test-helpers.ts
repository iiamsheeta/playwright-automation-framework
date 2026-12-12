import { Page, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";
import { TreatmentPlanPage } from "../../pages/treatment-plan/TreatmentPlanPage";
import { PrescriptionPage } from "../../pages/prescription/PrescriptionPage";
import { SignaturePage } from "../../pages/signature/SignaturePage";

export interface DiagnosisTooth {
  tooth: string;
  findings: string[];
}

interface StartTreatmentPlanningOptions {
  diagnoses?: DiagnosisTooth[];
  addComment?: boolean;
}

export async function startTreatmentPlanning(
  page: Page,
  {
    diagnoses = [{ tooth: "55", findings: ["Bleeding From Gums"] }],
    addComment = false,
  }: StartTreatmentPlanningOptions = {},
) {
  const appointmentPage = new AppointmentPage(page);
  const patientPage = new PatientPage(page);
  const diagnosisPage = new ProvisionalDiagnosisPage(page);
  const treatmentPage = new TreatmentPlanPage(page);

  await page.goto("/user/appointment");
  if (!(await appointmentPage.hasGreenConfirmedAppointment())) {
    await patientPage.navigateToPatientModule();
    await appointmentPage.openCreateAppointment();
    await appointmentPage.fillAppointmentForm();
    await appointmentPage.saveAppointment();
  }

  await page.goto("/user/appointment");
  await appointmentPage.openProvisionalDiagnosisFlow();
  await diagnosisPage.verifyPageLoaded();

  const caseIdText = await page
    .getByText("Case ID:", { exact: true })
    .locator("..")
    .innerText();
  const caseId = caseIdText.match(/\b\d+\b/)?.[0];
  expect(caseId, "diagnosis case ID should be displayed").toBeTruthy();

  await diagnosisPage.fillForm();
  for (const diagnosis of diagnoses) {
    await diagnosisPage.selectToothAndFindings(
      diagnosis.tooth,
      diagnosis.findings,
    );
  }
  if (addComment) await diagnosisPage.addComment();
  await diagnosisPage.goToNextStep();
  await treatmentPage.verifyPageLoaded();

  return { appointmentPage, diagnosisPage, treatmentPage, caseId: caseId! };
}

export async function completeDiagnosisFromTreatmentPlanning(page: Page) {
  const prescriptionPage = new PrescriptionPage(page);
  const signaturePage = new SignaturePage(page);

  await prescriptionPage.verifyPageLoaded();
  await prescriptionPage.addMedicine();
  await prescriptionPage.goToNextStep();

  await signaturePage.verifyPageLoaded();
  await signaturePage.openSignaturePad();
  await signaturePage.drawSignature();
  await signaturePage.submitSignature();
  await signaturePage.saveDiagnosis();
}
