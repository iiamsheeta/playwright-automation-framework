import { test, expect } from "@playwright/test";
import {
  completeDiagnosisFromTreatmentPlanning,
  startTreatmentPlanning,
} from "./treatment-plan-test-helpers";

test("schedule treatment for a future date and complete the diagnosis", async ({
  page,
}) => {
  test.setTimeout(180_000);

  const { appointmentPage, caseId, treatmentPage } =
    await startTreatmentPlanning(page, { addComment: true });
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("55");
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)");

  const panel = page.getByRole("tabpanel", { name: /treatment planning/i });
  const todayButton = panel.getByRole("button", { name: "Today", exact: true });
  const laterButton = panel.getByRole("button", { name: "Later", exact: true });
  const calendarButton = panel
    .locator("button")
    .filter({ hasText: "calendar_today" });

  // A newly added treatment step should start scheduled for Today.
  await expect(todayButton).toBeVisible();
  await expect(laterButton).toBeVisible();
  await expect(calendarButton).toBeDisabled();

  await laterButton.click();
  await expect(calendarButton).toBeEnabled();
  await calendarButton.click();

  const calendarDialog = page.getByRole("dialog");
  await expect(calendarDialog).toBeVisible();
  const tomorrowLabel = await page.evaluate(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(tomorrow);
  });
  const tomorrowButton = calendarDialog.getByRole("button", {
    name: tomorrowLabel,
    exact: true,
  });
  await expect(tomorrowButton).toBeVisible();
  await expect(tomorrowButton).toBeEnabled();
  await tomorrowButton.click();
  await expect(calendarDialog).toBeHidden();
  await expect(calendarButton).toBeEnabled();

  await treatmentPage.goToNextStep();
  await completeDiagnosisFromTreatmentPlanning(page);

  // Saving a diagnosis scheduled for Later should create a tentative appointment.
  await page.goto("/user/appointment");
  await page.locator("table tbody tr").first().waitFor({ state: "visible" });
  await appointmentPage.selectMenuOption("Today", "Custom");
  await appointmentPage.selectMenuOption("By Status", "Tentative");

  const tentativeAppointment = page
    .locator("table tbody tr")
    .filter({ hasText: caseId! });
  await expect(tentativeAppointment).toBeVisible();
  await expect(tentativeAppointment).toContainText(/Tentative/i);
});
