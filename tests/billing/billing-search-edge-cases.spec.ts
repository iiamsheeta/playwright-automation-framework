import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Billing Search Edge Cases and Empty State', async ({ page }) => {

  const billingPage = new BillingPage(page);

  // Step 1: Navigate to Billing
  await billingPage.navigateToBilling();
  await billingPage.verifyBillingPageLoaded();

  // Ensure the table has data rows (switch to This Month if Today is empty)
  const hasDataRows =
    (await page.locator('table tbody tr td.mat-column-patientName').count()) > 0;

  if (!hasDataRows) {
    const filterTrigger = page
      .locator('button.mat-mdc-menu-trigger')
      .filter({ hasText: /Today|This Week|This Month|Custom/i })
      .first();
    await filterTrigger.click();
    await billingPage.selectDateFilter('This Month');
    await expect(
      page.locator('table tbody tr td.mat-column-patientName').first()
    ).toBeVisible();
  }

  const dataRows = page.locator('table tbody tr').filter({
    has: page.locator('td.mat-column-patientName')
  });
  const initialCount = await dataRows.count();
  expect(initialCount).toBeGreaterThan(0);

  // Capture a real invoice's Invoice Number, Patient ID, and Patient Name
  const firstRow = dataRows.first();
  const invoiceNumber = (
    await firstRow.locator('td').nth(0).innerText()
  ).trim();
  const patientId = (
    await firstRow.locator('td').nth(1).innerText()
  ).trim();
  const patientName = (
    await firstRow.locator('.mat-column-patientName').innerText()
  ).trim();

  // Step 2: Search for a non-existent patient and verify empty state
  await expect(billingPage.searchField).toBeVisible();
  await billingPage.searchField.fill('NonExistentPatientXYZ999');
  await billingPage.searchField.press('Enter');

  await expect(
    page.getByText('No data found', { exact: true })
  ).toBeVisible();

  // Step 3: Clear search and verify rows are restored
  await billingPage.searchField.fill('');
  await billingPage.searchField.press('Enter');
  await expect(dataRows.first()).toBeVisible();
  await expect(dataRows).toHaveCount(initialCount);

  // Step 4: Search by Invoice Number
  await billingPage.searchField.fill(invoiceNumber);
  await billingPage.searchField.press('Enter');
  await expect(
    dataRows.filter({ hasText: invoiceNumber }).first()
  ).toBeVisible();

  // Step 5: Search by Patient ID
  await billingPage.searchField.fill(patientId);
  await billingPage.searchField.press('Enter');
  await expect(
    dataRows.filter({ hasText: patientId }).first()
  ).toBeVisible();

  // Step 6: Search by partial Patient Name
  const partialName = patientName.split(' ')[0];
  await billingPage.searchField.fill(partialName);
  await billingPage.searchField.press('Enter');
  await expect(
    dataRows.filter({ hasText: partialName }).first()
  ).toBeVisible();

});
