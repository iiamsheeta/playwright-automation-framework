import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';

test('Verify Generate Button Is Disabled for ISSUED Treatment Plans', async ({ page }) => {

  const billingPage = new BillingPage(page);

  // Step 1: Navigate to Billing and open Active Treatment Plans
  await billingPage.navigateToBilling();
  await billingPage.openActiveTreatmentPlans();

  const table = billingPage.activeTreatmentPlansTable;
  const rows = table.locator('tbody tr');
  await expect(rows.first()).toBeVisible();

  const statusHeader = table.getByRole('columnheader', {
    name: 'Invoice Status',
    exact: true
  });

  const statusIndex = await statusHeader.evaluate(
    element => Array.from(element.parentElement!.children).indexOf(element)
  );

  // Step 2: Find an ISSUED treatment plan row
  let issuedRow = null;
  const rowCount = await rows.count();

  for (let i = 0; i < rowCount; i++) {
    const row = rows.nth(i);
    const statusText = (
      await row.locator('td').nth(statusIndex).innerText()
    ).trim();

    if (statusText === 'ISSUED') {
      issuedRow = row;
      break;
    }
  }

  expect(issuedRow, 'Expected at least one ISSUED treatment plan row').not.toBeNull();

  // Step 3: Verify Generate button is visible but disabled
  const generateButton = issuedRow!.getByRole('button', {
    name: 'Generate',
    exact: true
  });

  await expect(generateButton).toBeVisible();
  await expect(generateButton).toBeDisabled();

});
