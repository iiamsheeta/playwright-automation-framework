import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';
import { createUniqueDraftPatient } from './billing-test-helpers';

test('Verify Payments Can Be Created With Every Available Payment Mode', async ({ page }) => {
  test.setTimeout(120000);

  const billingPage = new BillingPage(page);
  await billingPage.navigateToBilling();
  await billingPage.openActiveTreatmentPlans();

  const patient = await createUniqueDraftPatient(page, billingPage);
  await billingPage.generateInvoiceForPatient(patient.patientId, patient.caseId);
  await billingPage.openCollectPayment();

  const verifyTotals = async (expectedPaid: number, expectedDue: number) => {
    const table = billingPage.activeTreatmentPlansTable;
    const rows = table.locator('tbody tr');
    let patientRow = rows.first();
    let foundPatient = false;

    for (let rowIndex = 0; rowIndex < await rows.count(); rowIndex++) {
      const row = rows.nth(rowIndex);
      const cells = row.locator('td');
      if (
        (await cells.nth(0).innerText()).trim() === patient.patientId &&
        (await cells.nth(1).innerText()).trim() === patient.caseId
      ) {
        patientRow = row;
        foundPatient = true;
        break;
      }
    }

    expect(foundPatient, 'Expected the test patient in Active Treatment Plans').toBe(true);

    const amountAt = async (headerName: string) => {
      const header = table.getByRole('columnheader', { name: headerName, exact: true });
      const columnIndex = await header.evaluate((element) =>
        Array.from(element.parentElement!.children).indexOf(element)
      );
      const value = await patientRow.locator('td').nth(columnIndex).innerText();
      return Number(value.replace(/[^\d.-]/g, ''));
    };

    expect(await amountAt('Paid')).toBe(expectedPaid);
    expect(await amountAt('Due')).toBe(expectedDue);
  };

  // Read the modes supported by this environment instead of assuming a fixed list.
  await billingPage.paymentModeDropdown.click();
  const options = page.getByRole('option');
  const availableModes = (await options.allInnerTexts())
    .map((mode) => mode.trim())
    .filter(Boolean);
  await expect(options.first()).toBeVisible();

  expect(availableModes.length, 'Expected payment mode options').toBeGreaterThan(0);
  const initialBalance = await billingPage.getCurrentBalance();
  expect(
    initialBalance,
    'Invoice balance must allow at least one positive payment per available mode'
  ).toBeGreaterThanOrEqual(availableModes.length);

  let currentBalance = initialBalance;
  let totalPaid = 0;

  for (let index = 0; index < availableModes.length; index++) {
    const mode = availableModes[index];
    const isFinalMode = index === availableModes.length - 1;

    if (index === 0) {
      // The options menu is already open from discovering the available modes.
      await page.getByRole('option', { name: mode, exact: true }).click();
    } else {
      await billingPage.selectPaymentMode(mode);
    }

    await expect(billingPage.paymentModeDropdown).toContainText(mode);

    // Leave a positive balance for each remaining mode; settle with the final one.
    const remainingModeCount = availableModes.length - index;
    const paymentAmount = isFinalMode
      ? currentBalance
      : Math.max(1, Math.floor(currentBalance / remainingModeCount));
    const expectedBalance = currentBalance - paymentAmount;

    await billingPage.enterPaymentAmount(paymentAmount);
    await billingPage.verifyRemainingBalance(expectedBalance);
    await billingPage.savePayment();

    totalPaid += paymentAmount;
    currentBalance = expectedBalance;

    await expect(page).toHaveURL(/\/user\/billing/);
    await billingPage.openActiveTreatmentPlans();
    await billingPage.verifyInvoiceStatus(
      patient.patientId,
      patient.caseId,
      isFinalMode ? 'ISSUED' : 'PARTIALLY_PAID'
    );
    await verifyTotals(totalPaid, currentBalance);

    if (!isFinalMode) {
      await billingPage.generateInvoiceForPartiallyPaidPatient(
        patient.patientId,
        patient.caseId
      );
      await billingPage.openCollectPayment();
    }
  }
});
