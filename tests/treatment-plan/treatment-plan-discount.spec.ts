import { test, expect } from "@playwright/test";
import { startTreatmentPlanning } from "./treatment-plan-test-helpers";

test("apply percentage and fixed amount discounts to a treatment step", async ({
  page,
}) => {
  test.setTimeout(120_000);

  const { treatmentPage } = await startTreatmentPlanning(page);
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

  // Verify percentage discount calculation and displayed net total.
  await treatmentPage.selectDiscountType("%");
  await discountInput.fill("10");
  const percentageNet = base - Math.round((base * 10) / 100);
  await expect(netTotalInput).toHaveValue(String(percentageNet));

  // Switch to a fixed currency discount and verify the recalculated total.
  await treatmentPage.selectDiscountType("₹");
  await discountInput.fill("100");
  const fixedNet = base - 100;
  await expect(netTotalInput).toHaveValue(String(fixedNet));
  await expect(treatmentPage.nextStepButton).toBeEnabled();
});
