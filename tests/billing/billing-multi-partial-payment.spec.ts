import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';
import { createUniqueDraftPatient } from './billing-test-helpers';

test('Verify Multi-Installment Partial Payment to Full Settlement', async ({ page }) => {
  test.setTimeout(120000);

  const billingPage = new BillingPage(page);

  // Step 1: Create a unique patient with a DRAFT treatment plan
  const patient = await createUniqueDraftPatient(page, billingPage);

  // Step 2: Open invoice and collect 1st partial payment
  await billingPage.generateInvoiceForPatient(
    patient.patientId,
    patient.caseId
  );
  await billingPage.openCollectPayment();

  const initialBalance = await billingPage.getCurrentBalance();
  expect(initialBalance).toBeGreaterThan(2);

  const firstPayment = Math.min(400, Math.floor(initialBalance / 3));
  const afterFirstDue = initialBalance - firstPayment;

  await billingPage.enterPaymentAmount(firstPayment);
  await billingPage.selectPaymentMode('CASH');
  await billingPage.verifyRemainingBalance(afterFirstDue);
  await billingPage.savePayment();

  // Step 3: Verify PARTIALLY_PAID and Paid/Due after 1st installment
  await expect(page).toHaveURL(/\/user\/billing/);
  await billingPage.openActiveTreatmentPlans();
  await billingPage.verifyInvoiceStatus(
    patient.patientId,
    patient.caseId,
    'PARTIALLY_PAID'
  );
  await billingPage.verifyPaidAndDueAmounts(
    patient.patientName,
    firstPayment,
    afterFirstDue
  );

  // Step 4: Reopen same patient and collect 2nd partial payment
  await billingPage.generateInvoiceForPartiallyPaidPatient(
    patient.patientId,
    patient.caseId
  );
  await billingPage.openCollectPayment();

  const balanceBeforeSecond = await billingPage.getCurrentBalance();
  expect(balanceBeforeSecond).toBe(afterFirstDue);

  const secondPayment = Math.min(300, balanceBeforeSecond - 1);
  const afterSecondDue = balanceBeforeSecond - secondPayment;

  await billingPage.enterPaymentAmount(secondPayment);
  await billingPage.selectPaymentMode('CASH');
  await billingPage.verifyRemainingBalance(afterSecondDue);
  await billingPage.savePayment();

  // Step 5: Verify still PARTIALLY_PAID with cumulative Paid & updated Due
  await expect(page).toHaveURL(/\/user\/billing/);
  await billingPage.openActiveTreatmentPlans();
  await billingPage.verifyInvoiceStatus(
    patient.patientId,
    patient.caseId,
    'PARTIALLY_PAID'
  );
  await billingPage.verifyPaidAndDueAmounts(
    patient.patientName,
    firstPayment + secondPayment,
    afterSecondDue
  );

  // Step 6: Pay final remaining balance and verify ISSUED status with 0 due
  await billingPage.generateInvoiceForPartiallyPaidPatient(
    patient.patientId,
    patient.caseId
  );
  await billingPage.openCollectPayment();

  const finalBalance = await billingPage.getCurrentBalance();
  expect(finalBalance).toBe(afterSecondDue);

  await billingPage.enterPaymentAmount(finalBalance);
  await billingPage.selectPaymentMode('CASH');
  await billingPage.verifyRemainingBalance(0);
  await billingPage.savePayment();

  await expect(page).toHaveURL(/\/user\/billing/);
  await billingPage.openActiveTreatmentPlans();
  await billingPage.verifyInvoiceStatus(
    patient.patientId,
    patient.caseId,
    'ISSUED'
  );
  await billingPage.verifyPaidAndDueAmounts(
    patient.patientName,
    initialBalance,
    0
  );

});
