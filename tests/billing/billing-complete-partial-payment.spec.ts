
import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Complete Partial Payment Flow', async ({ page }) => {

    const billingPage = new BillingPage(page);
    const paymentMode = 'CASH';

    // Step 1: Navigate to Billing
    await billingPage.navigateToBilling();

    // Step 2: Open Active Treatment Plans
    await billingPage.openActiveTreatmentPlans();

    // Step 3: Find a PARTIALLY_PAID patient dynamically
    const patient = await billingPage.getPartiallyPaidPatient();

    console.log(`Selected patient: ${patient.patientName}`);

    await billingPage.generateInvoiceForPartiallyPaidPatient(
        patient.patientId,
        patient.caseId
    );

    // Step 5: Open Collect Payment
    await billingPage.openCollectPayment();

    // Step 6: Capture remaining balance
    const remainingBalance = await billingPage.getCurrentBalance();

    expect(
        remainingBalance,
        'Remaining balance should be greater than zero'
    ).toBeGreaterThan(0);

    console.log(`Remaining Balance: ${remainingBalance}`);

    // Step 7: Enter the complete remaining balance
    await billingPage.enterPaymentAmount(remainingBalance);

    // Step 8: Select payment mode
    await billingPage.selectPaymentMode(paymentMode);

    // Step 9: Verify remaining balance becomes zero
    await billingPage.verifyRemainingBalance(0);

    // Step 10: Save payment
    await billingPage.savePayment();

    // Step 11: Return to Active Treatment Plans
    await billingPage.openActiveTreatmentPlans();

    // Step 12: Verify status changes to ISSUED
    await billingPage.verifyInvoiceStatus(
        patient.patientId,
        patient.caseId,
        'ISSUED'
    );

    console.log('Complete Partial Payment Flow completed successfully.');
});
