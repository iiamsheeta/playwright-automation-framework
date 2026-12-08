
import { test } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Billing Column Visibility Options', async ({ page }) => {

    const billingPage = new BillingPage(page);

    await billingPage.navigateToBilling();

    await billingPage.verifyBillingPageLoaded();

    // Open Show / Hide Column
    await billingPage.openColumnVisibilityMenu();

    // Verify default column selections
    await billingPage.verifyColumnCheckbox('Invoice Number', true);
    await billingPage.verifyColumnCheckbox('Patient Id', true);
    await billingPage.verifyColumnCheckbox('Case Id', true);
    await billingPage.verifyColumnCheckbox('Patient Name', true);
    await billingPage.verifyColumnCheckbox('Step', true);
    await billingPage.verifyColumnCheckbox('Payment', false);
    await billingPage.verifyColumnCheckbox('Created By', true);
    await billingPage.verifyColumnCheckbox('Total Amount', true);
    await billingPage.verifyColumnCheckbox('Status', true);
    await billingPage.verifyColumnCheckbox('Payment Date', true);
    await billingPage.verifyColumnCheckbox('Action', true);

});
