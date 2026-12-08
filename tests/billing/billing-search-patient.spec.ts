
import { test } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Search Patient in Billing Page', async ({ page }) => {

    const billingPage = new BillingPage(page);

    // Navigate to Billing
    await billingPage.navigateToBilling();

    // Verify Billing page
    await billingPage.verifyBillingPageLoaded();

    // Search patient
    await billingPage.searchPatient('Amit Patel');

});
