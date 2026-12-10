import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';
import { ensureDraftPatient } from './billing-test-helpers';

test('Verify Payment Amount Boundary and Negative Validation', async ({ page }) => {
  test.setTimeout(120000);

  const billingPage = new BillingPage(page);

  // Step 1: Navigate to Billing and open Active Treatment Plans
  await billingPage.navigateToBilling();
  await billingPage.openActiveTreatmentPlans();

  // Step 2: Open invoice for a PARTIALLY_PAID or DRAFT patient without saving payment
  let target: { patientName: string; patientId: string; caseId: string };
  try {
    target = await billingPage.getPartiallyPaidPatient();
    await billingPage.generateInvoiceForPartiallyPaidPatient(
      target.patientId,
      target.caseId
    );
  } catch {
    target = await ensureDraftPatient(page, billingPage);
    await billingPage.generateInvoiceForPatient(
      target.patientId,
      target.caseId
    );
  }

  // Step 3: Open Collect Payment dialog
  await billingPage.openCollectPayment();

  const currentBalance = await billingPage.getCurrentBalance();
  expect(currentBalance).toBeGreaterThan(0);

  const dialog = page.getByRole('dialog');

  // Select a payment mode so only amount validation is tested
  await billingPage.selectPaymentMode('CASH');

  // Case A: Empty payment amount -> clicking Save Payment keeps dialog open / shows error
  await billingPage.amountPayingInput.fill('');
  await billingPage.amountPayingInput.blur();
  await billingPage.savePaymentButton.click();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/invoice$/);

  // Case B: Zero payment amount -> clicking Save Payment does not save/redirect
  await billingPage.enterPaymentAmount(0);
  await billingPage.amountPayingInput.blur();
  await billingPage.savePaymentButton.click();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/invoice$/);

  // Case C: Negative payment amount -> clicking Save Payment does not save/redirect
  await billingPage.enterPaymentAmount(-100);
  await billingPage.amountPayingInput.blur();
  await billingPage.savePaymentButton.click();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/invoice$/);

  // Case D: Overpayment (amount greater than Current Balance) -> does not save/redirect
  await billingPage.enterPaymentAmount(currentBalance + 500);
  await billingPage.amountPayingInput.blur();
  await billingPage.savePaymentButton.click();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/invoice$/);

  // Also verify Cancel closes the dialog cleanly without saving
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/invoice$/);

});
