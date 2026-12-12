import { test, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";

test("dismiss clinical findings dialog without saving a finding", async ({ page }) => {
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

  await diagnosisPage.safeClick(diagnosisPage.tooth("55"));
  await expect(diagnosisPage.dialog).toBeVisible();

  await diagnosisPage.dialogCloseBtn.click();
  await expect(diagnosisPage.dialog).toBeHidden();

  await diagnosisPage.safeClick(diagnosisPage.tooth("55"));
  await expect(diagnosisPage.dialog).toBeVisible();
});
