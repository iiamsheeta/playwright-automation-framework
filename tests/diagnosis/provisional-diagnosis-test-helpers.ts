import { Page, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";
import { TreatmentPlanPage } from "../../pages/treatment-plan/TreatmentPlanPage";
import { completeDiagnosisFromTreatmentPlanning } from "../treatment-plan/treatment-plan-test-helpers";

export interface DiagnosisFlowPages {
  appointmentPage: AppointmentPage;
  diagnosisPage: ProvisionalDiagnosisPage;
  caseId: string;
}

export interface DiagnosisTreatmentStep {
  tooth: string;
  procedure?: string;
}

/** Opens the existing confirmed appointment's provisional diagnosis, creating an
 * appointment only when the workspace has no green confirmed appointment.
 */
export async function openProvisionalDiagnosis(
  page: Page,
): Promise<DiagnosisFlowPages> {
  const appointmentPage = new AppointmentPage(page);
  const patientPage = new PatientPage(page);
  const diagnosisPage = new ProvisionalDiagnosisPage(page);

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

  return { appointmentPage, diagnosisPage, caseId: caseId! };
}

/** Completes the treatment, medicine, signature, and save steps after diagnosis
 * findings have been entered. Pass an empty step list to continue without adding
 * treatment procedures.
 */
export async function completeProvisionalDiagnosis(
  page: Page,
  diagnosisPage: ProvisionalDiagnosisPage,
  treatmentSteps: DiagnosisTreatmentStep[] = [
    { tooth: "55", procedure: "Pulpotomy (Baby Tooth)" },
  ],
) {
  const treatmentPage = new TreatmentPlanPage(page);

  await diagnosisPage.goToNextStep();
  await treatmentPage.verifyPageLoaded();

  for (const [index, step] of treatmentSteps.entries()) {
    await treatmentPage.clickAddTreatmentStep();
    await treatmentPage.selectTooth(step.tooth, index);
    if (step.procedure) {
      await treatmentPage.selectProcedure(step.procedure, index);
    } else {
      await treatmentPage.selectFirstAvailableProcedure(index);
    }
  }

  await treatmentPage.goToNextStep();
  await completeDiagnosisFromTreatmentPlanning(page);
}
