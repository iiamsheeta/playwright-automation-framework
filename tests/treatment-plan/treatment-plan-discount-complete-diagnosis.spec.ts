import { test, expect } from "@playwright/test";
import {
  completeDiagnosisFromTreatmentPlanning,
  startTreatmentPlanning,
} from "./treatment-plan-test-helpers";

test("complete diagnosis with a percentage discount applied", async ({
  page,
}) => {
  test.setTimeout(180_000);

  const { treatmentPage } = await startTreatmentPlanning(page, {
    addComment: true,
  });
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth("55");
  await treatmentPage.selectProcedure("Pulpotomy (Baby Tooth)");

  const panel = page.getByRole("tabpanel", { name: /treatment planning/i });
  const baseInput = panel
    .getByText("Base", { exact: true })
    .first()
    .locator("..")
    .getByRole("spinbutton");
  const discountInput = await treatmentPage.getDiscountInput();
  const netTotalInput = await treatmentPage.getNetTotalInput();
  const base = Number(await baseInput.inputValue());
  expect(base).toBeGreaterThan(0);

  await treatmentPage.selectDiscountType("%");
  await discountInput.fill("10");
  const expectedNetTotal = base - Math.round((base * 10) / 100);
  await expect(netTotalInput).toHaveValue(String(expectedNetTotal));
  await expect(treatmentPage.nextStepButton).toBeEnabled();
  await treatmentPage.goToNextStep();

  await completeDiagnosisFromTreatmentPlanning(page);
});
