
import { test } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Patient Invoice Details', async ({ page }) => {

    const billingPage = new BillingPage(page);

    // Navigate to Billing
    await billingPage.navigateToBilling();

    // Verify Billing Page
    await billingPage.verifyBillingPageLoaded();

    // Generate a new invoice using existing workflow
    await billingPage.createBilling();

    // Capture patient and treatment information
    // and complete payment
    await billingPage.completePayment();

    // Open the newly generated invoice
    await billingPage.openInvoiceDialog();

    // Verify all invoice details dynamically
    await billingPage.verifyInvoiceDetails();

    // Close Invoice Dialog
    await billingPage.closeInvoiceDialog();

});
