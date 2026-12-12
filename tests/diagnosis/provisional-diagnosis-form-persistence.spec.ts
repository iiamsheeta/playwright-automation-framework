import { test, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";
import { TreatmentPlanPage } from "../../pages/treatment-plan/TreatmentPlanPage";

test("diagnosis form values persist after navigating back", async ({ page }) => {
  test.setTimeout(120_000);

  const appointmentPage = new AppointmentPage(page);
  const patientPage = new PatientPage(page);
  const diagnosisPage = new ProvisionalDiagnosisPage(page);
  const treatmentPage = new TreatmentPlanPage(page);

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
  await diagnosisPage.addComment();
  await diagnosisPage.goToNextStep();
  await treatmentPage.verifyPageLoaded();

  await page.getByRole("tab", { name: /Provisional Diagnosis/i }).click();
  await diagnosisPage.verifyPageLoaded();

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  const toothFindingRow = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b55\b/ })
    .filter({ hasText: /Bleeding From Gums/i });

  await expect(toothFindingRow).toBeVisible();
  await expect(diagnosisPage.chiefComplaint).toHaveValue(
    "Patient has tooth pain",
  );
  await expect(diagnosisPage.extraOralFinding).toHaveValue(
    "Swelling near gum",
  );
  await expect(diagnosisPage.pastMedicalHistory).toHaveValue(
    "No major history",
  );
  await expect(diagnosisPage.additionalComment).toHaveValue(
    "Initial diagnosis recorded",
  );
});
