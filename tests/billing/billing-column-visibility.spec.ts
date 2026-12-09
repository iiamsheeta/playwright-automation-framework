
import { test, expect } from '@playwright/test';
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

    // Verify Patient Name column is initially visible
    await billingPage.verifyTableColumnVisibility(
        'mat-column-patientName',
        true
    );

    // Hide Patient Name column
    await billingPage.getColumnCheckbox('Patient Name').uncheck();

    // Click the overlay backdrop to close dropdown
    await page.locator('.cdk-overlay-backdrop').click();

    // Verify Patient Name column disappears
    await billingPage.verifyTableColumnVisibility(
        'mat-column-patientName',
        false
    );

    // Reopen dropdown and verify checkbox is unchecked
    await billingPage.openColumnVisibilityMenu();

    await billingPage.verifyColumnCheckbox(
        'Patient Name',
        false
    );

    // Show Patient Name column again
    await billingPage.getColumnCheckbox('Patient Name').check();

    // Click the overlay backdrop to close dropdown
    await page.locator('.cdk-overlay-backdrop').click();

    // Verify Patient Name column reappears
    await billingPage.verifyTableColumnVisibility(
        'mat-column-patientName',
        true
    );

    // Reopen dropdown and verify checkbox is checked
    await billingPage.openColumnVisibilityMenu();

    await billingPage.verifyColumnCheckbox(
        'Patient Name',
        true
    );

});
