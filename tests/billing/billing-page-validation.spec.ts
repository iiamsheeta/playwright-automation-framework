
import { test } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Billing Page and Table', async ({ page }) => {

    const billingPage = new BillingPage(page);

    // Navigate to Billing
    await billingPage.navigateToBilling();

    // Verify Billing page
    await billingPage.verifyBillingPageLoaded();

    // Verify Billing table and columns
    await billingPage.verifyBillingTable();

});
