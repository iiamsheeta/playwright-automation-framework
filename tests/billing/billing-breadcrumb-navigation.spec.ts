import { test, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';
import { ensureDraftPatient } from './billing-test-helpers';

test("Verify Breadcrumb Navigation Back to Patient's Billing", async ({ page }) => {
  test.setTimeout(120000);

  const billingPage = new BillingPage(page);

  // Step 1: Navigate to Billing
  await billingPage.navigateToBilling();
  await billingPage.verifyBillingPageLoaded();

  // Step 2: Open Active Treatment Plans
  await billingPage.openActiveTreatmentPlans();

  // Step 3: Open invoice generation page for a DRAFT patient
  const patient = await ensureDraftPatient(page, billingPage);

  await billingPage.generateInvoiceForPatient(
    patient.patientId,
    patient.caseId
  );

  await expect(page).toHaveURL(/\/invoice$/);

  // Step 4: Click Patient's Billing breadcrumb to return
  await billingPage.goToPatientsBilling();

  // Step 5: Verify Patient's Billing page and table are displayed
  await billingPage.verifyBillingPageLoaded();
  await billingPage.verifyBillingTable();

});
