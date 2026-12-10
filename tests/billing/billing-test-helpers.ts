import { Page, expect } from '@playwright/test';
import { BillingPage } from '../../pages/billing/BillingPage';
import { AppointmentPage } from '../../pages/appointment/AppointmentPage';
import { ProvisionalDiagnosisPage } from '../../pages/provisional diagnosis/ProvisionalDiagnosisPage';
import { TreatmentPlanPage } from '../../pages/treatment-plan/TreatmentPlanPage';
import { PrescriptionPage } from '../../pages/prescription/PrescriptionPage';
import { SignaturePage } from '../../pages/signature/SignaturePage';
import { PatientPage, Patient } from '../../pages/patient/PatientPage';
import { DataFactory } from '../../utils/dataFactory';
import { Navigation } from '../../utils/navigation';
import { indianPatients } from '../../test-data/names';

export interface DraftPatientInfo {
  patientName: string;
  patientId: string;
  caseId: string;
}

async function completeTreatmentPlanFlow(page: Page) {
  const diagnosisPage = new ProvisionalDiagnosisPage(page);
  await diagnosisPage.verifyPageLoaded();
  await diagnosisPage.fillForm();
  await diagnosisPage.selectToothAndFinding('55');
  await diagnosisPage.addComment();
  await diagnosisPage.goToNextStep();

  const treatmentPage = new TreatmentPlanPage(page);
  await treatmentPage.verifyPageLoaded();
  await treatmentPage.clickAddTreatmentStep();
  await treatmentPage.selectTooth('55');
  await treatmentPage.selectProcedure('Pulpotomy (Baby Tooth)');
  await treatmentPage.goToNextStep();

  const prescriptionPage = new PrescriptionPage(page);
  await prescriptionPage.verifyPageLoaded();
  await prescriptionPage.addMedicine();
  await prescriptionPage.goToNextStep();

  const signaturePage = new SignaturePage(page);
  await signaturePage.verifyPageLoaded();
  await signaturePage.openSignaturePad();
  await signaturePage.drawSignature();
  await signaturePage.submitSignature();
  await signaturePage.saveDiagnosis();
}

/**
 * Returns an existing DRAFT patient from Active Treatment Plans, or creates
 * a new appointment -> diagnosis -> treatment plan -> signature flow first
 * when no DRAFT treatment plan exists in the environment.
 */
export async function ensureDraftPatient(
  page: Page,
  billingPage: BillingPage
): Promise<DraftPatientInfo> {
  try {
    return await billingPage.getDraftPatient();
  } catch {
    console.log('No existing DRAFT patient found; creating a new treatment plan...');
  }

  await Navigation.goToAppointments(page);

  const appointmentPage = new AppointmentPage(page);

  try {
    await appointmentPage.openProvisionalDiagnosisFlow();
  } catch {
    await Navigation.goToAppointments(page);
    await appointmentPage.clickAddIcon();
    await appointmentPage.selectNewCaseCheckbox();
    await appointmentPage.selectPatientFromDropdown();
    await appointmentPage.selectRandomDateTime();
    await appointmentPage.openDoctorDropdown();
    await appointmentPage.selectDoctor();
    await appointmentPage.openColourDropdown();
    await appointmentPage.selectColour();
    await appointmentPage.openChairDropdown();
    await appointmentPage.selectChair();
    await appointmentPage.openModeOfPaymentDropdown();
    await appointmentPage.selectModeOfPayment();
    await appointmentPage.fillConsultationFees();
    await appointmentPage.saveAppointment();

    await Navigation.goToAppointments(page);
    await appointmentPage.openProvisionalDiagnosisFlow();
  }

  await completeTreatmentPlanFlow(page);

  await billingPage.navigateToBilling();
  await billingPage.openActiveTreatmentPlans();

  return await billingPage.getDraftPatient();
}

/**
 * Creates a brand-new uniquely named patient with a DRAFT treatment plan
 * so patientName-based assertions match a single row unambiguously.
 */
export async function createUniqueDraftPatient(
  page: Page,
  billingPage: BillingPage
): Promise<DraftPatientInfo> {
  await billingPage.navigateToBilling();
  const billingTableText = await page.locator('table').first().innerText();

  await billingPage.openActiveTreatmentPlans();
  const plansTableText = await billingPage.activeTreatmentPlansTable.innerText();
  const existingText = `${billingTableText}\n${plansTableText}`;

  const shuffledPatients = [...indianPatients].sort(() => Math.random() - 0.5);
  const unusedEntry = shuffledPatients.find(
    (entry) => !existingText.includes(`${entry.firstName} ${entry.lastName}`)
  );

  const basePatient = DataFactory.buildPatient();
  let uniquePatient: Patient;

  if (unusedEntry) {
    uniquePatient = {
      ...basePatient,
      firstName: unusedEntry.firstName,
      lastName: unusedEntry.lastName,
      gender: unusedEntry.gender,
      email: DataFactory.generateUniqueEmail(
        unusedEntry.firstName,
        unusedEntry.lastName
      ),
    };
  } else {
    const alphaSuffix = String(Date.now()).replace(
      /\d/g,
      (d) => 'abcdefghij'[Number(d)]
    );
    uniquePatient = {
      ...basePatient,
      lastName: `${basePatient.lastName}${alphaSuffix}`,
    };
  }

  const fullName = `${uniquePatient.firstName} ${uniquePatient.lastName}`;

  const patientPage = new PatientPage(page);
  await Navigation.goToPatients(page);
  await patientPage.createPatient(uniquePatient);
  await patientPage.verifyPatientCreated(uniquePatient.email);

  const appointmentPage = new AppointmentPage(page);
  await appointmentPage.openCreateAppointment();
  await appointmentPage.selectNewCaseCheckbox();
  await appointmentPage.selectRandomDateTime();
  await appointmentPage.openDoctorDropdown();
  await appointmentPage.selectDoctor();
  await appointmentPage.openColourDropdown();
  await appointmentPage.selectColour();
  await appointmentPage.openChairDropdown();
  await appointmentPage.selectChair();
  await appointmentPage.openModeOfPaymentDropdown();
  await appointmentPage.selectModeOfPayment();
  await appointmentPage.fillConsultationFees();
  await appointmentPage.saveAppointment();
  await page.waitForURL(/\/user\/appointment/);

  await page.locator('table tbody tr').first().waitFor({ state: 'visible' });

  await appointmentPage.selectMenuOption('Today', 'Custom');
  await appointmentPage.selectMenuOption('By Status', 'Confirm');

  const appointmentRow = page
    .locator('table tbody tr')
    .filter({ hasText: fullName })
    .first();
  await expect(appointmentRow).toBeVisible();

  await appointmentRow.locator('button').last().click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();

  const diagnosisItem = page
    .locator('.cdk-overlay-pane')
    .getByRole('menuitem', { name: /provisional diagnosis/i });
  await expect(diagnosisItem).toBeVisible();
  await diagnosisItem.click();

  await completeTreatmentPlanFlow(page);

  await billingPage.navigateToBilling();
  await billingPage.openActiveTreatmentPlans();

  const planRow = billingPage.activeTreatmentPlansTable
    .locator('tbody tr')
    .filter({ hasText: fullName })
    .first();
  await expect(planRow).toBeVisible();

  const cells = planRow.locator('td');
  const patientId = (await cells.nth(0).innerText()).trim();
  const caseId = (await cells.nth(1).innerText()).trim();
  const patientName = (await cells.nth(2).innerText()).trim();

  return { patientName, patientId, caseId };
}
