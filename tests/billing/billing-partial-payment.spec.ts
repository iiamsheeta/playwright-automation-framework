
import { test } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Billing Partial Payment Flow', async ({ page }) => {

    const billingPage = new BillingPage(page);
    const paymentMode = 'CASH';

    // Step 1: Navigate to Patient's Billing
    await billingPage.navigateToBilling();

    // Step 2: Open Active Treatment Plans
    await billingPage.openActiveTreatmentPlans();

    // Step 3: Dynamically find a DRAFT patient

    const patient = await billingPage.getDraftPatient();

    console.log(`Selected DRAFT patient: ${patient.patientName}`);

    await billingPage.generateInvoiceForPatient(
        patient.patientId,
        patient.caseId
    );


    // Step 5: Open Collect Payment
    await billingPage.openCollectPayment();

    // Step 6: Capture current balance dynamically
    const currentBalance =
        await billingPage.getCurrentBalance();

    if (currentBalance <= 1) {
        throw new Error(
            `Insufficient balance for partial payment: ${currentBalance}`
        );
    }

    // Step 7: Calculate genuine partial payment
    const paymentAmount = Math.min(1000, currentBalance - 1);
    const expectedRemaining = currentBalance - paymentAmount;

    console.log(`Current Balance: ${currentBalance}`);
    console.log(`Paying Now: ${paymentAmount}`);
    console.log(`Expected Remaining: ${expectedRemaining}`);

    // Step 8: Enter payment amount
    await billingPage.enterPaymentAmount(paymentAmount);

    // Step 9: Select payment mode
    await billingPage.selectPaymentMode(paymentMode);

    // Step 10: Verify remaining balance
    await billingPage.verifyRemainingBalance(expectedRemaining);

    // Step 11: Save payment
    await billingPage.savePayment();

    // Step 12: Return to Active Treatment Plans
    await billingPage.openActiveTreatmentPlans();

    // Step 13: Verify PARTIALLY_PAID status
    await billingPage.verifyPartialPaymentStatus(
        patient.patientId,
        patient.caseId
    );

    console.log('Partial Payment Flow completed successfully.');

});
