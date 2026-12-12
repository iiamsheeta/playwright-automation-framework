import { test, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";

test("clinical finding for a tooth enables the next diagnosis step", async ({ page }) => {
  test.setTimeout(120_000);

  const appointmentPage = new AppointmentPage(page);
  const patientPage = new PatientPage(page);
  const diagnosisPage = new ProvisionalDiagnosisPage(page);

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

  await expect(diagnosisPage.nextStepButton).toBeDisabled();

  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");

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
  await expect(diagnosisPage.nextStepButton).toBeEnabled();
});
