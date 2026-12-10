
import { test } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Billing Date Filter Options', async ({ page }) => {

    const billingPage = new BillingPage(page);

    await billingPage.navigateToBilling();

    await billingPage.verifyBillingPageLoaded();

    // Verify default date filter
    await billingPage.verifyDateFilterSelected('Today');

    // Verify Today
    await billingPage.openDateFilter();

    await billingPage.selectDateFilter('Today');
    await billingPage.verifyDateFilterSelected('Today');

    await billingPage.openDateFilter();

    await billingPage.selectDateFilter('This Week');
    await billingPage.verifyDateFilterSelected('This Week');

    await billingPage.openDateFilter();

    await billingPage.selectDateFilter('This Month');
    await billingPage.verifyDateFilterSelected('This Month');

    // Verify Custom option opens custom date selection
    await billingPage.openDateFilter();
    await billingPage.selectDateFilter('Custom');
    await billingPage.verifyDateFilterSelected('Custom');

});
