import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';
import { createUniqueDraftPatient } from './billing-test-helpers';

test('Verify Billing Status and Paid/Due Amounts on Patient Billing Page', async ({ page }) => {
  test.setTimeout(120000);

  const billingPage = new BillingPage(page);
  const paymentMode = 'CASH';

  // Step 1: Create a unique patient with a DRAFT treatment plan
  const patient = await createUniqueDraftPatient(page, billingPage);

  // Step 2: Generate invoice for the DRAFT patient

  await billingPage.generateInvoiceForPatient(
    patient.patientId,
    patient.caseId
  );

  // Step 3: Open Collect Payment and calculate a partial payment
  await billingPage.openCollectPayment();

  const currentBalance = await billingPage.getCurrentBalance();

  if (currentBalance <= 1) {
    throw new Error(`Insufficient balance for partial payment: ${currentBalance}`);
  }

  const paymentAmount = Math.min(500, currentBalance - 1);
  const expectedDue = currentBalance - paymentAmount;

  // Step 4: Enter partial payment and save
  await billingPage.enterPaymentAmount(paymentAmount);
  await billingPage.selectPaymentMode(paymentMode);
  await billingPage.verifyRemainingBalance(expectedDue);
  await billingPage.savePayment();

  // Step 5: Verify redirect to Patient's Billing and check ISSUED receipt status
  await expect(page).toHaveURL(/\/user\/billing/);
  await billingPage.verifyBillingPageLoaded();

  await billingPage.verifyBillingStatusOnPatientBillingPage(
    patient.patientName,
    'ISSUED'
  );

  // Step 6: Return to Active Treatment Plans and verify PARTIALLY_PAID status plus Paid & Due amounts
  await billingPage.openActiveTreatmentPlans();

  await billingPage.verifyBillingStatusOnPatientBillingPage(
    patient.patientName,
    'PARTIALLY_PAID'
  );

  await billingPage.verifyPaidAndDueAmounts(
    patient.patientName,
    paymentAmount,
    expectedDue
  );

});
