import { test, expect } from "@playwright/test";
import { AppointmentPage } from "../../pages/appointment/AppointmentPage";
import { PatientPage } from "../../pages/patient/PatientPage";
import { ProvisionalDiagnosisPage } from "../../pages/provisional diagnosis/ProvisionalDiagnosisPage";

test("canceling a dental chart change preserves diagnosis data", async ({ page }) => {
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

  await diagnosisPage.selectToothAndFinding("55", "Bleeding From Gums");

  await diagnosisPage.dentalChartDropdown.click();
  await page
    .locator(".cdk-overlay-pane")
    .getByRole("option", { name: "FDI Adult", exact: true })
    .click();

  const confirmationHeading = page.getByRole("heading", {
    name: "Change Dental Chart?",
  });
  await expect(confirmationHeading).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(confirmationHeading).toBeHidden();

  await expect(diagnosisPage.dentalChartDropdown).toContainText(
    "FDI Deciduous",
  );

  const diagnosisTable = page
    .getByRole("table")
    .filter({
      has: page.getByRole("columnheader", { name: /Clinical Findings/i }),
    });
  const toothRow = diagnosisTable
    .getByRole("row")
    .filter({ hasText: /\b55\b/ });

  await expect(toothRow).toContainText(/Bleeding From Gums/i);
});
