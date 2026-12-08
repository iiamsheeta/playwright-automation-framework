
import { Page, Locator, expect } from '@playwright/test';

export class BillingPage {

  readonly page: Page;

  // Billing Page
  readonly addBillBtn: Locator;
  readonly generateBtn: Locator;

  // Payments Page
  readonly collectBtn: Locator;

  // Collect Payment Dialog
  readonly amountPaidField: Locator;
  readonly paymentModeField: Locator;
  readonly notesField: Locator;
  readonly savePaymentBtn: Locator;

  // Payment Dropdown
  readonly cashOption: Locator;

  // Invoice Table
  readonly firstBillRow: Locator;
  readonly actionButton: Locator;
  readonly downloadBillOption: Locator;

  constructor(page: Page) {

    this.page = page;

    // Billing Page

    this.addBillBtn = page.locator(
      'mat-icon:has-text("add_circle_outline")'
    );

    this.generateBtn = page.getByRole('button', {
      name: 'Generate',
      exact: true
    });

    // Payments Page

    this.collectBtn = page.getByRole('button', {
      name: 'Collect',
      exact: true
    });

    // Collect Payment Dialog

    this.amountPaidField = page.locator(
      'input[formcontrolname="amountPaidNow"]'
    );

    this.paymentModeField = page.locator(
      'mat-select[formcontrolname="paymentMode"]'
    );

    this.notesField = page.getByPlaceholder('Notes');

    this.savePaymentBtn = page.getByRole('button', {
      name: 'Save Payment',
      exact: true
    });

    // Payment Dropdown

    this.cashOption = page.getByRole('option', {
      name: 'CASH',
      exact: true
    });

    // Invoice Table

    this.firstBillRow = page.locator('table tbody tr').first();

    this.actionButton = this.firstBillRow.locator('button').last();

    this.downloadBillOption = page
      .getByRole('menuitem')
      .filter({ hasText: 'Download' });
  }


  // Navigation

  async navigateToBilling() {

    await this.page.goto('/user/billing');

    await this.verifyBillingPageLoaded();

  }


  async verifyBillingPageLoaded() {

    await expect(
      this.page.locator('app-billing')
    ).toBeVisible();

  }


  // Create Billing / Open Active Treatment Plans


  async createBilling(patientName?: string) {

    // Click Add Billing
    await this.addBillBtn.click();

    // Wait for Active Treatment Plans table
    const rows = this.page.locator('table tbody tr');

    await expect(rows.first()).toBeVisible();

    let selectedRow: Locator | null = null;
    let generateButton: Locator | null = null;

    const rowCount = await rows.count();

    for (let i = 0; i < rowCount; i++) {

      const row = rows.nth(i);

      const rowText = await row.innerText();

      // If a specific patient is requested,
      // only consider that patient's row
      if (patientName && !rowText.includes(patientName)) {
        continue;
      }

      const button = row.getByRole('button', {
        name: 'Generate',
        exact: true
      });

      if (await button.count() === 0) {
        continue;
      }

      // Select only an enabled Generate button
      if (await button.isEnabled()) {

        selectedRow = row;
        generateButton = button;

        break;
      }

      // Specific patient was requested but cannot generate
      if (patientName) {
        throw new Error(
          `Generate button is disabled for ${patientName}. ` +
          `The invoice may already be issued or the balance may be zero.`
        );
      }
    }

    // Verify eligible patient exists
    expect(
      selectedRow,
      'No eligible patient found with an enabled Generate button'
    ).not.toBeNull();

    expect(generateButton).not.toBeNull();

    console.log(
      `Selected billing patient: ${(await selectedRow!.innerText()).trim()}`
    );

    // Generate Treatment Plan
    await expect(generateButton!).toBeEnabled();

    await generateButton!.click();

    // Verify Payments Page
    await expect(this.collectBtn.first()).toBeVisible();

  }



  // Open Collect Payment Dialog

  async openCollectPayment(
    procedureName: string = 'Pulpotomy (Baby Tooth)'
  ) {

    const treatmentRow = this.page
      .locator('tr')
      .filter({ hasText: procedureName });

    const collectButton = treatmentRow.getByRole('button', {
      name: 'Collect',
      exact: true
    });

    await expect(collectButton).toBeVisible();

    await collectButton.click();

    // Verify Collect Payment Dialog

    await expect(this.amountPaidField).toBeVisible();

    await expect(this.paymentModeField).toBeVisible();

  }


  // Complete Payment


  async completePayment(
    paymentMode: string = 'CASH',
    notes: string = ''
  ) {

    const treatmentRow = this.page
      .locator('tr')
      .filter({ hasText: 'Pulpotomy (Baby Tooth)' });

    await expect(treatmentRow).toBeVisible();

    // Read Balance column dynamically
    const headers = this.page.getByRole('columnheader');

    const headerCount = await headers.count();
    let balanceColumnIndex = -1;

    for (let i = 0; i < headerCount; i++) {
      const headerText = (await headers.nth(i).innerText()).trim();

      if (headerText === 'Balance') {
        balanceColumnIndex = i;
        break;
      }
    }

    expect(balanceColumnIndex).not.toBe(-1);

    const balanceCell = treatmentRow
      .getByRole('cell')
      .nth(balanceColumnIndex);

    const balanceText = (await balanceCell.innerText()).trim();

    // Extract numeric balance
    const balanceAmount = balanceText.replace(/[^\d.]/g, '');

    expect(Number(balanceAmount)).toBeGreaterThan(0);

    console.log(`Balance on Payments page: ${balanceText}`);
    console.log(`Amount to be paid: ${balanceAmount}`);

    // Open Collect Payment Dialog
    await this.openCollectPayment();

    // Enter the exact Balance amount
    await this.amountPaidField.fill(balanceAmount);

    // Verify entered amount
    await expect(this.amountPaidField).toHaveValue(balanceAmount);

    // Select Payment Mode
    await this.paymentModeField.click();

    await this.page.getByRole('option', {
      name: paymentMode,
      exact: true
    }).click();

    // Enter Notes if provided
    if (notes) {
      await this.notesField.fill(notes);
    }

    // Save Payment
    await expect(this.savePaymentBtn).toBeEnabled();

    await this.savePaymentBtn.click();
  }



  // Download Invoice


  async downloadBillingInvoice() {

    // Verify invoice row
    await expect(this.firstBillRow).toBeVisible();

    // Open invoice actions menu
    await this.actionButton.click();

    const menu = this.page.locator('[role="menu"]');

    await expect(menu).toBeVisible();

    // Locate Download menu item
    const downloadOption = menu.getByRole('menuitem', {
      name: 'Download',
      exact: true
    });

    await expect(downloadOption).toBeVisible();

    // Start listening before clicking Download
    const downloadPromise = this.page.waitForEvent('download', {
      timeout: 30000
    });

    const [download] = await Promise.all([
      downloadPromise,
      downloadOption.click()
    ]);

    // Save downloaded invoice
    const fileName = download.suggestedFilename();

    const filePath = `downloads/${fileName}`;

    await download.saveAs(filePath);

    console.log(`Invoice downloaded successfully: ${filePath}`);

  }


}
