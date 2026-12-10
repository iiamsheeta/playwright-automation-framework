import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Patient Invoice Action Menu Options', async ({ page }) => {

  const billingPage = new BillingPage(page);

  // Step 1: Navigate to Billing
  await billingPage.navigateToBilling();
  await billingPage.verifyBillingPageLoaded();

  const rows = page.locator('table tbody tr');
  await expect(rows.first()).toBeVisible();

  const findUniquePatient = async () => {
    const dataRows = page.locator('table tbody tr').filter({
      has: page.locator('td.mat-column-patientName')
    });
    const rowCount = await dataRows.count();
    const nameCounts = new Map<string, number>();

    for (let i = 0; i < rowCount; i++) {
      const name = (
        await dataRows.nth(i).locator('.mat-column-patientName').innerText()
      ).trim();
      nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
    }

    for (const [name, count] of nameCounts.entries()) {
      if (count === 1 && name) {
        return name;
      }
    }

    return '';
  };

  let uniquePatientName = await findUniquePatient();

  if (!uniquePatientName) {
    const filterTrigger = page
      .locator('button.mat-mdc-menu-trigger')
      .filter({ hasText: /Today|This Week|This Month|Custom/i })
      .first();
    await filterTrigger.click();
    await billingPage.selectDateFilter('This Month');
    await expect(
      page.locator('table tbody tr td.mat-column-patientName').first()
    ).toBeVisible();

    uniquePatientName = await findUniquePatient();
  }

  expect(
    uniquePatientName,
    'Expected at least one unique patient row in the Billing table'
  ).not.toBe('');

  // Step 3: Open patient invoice actions menu and verify expected items
  await billingPage.openPatientInvoiceActions(uniquePatientName);

  const menu = page.locator('[role="menu"]');

  await expect(
    menu.getByRole('menuitem', { name: 'View Invoice', exact: true })
  ).toBeVisible();

  await expect(
    menu.getByRole('menuitem', { name: 'Download', exact: true })
  ).toBeVisible();

});
