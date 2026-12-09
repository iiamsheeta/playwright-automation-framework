
import { Page, Locator, expect } from '@playwright/test';

interface InvoiceExpectedData {
  patientName: string;
  phone: string;
  patientId: string;
  caseId: string;
  invoiceNumber: string;
  procedureName: string;
  treatmentAmount: number;
  additionalCharges: number;
  payableAmount: number;
}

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

  // Billing Search
  readonly searchField: Locator;

  // Invoice Dialog
  readonly invoiceDialog: Locator;
  readonly invoiceContent: Locator;

  // Show / Hide Column
  readonly columnVisibilityMenu: Locator;
  readonly columnMenuTitle: Locator;


  // Billing Date Filter
  readonly dateFilterButton: Locator;
  readonly dateFilterMenu: Locator;

  readonly selectedDateFilter: Locator;

  // Partial Payment

  readonly amountPayingInput: Locator;

  readonly paymentModeDropdown: Locator;

  readonly savePaymentButton: Locator;

  readonly paymentSummary: Locator;

  // Active Treatment Plans
  readonly activeTreatmentPlansButton: Locator;
  readonly activeTreatmentPlansTable: Locator;


  getColumnCheckbox(columnName: string) {
    return this.page.getByRole('checkbox', {
      name: columnName,
      exact: true
    });
  }

  // Dynamically captured invoice information
  private expectedInvoice: InvoiceExpectedData | null = null;

  constructor(page: Page) {

    this.page = page;

    this.addBillBtn = page.locator(
      'mat-icon:has-text("add_circle_outline")'
    );

    this.generateBtn = page.getByRole('button', {
      name: 'Generate',
      exact: true
    });

    this.collectBtn = page.getByRole('button', {
      name: 'Collect',
      exact: true
    });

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

    this.cashOption = page.getByRole('option', {
      name: 'CASH',
      exact: true
    });

    this.firstBillRow = page.locator(
      'table tbody tr'
    ).first();

    this.actionButton = this.firstBillRow
      .locator('button')
      .last();

    this.downloadBillOption = page
      .getByRole('menuitem')
      .filter({ hasText: 'Download' });

    this.searchField = page.locator(
      '.custom-search-box input[placeholder="Search"]'
    );

    this.invoiceDialog = page.locator(
      'mat-dialog-container'
    );

    this.invoiceContent = this.invoiceDialog.locator(
      '#content'
    );


    this.columnVisibilityMenu = page
      .locator('mat-icon.mat-mdc-menu-trigger.text-primary')
      .filter({ hasText: 'filter_list' });

    this.columnMenuTitle = page.getByText(
      'Show / Hide Column',
      { exact: true }
    );


    this.dateFilterButton = page.locator(
      'button.mat-mdc-menu-trigger'
    ).filter({ hasText: 'By Status' });

    this.dateFilterMenu = page.locator(
      'div.mat-mdc-menu-panel'
    );

    this.selectedDateFilter = page.locator(
      'div.d-flex.justify-content-between.align-items-center'
    ).filter({
      has: page.locator('img')
    }).getByText('TODAY', { exact: true });

    this.amountPayingInput = page.locator(
      'input[formcontrolname="amountPaidNow"]'
    );

    this.paymentModeDropdown = page
      .locator('mat-form-field')
      .filter({ hasText: 'Payment Mode' })
      .locator('mat-select');

    this.savePaymentButton = page.getByRole(
      'button',
      { name: 'Save Payment', exact: true }
    );

    this.paymentSummary = page
      .locator('.card')
      .filter({ has: page.locator('h5', { hasText: 'Summary' }) });

    this.activeTreatmentPlansButton = page.locator(
      'mat-icon:has-text("add_circle_outline")'
    );

    this.activeTreatmentPlansTable = page.locator('table').first();

  }

  // ----------------------------------------
  // Helper Methods
  // ----------------------------------------

  private parseAmount(value: string): number {

    const amount = Number(
      value.replace(/[^\d.-]/g, '')
    );

    if (Number.isNaN(amount)) {
      throw new Error(`Unable to parse amount: ${value}`);
    }

    return amount;

  }

  private async getCellByHeader(
    table: Locator,
    row: Locator,
    headerName: string
  ): Promise<string> {

    const headers = table.locator('thead th');

    const headerCount = await headers.count();

    for (let i = 0; i < headerCount; i++) {

      const headerText = (
        await headers.nth(i).innerText()
      ).trim();

      if (
        headerText.toLowerCase() ===
        headerName.toLowerCase()
      ) {

        return (
          await row.locator('td').nth(i).innerText()
        ).trim();

      }

    }

    throw new Error(
      `Column "${headerName}" not found`
    );

  }

  private async getPatientDetails(): Promise<{
    patientName: string;
    phone: string;
  }> {

    const bodyText = await this.page.locator('body').innerText();

    const nameMatch = bodyText.match(
      /Name:\s*([\s\S]*?)(?=\s+Phone:)/i
    );

    const phoneMatch = bodyText.match(
      /Phone:\s*([\d+\s()-]+)(?=\s+Email:)/i
    );

    if (!nameMatch || !phoneMatch) {
      throw new Error(
        'Unable to capture Patient Name or Phone from Patient Details'
      );
    }

    return {
      patientName: nameMatch[1].trim(),
      phone: phoneMatch[1].replace(/\s+/g, '').trim()
    };

  }

  // ----------------------------------------
  // Navigation
  // ----------------------------------------

  async navigateToBilling() {

    await this.page.goto('/user/billing');

    await this.verifyBillingPageLoaded();

  }

  async verifyBillingPageLoaded() {

    await expect(
      this.page.locator('app-billing')
    ).toBeVisible();

  }

  // ----------------------------------------
  // Create Billing
  // ----------------------------------------

  async createBilling(patientName?: string) {

    await this.addBillBtn.click();

    const table = this.page.locator('table').first();

    const rows = table.locator('tbody tr');

    await expect(rows.first()).toBeVisible();

    let selectedRow: Locator | null = null;
    let generateButton: Locator | null = null;

    const rowCount = await rows.count();

    for (let i = 0; i < rowCount; i++) {

      const row = rows.nth(i);

      const rowText = await row.innerText();

      if (
        patientName &&
        !rowText.includes(patientName)
      ) {
        continue;
      }

      const button = row.getByRole('button', {
        name: 'Generate',
        exact: true
      });

      if (await button.count() === 0) {
        continue;
      }

      if (await button.isEnabled()) {

        selectedRow = row;
        generateButton = button;

        break;

      }

      if (patientName) {

        throw new Error(
          `Generate button is disabled for ${patientName}`
        );

      }

    }

    expect(
      selectedRow,
      'No eligible patient found with an enabled Generate button'
    ).not.toBeNull();

    expect(generateButton).not.toBeNull();

    const selectedPatient = (
      await selectedRow!.innerText()
    ).trim();

    console.log(
      `Selected billing patient: ${selectedPatient}`
    );

    await expect(generateButton!).toBeEnabled();

    await generateButton!.click();

    await expect(
      this.collectBtn.first()
    ).toBeVisible();

  }

  // ----------------------------------------
  // Open Collect Payment Dialog
  // ----------------------------------------

  async openCollectPayment(
    procedureName?: string
  ) {

    const rows = this.page.locator(
      'table[role="table"] tbody tr'
    );

    let selectedRow: Locator | null = null;

    for (let i = 0; i < await rows.count(); i++) {

      const row = rows.nth(i);

      if (
        procedureName &&
        !(await row.innerText()).includes(procedureName)
      ) {
        continue;
      }

      const button = row.getByRole('button', {
        name: 'Collect',
        exact: true
      });

      if (await button.count() > 0) {
        selectedRow = row;
        break;
      }

    }

    expect(
      selectedRow,
      'No treatment row with Collect button found'
    ).not.toBeNull();

    await selectedRow!.getByRole('button', {
      name: 'Collect',
      exact: true
    }).click();

    await expect(this.amountPaidField).toBeVisible();

    await expect(this.paymentModeField).toBeVisible();

  }

  // ----------------------------------------
  // Complete Payment
  // ----------------------------------------

  async completePayment(
    paymentMode: string = 'CASH',
    notes: string = ''
  ) {

    const rows = this.page.locator(
      'table[role="table"] tbody tr'
    );

    await expect(rows.first()).toBeVisible();

    let treatmentRow: Locator | null = null;

    for (let i = 0; i < await rows.count(); i++) {

      const row = rows.nth(i);

      const button = row.getByRole('button', {
        name: 'Collect',
        exact: true
      });

      if (await button.count() > 0) {
        treatmentRow = row;
        break;
      }

    }

    expect(
      treatmentRow,
      'No collectible treatment step found'
    ).not.toBeNull();

    const row = treatmentRow!;

    // Capture treatment information dynamically

    const caseId = (
      await row.locator('.mat-column-caseId').innerText()
    ).trim();

    const procedureName = (
      await row.locator('.mat-column-title').innerText()
    ).trim();

    const finalAmountText = (
      await row.locator('.mat-column-finalCost').innerText()
    ).trim();

    const balanceText = (
      await row.locator('.mat-column-balance').innerText()
    ).trim();

    const treatmentAmount = this.parseAmount(
      finalAmountText
    );

    const balanceAmount = this.parseAmount(
      balanceText
    );

    expect(balanceAmount).toBeGreaterThan(0);

    // Capture Patient Details

    const patientDetails = await this.getPatientDetails();

    // Capture Additional Charges

    const additionalChargesTable = this.page
      .locator('table')
      .filter({ hasText: 'Reference' })
      .filter({ hasText: 'Amount' })
      .first();

    let additionalCharges = 0;

    if (await additionalChargesTable.count() > 0) {

      const additionalRows =
        additionalChargesTable.locator('tbody tr');

      for (
        let i = 0;
        i < await additionalRows.count();
        i++
      ) {

        const chargeRow = additionalRows.nth(i);

        const cells = chargeRow.locator('td');

        if (await cells.count() === 0) {
          continue;
        }

        const amountText = await cells.last().innerText();

        if (!/no data found/i.test(amountText)) {
          additionalCharges += this.parseAmount(amountText);
        }

      }

    }

    const payableAmount =
      treatmentAmount + additionalCharges;

    // Save captured values

    this.expectedInvoice = {

      patientName: patientDetails.patientName,

      phone: patientDetails.phone,

      patientId: '',

      caseId,

      invoiceNumber: '',

      procedureName,

      treatmentAmount,

      additionalCharges,

      payableAmount

    };

    console.log('Captured Payment Information:');

    console.log(`Patient: ${patientDetails.patientName}`);
    console.log(`Phone: ${patientDetails.phone}`);
    console.log(`Case ID: ${caseId}`);
    console.log(`Procedure: ${procedureName}`);
    console.log(`Treatment Amount: ${treatmentAmount}`);
    console.log(`Balance: ${balanceAmount}`);
    console.log(`Additional Charges: ${additionalCharges}`);
    console.log(`Payable Amount: ${payableAmount}`);

    // Open Collect Payment

    await this.openCollectPayment(procedureName);

    // Pay exact Balance amount

    await this.amountPaidField.fill(
      String(balanceAmount)
    );

    await expect(this.amountPaidField).toHaveValue(
      String(balanceAmount)
    );

    // Select Payment Mode

    await this.paymentModeField.click();

    await this.page.getByRole('option', {
      name: paymentMode,
      exact: true
    }).click();

    if (notes) {
      await this.notesField.fill(notes);
    }

    await expect(this.savePaymentBtn).toBeEnabled();

    await this.savePaymentBtn.click();

  }

  // ----------------------------------------
  // Open View Invoice Dialog
  // ----------------------------------------

  async openInvoiceDialog(
    patientName?: string
  ) {

    if (!this.expectedInvoice) {
      throw new Error(
        'Invoice expected data has not been captured'
      );
    }

    const selectedPatient =
      patientName || this.expectedInvoice.patientName;

    const invoiceTable = this.page.locator('table').first();

    const patientRow = invoiceTable
      .locator('tbody tr')
      .filter({ hasText: selectedPatient });

    await expect(patientRow).toBeVisible();

    // Capture generated invoice number and Patient ID

    this.expectedInvoice.invoiceNumber =
      await this.getCellByHeader(
        invoiceTable,
        patientRow,
        'Invoice Number'
      );

    this.expectedInvoice.patientId =
      (
        await this.getCellByHeader(
          invoiceTable,
          patientRow,
          'Patient Id'
        )
      ).trim();

    const invoiceCaseId = (
      await this.getCellByHeader(
        invoiceTable,
        patientRow,
        'Case Id'
      )
    ).trim();

    expect(invoiceCaseId).toBe(
      this.expectedInvoice.caseId
    );

    console.log(
      `Generated Invoice Number: ${this.expectedInvoice.invoiceNumber}`
    );

    // Open action menu

    await patientRow.locator('button').last().click();

    const menu = this.page.locator('[role="menu"]');

    await expect(menu).toBeVisible();

    const viewInvoiceOption = menu.getByRole('menuitem', {
      name: 'View Invoice',
      exact: true
    });

    await expect(viewInvoiceOption).toBeVisible();

    await viewInvoiceOption.click();

    // Verify Invoice Dialog

    await expect(this.invoiceDialog).toBeVisible();

    await expect(
      this.invoiceContent.getByRole('heading', {
        name: 'INVOICE',
        exact: true
      })
    ).toBeVisible();

  }

  // ----------------------------------------
  // Verify Invoice Details Dynamically
  // ----------------------------------------

  async verifyInvoiceDetails() {

    if (!this.expectedInvoice) {
      throw new Error(
        'No expected invoice information available'
      );
    }

    const expected = this.expectedInvoice;

    const content = this.invoiceContent;

    // Patient Name

    await expect(content).toContainText(
      `Patient Name: ${expected.patientName}`
    );

    // Patient Phone

    await expect(content).toContainText(
      `Phone: ${expected.phone}`
    );

    // Patient ID

    await expect(content).toContainText(
      `Patient Id: ${expected.patientId}`
    );

    // Invoice Number

    await expect(content).toContainText(
      `Bill #: ${expected.invoiceNumber}`
    );

    // Case ID

    await expect(content).toContainText(
      `Case Id: ${expected.caseId}`
    );

    // Bill Date

    await expect(content).toContainText(
      /Bill Date:\s*\d{1,2}\/\d{1,2}\/\d{4}/
    );

    // Treatment Details

    const procedureRow = content
      .locator('.table-responsive tbody tr')
      .filter({
        hasText: expected.procedureName
      });

    await expect(procedureRow).toBeVisible();

    const invoiceProcedure = (
      await procedureRow.locator('td').nth(1).innerText()
    ).trim();

    expect(invoiceProcedure).toBe(
      expected.procedureName
    );

    const invoiceTreatmentAmount = this.parseAmount(
      await procedureRow.locator('td').nth(2).innerText()
    );

    expect(invoiceTreatmentAmount).toBe(
      expected.treatmentAmount
    );

    // Tooth Number validation intentionally skipped.

    // Additional Charges

    const invoiceText = await content.innerText();

    const additionalMatch = invoiceText.match(
      /Additional Charges:\s*₹?\s*([\d,]+(?:\.\d+)?)/i
    );

    expect(
      additionalMatch,
      'Additional Charges not found in invoice'
    ).not.toBeNull();

    const invoiceAdditionalCharges = this.parseAmount(
      additionalMatch![1]
    );

    expect(invoiceAdditionalCharges).toBe(
      expected.additionalCharges
    );

    // Treatment Charges

    const treatmentMatch = invoiceText.match(
      /Treatment Charges:\s*₹?\s*([\d,]+(?:\.\d+)?)/i
    );

    expect(
      treatmentMatch,
      'Treatment Charges not found in invoice'
    ).not.toBeNull();

    expect(
      this.parseAmount(treatmentMatch![1])
    ).toBe(expected.treatmentAmount);

    // Payable Amount

    const payableMatch = invoiceText.match(
      /Payable Amount:\s*₹?\s*([\d,]+(?:\.\d+)?)/i
    );

    expect(
      payableMatch,
      'Payable Amount not found in invoice'
    ).not.toBeNull();

    expect(
      this.parseAmount(payableMatch![1])
    ).toBe(expected.payableAmount);

    console.log(
      'All dynamic invoice details verified successfully.'
    );

  }

  // ----------------------------------------
  // Close Invoice Dialog
  // ----------------------------------------

  async closeInvoiceDialog() {

    await expect(this.invoiceDialog).toBeVisible();

    await this.page.keyboard.press('Escape');

    await expect(this.invoiceDialog).toBeHidden();

  }

  // ----------------------------------------
  // Download Invoice
  // ----------------------------------------

  async downloadBillingInvoice() {

    if (!this.expectedInvoice) {
      throw new Error(
        'Payment information must be captured before downloading invoice'
      );
    }

    // Open the same generated invoice

    await this.openInvoiceDialog();

    // Verify invoice details before downloading

    await this.verifyInvoiceDetails();

    // Close dialog

    await this.closeInvoiceDialog();

    // Locate the same patient's invoice

    const patientRow = this.page
      .locator('table tbody tr')
      .filter({
        hasText: this.expectedInvoice.patientName
      });

    await expect(patientRow).toBeVisible();

    // Open action menu

    await patientRow.locator('button').last().click();

    const menu = this.page.locator('[role="menu"]');

    await expect(menu).toBeVisible();

    const downloadOption = menu.getByRole('menuitem', {
      name: 'Download',
      exact: true
    });

    await expect(downloadOption).toBeVisible();

    // Wait for download

    const downloadPromise = this.page.waitForEvent(
      'download',
      { timeout: 30000 }
    );

    const [download] = await Promise.all([
      downloadPromise,
      downloadOption.click()
    ]);

    const fileName = download.suggestedFilename();

    const filePath = `downloads/${fileName}`;

    await download.saveAs(filePath);

    console.log(
      `Invoice downloaded successfully: ${filePath}`
    );

  }

  // ----------------------------------------
  // Verify Billing Table
  // ----------------------------------------

  async verifyBillingTable() {

    await this.verifyBillingPageLoaded();

    const billingTable = this.page.locator('table').first();

    await expect(billingTable).toBeVisible();

    const expectedHeaders = [
      'Invoice Number',
      'Patient Id',
      'Case Id',
      'Patient',
      'Step',
      'Created By',
      'Total',
      'Status',
      'Date'
    ];

    for (const header of expectedHeaders) {

      await expect(
        billingTable.getByText(header, {
          exact: true
        })
      ).toBeVisible();

    }

  }

  // ----------------------------------------
  // Search Patient in Billing Table
  // ----------------------------------------

  async searchPatient(patientName: string) {

    await expect(this.searchField).toBeVisible();

    await this.searchField.fill(patientName);

    const matchingRow = this.page
      .locator('table tbody tr')
      .filter({
        hasText: patientName
      });

    await expect(matchingRow).toBeVisible();

    console.log(
      `Patient found in Billing: ${patientName}`
    );

  }


  // =====================================
  // Show / Hide Column Methods
  // =====================================

  async openColumnVisibilityMenu() {

    await this.columnVisibilityMenu.click();

    await expect(this.columnMenuTitle).toBeVisible();

  }

  async verifyColumnCheckbox(
    columnName: string,
    checked: boolean
  ) {

    const checkbox = this.getColumnCheckbox(columnName);

    await expect(checkbox).toBeVisible();

    if (checked) {
      await expect(checkbox).toBeChecked();
    } else {
      await expect(checkbox).not.toBeChecked();
    }

  }


  async verifyTableColumnVisibility(
    columnClass: string,
    visible: boolean
  ) {
    const header = this.page.locator(
      `table th.${columnClass}`
    );

    const cells = this.page.locator(
      `table td.${columnClass}`
    );

    if (visible) {
      await expect(header).toBeVisible();
      await expect(cells.first()).toBeVisible();
    } else {
      await expect(header).toHaveCount(0);
      await expect(cells).toHaveCount(0);
    }
  }


  async openDateFilter() {
    await this.dateFilterButton.click();
    await expect(this.dateFilterMenu).toBeVisible();
  }

  async selectDateFilter(option: string) {
    await this.dateFilterMenu
      .getByRole('menuitem', {
        name: option,
        exact: true
      })
      .click();
  }

  async verifyDateFilterSelected(option: string) {

    const expectedLabels: Record<string, string> = {
      'Today': 'TODAY',
      'This Week': 'WEEKLY',
      'This Month': 'MONTHLY',
      'Custom': 'CUSTOM'
    };

    const expectedLabel = expectedLabels[option];

    if (!expectedLabel) {
      throw new Error(`Unknown date filter: ${option}`);
    }

    // Verify selected label using visible page text
    await expect(
      this.page.locator('body')
    ).toContainText(expectedLabel);

    console.log(`Date filter verified: ${expectedLabel}`);
  }

  // =====================================
  // Partial Payment Methods
  // =====================================

  async enterPaymentAmount(amount: number) {

    await expect(this.amountPayingInput).toBeVisible();

    await this.amountPayingInput.fill(
      amount.toString()
    );

  }

  async selectPaymentMode(mode: string) {

    await this.paymentModeDropdown.click();

    await this.page.getByRole('option', {
      name: mode,
      exact: true
    }).click();

  }

  async verifyRemainingBalance(amount: number) {

    const remainingSection = this.paymentSummary
      .locator('div.col-md-3')
      .filter({ hasText: 'Remaining' });

    await expect(remainingSection).toContainText(
      amount.toString()
    );

  }

  async savePayment() {

    await expect(this.savePaymentButton).toBeVisible();

    await this.savePaymentButton.click();

  }


  async verifyBillingStatusOnPatientBillingPage(
    patientName: string,
    expectedStatus: string = 'PARTIALLY_PAID'
  ) {

    const patientRow = this.page
      .locator('table tbody tr')
      .filter({ hasText: patientName });

    await expect(patientRow).toBeVisible();

    await expect(patientRow).toContainText(
      expectedStatus
    );

    console.log(
      `Invoice status verified for ${patientName}: ${expectedStatus}`
    );
  }

  async verifyPaidAndDueAmounts(
    patientName: string,
    expectedPaid: number,
    expectedDue: number
  ) {

    const patientRow = this.page
      .locator('table tbody tr')
      .filter({ hasText: patientName });

    await expect(patientRow).toBeVisible();

    await expect(patientRow).toContainText(
      expectedPaid.toString()
    );

    await expect(patientRow).toContainText(
      expectedDue.toString()
    );
  }


  async openActiveTreatmentPlans() {

    // Save Payment redirects to Patient's Billing
    await expect(this.page).toHaveURL(/\/user\/billing/);

    await expect(
      this.activeTreatmentPlansButton
    ).toBeVisible();

    await this.activeTreatmentPlansButton.click();

    await expect(
      this.activeTreatmentPlansTable
    ).toBeVisible();

    await expect(
      this.page.getByText('Active Treatment Plans', {
        exact: true
      })
    ).toBeVisible();
  }


  async verifyPartialPaymentStatus(
    patientName: string
  ) {

    const patientRow = this.activeTreatmentPlansTable
      .locator('tbody tr')
      .filter({ hasText: patientName });

    await expect(patientRow).toBeVisible();

    // Find Invoice Status column dynamically
    const invoiceStatusHeader =
      this.activeTreatmentPlansTable.getByRole(
        'columnheader',
        {
          name: 'Invoice Status',
          exact: true
        }
      );

    const columnIndex = await invoiceStatusHeader.evaluate(
      (element) =>
        Array.from(element.parentElement!.children)
          .indexOf(element)
    );

    // Locate the corresponding cell
    const invoiceStatus = patientRow
      .locator('td')
      .nth(columnIndex);

    await expect(invoiceStatus).toContainText(
      'PARTIALLY_PAID'
    );

    console.log(
      `Partial payment status verified for ${patientName}`
    );
  }


  async getCurrentBalance(): Promise<number> {

    const balanceSection = this.paymentSummary
      .locator('div.col-md-3')
      .filter({ hasText: 'Current Balance' });

    const balanceValue = balanceSection.locator('.fw-bold');

    await expect(balanceValue).toBeVisible();

    const balanceText = await balanceValue.innerText();

    return this.parseAmount(balanceText);
  }



  async getDraftPatient(): Promise<string> {

    const table = this.activeTreatmentPlansTable;

    const statusHeader = table.getByRole('columnheader', {
      name: 'Invoice Status',
      exact: true
    });

    const patientHeader = table.getByRole('columnheader', {
      name: 'Patient Name',
      exact: true
    });

    const statusIndex = await statusHeader.evaluate(
      element =>
        Array.from(element.parentElement!.children).indexOf(element)
    );

    const patientIndex = await patientHeader.evaluate(
      element =>
        Array.from(element.parentElement!.children).indexOf(element)
    );

    const rows = table.locator('tbody tr');

    await expect(rows.first()).toBeVisible();

    for (let i = 0; i < await rows.count(); i++) {

      const row = rows.nth(i);
      const cells = row.locator('td');

      const status = (await cells.nth(statusIndex).innerText()).trim();

      if (status !== 'DRAFT') {
        continue;
      }

      const patientName = (
        await cells.nth(patientIndex).innerText()
      ).trim();

      const generateButton = row.getByRole('button', {
        name: 'Generate',
        exact: true
      });

      if (await generateButton.isEnabled()) {

        console.log(`DRAFT patient selected: ${patientName}`);

        return patientName;
      }
    }

    throw new Error(
      'No patient with DRAFT invoice status and enabled Generate button was found'
    );
  }


  async generateInvoiceForPatient(patientName: string) {

    const table = this.activeTreatmentPlansTable;
    const rows = table.locator('tbody tr');

    await expect(rows.first()).toBeVisible();

    const patientRow = rows.filter({
      hasText: patientName
    });

    await expect(patientRow).toHaveCount(1);

    const generateButton = patientRow.getByRole('button', {
      name: 'Generate',
      exact: true
    });

    await expect(generateButton).toBeVisible();
    await expect(generateButton).toBeEnabled();

    console.log(`Generating invoice for: ${patientName}`);

    await generateButton.click();

    await expect(this.collectBtn.first()).toBeVisible();
  }




}
