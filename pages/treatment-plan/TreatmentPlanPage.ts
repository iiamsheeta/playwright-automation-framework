import { Page, Locator, expect } from "@playwright/test";

export class TreatmentPlanPage {
  readonly page: Page;

  readonly heading: Locator;
  readonly addTreatmentStepBtn: Locator;
  readonly nextStepButton: Locator;


  constructor(page: Page) {
    this.page = page;

    // Page heading
    this.heading = page
      .getByRole("tabpanel", { name: /treatment planning/i })
      .getByRole("heading", { name: /treatment management/i });

    // Add Treatment Step button
    this.addTreatmentStepBtn = page
      .getByRole("tabpanel", { name: /treatment planning/i })
      .getByRole("button", { name: /add step/i });

    // Next Step button
    this.nextStepButton = page
      .getByRole("tabpanel", { name: /treatment planning/i })
      .getByRole("button", { name: /next step/i });
  }


  // =========================
  // PAGE VALIDATION
  // =========================

  async verifyPageLoaded() {
    await expect(this.heading).toBeVisible();
  }

  // =========================
  // ADD STEP
  // =========================

  async clickAddTreatmentStep() {
    await expect(this.addTreatmentStepBtn).toBeVisible();
    await expect(this.addTreatmentStepBtn).toBeEnabled();
    await this.addTreatmentStepBtn.click();
  }

  async getFirstRow() {
    const table = this.page
      .getByRole("tabpanel", { name: /treatment planning/i })
      .locator("table")
      .first();

    const row = table.locator("tbody tr").first();

    await expect(row).toBeVisible();
    return row;
  }

  // =========================
  // TOOTH SELECTION (Autocomplete)
  // =========================


  async selectTooth(tooth: string = "55", stepIndex: number = 0) {
    const panel = this.page.getByRole("tabpanel", {
      name: /treatment planning/i,
    });

    const toothInput = panel.getByRole("combobox").nth(stepIndex * 3);

    await expect(toothInput).toBeVisible();
    await toothInput.click();

    const option = this.page
      .locator(".cdk-overlay-pane")
      .getByRole("option", {
        name: new RegExp(`^${tooth}$`),
      });

    await expect(option).toBeVisible();
    await option.click();
  }


  // =========================
  // PROCEDURE SELECTION (Autocomplete)
  // =========================




  async selectProcedure(value: string = "Pulpotomy (Baby Tooth)", stepIndex: number = 0) {
    const panel = this.page.getByRole("tabpanel", {
      name: /treatment planning/i,
    });

    const procedureInput = panel.getByRole("combobox").nth(stepIndex * 3 + 1);

    await expect(procedureInput).toBeVisible();

    // Open procedure dropdown
    await procedureInput.click();

    // Search for the required procedure
    await procedureInput.fill(value);

    // Select the exact matching Angular Material option
    const option = this.page.getByRole("option", {
      name: value,
      exact: true,
    });

    await expect(option).toBeVisible();
    await option.click();

    // Verify selected procedure
    await expect(procedureInput).toHaveValue(value);

    // Verify Base price is automatically populated
    const basePrice = panel
      .getByText("Base", { exact: true })
      .nth(stepIndex)
      .locator("..")
      .getByRole("spinbutton");

    await expect(basePrice).toBeVisible();
    await expect(basePrice).not.toHaveValue("0");

    console.log("Selected procedure:", value);
    console.log("Automatically populated base price:", await basePrice.inputValue());
  }

  async selectFirstAvailableProcedure(stepIndex: number = 0) {
    const panel = this.page.getByRole("tabpanel", {
      name: /treatment planning/i,
    });
    const procedureInput = panel.getByRole("combobox").nth(stepIndex * 3 + 1);

    await procedureInput.click();
    const firstOption = this.page
      .locator(".cdk-overlay-pane")
      .getByRole("option")
      .first();
    await expect(firstOption).toBeVisible();

    const procedureName = (await firstOption.innerText()).trim();
    await firstOption.click();
    await expect(procedureInput).toHaveValue(procedureName);

    const basePrice = panel
      .getByText("Base", { exact: true })
      .nth(stepIndex)
      .locator("..")
      .getByRole("spinbutton");
    await expect(basePrice).toBeVisible();
    await expect(basePrice).not.toHaveValue("0");

    return procedureName;
  }




  // =========================
  // PRICE INPUT
  // =========================

  async enterPrice(value: string = "1000") {
    const row = await this.getFirstRow();

    const priceInput = row.locator('input[type="number"]').first();

    await expect(priceInput).toBeVisible();
    await priceInput.fill(value);
  }

  async getDiscountInput(stepIndex: number = 0) {
    const panel = this.page.getByRole("tabpanel", {
      name: /treatment planning/i,
    });
    const input = panel
      .getByText("Discount", { exact: true })
      .nth(stepIndex)
      .locator("..")
      .getByRole("spinbutton");
    await expect(input).toBeVisible();
    return input;
  }

  async selectDiscountType(type: string, stepIndex: number = 0) {
    const panel = this.page.getByRole("tabpanel", {
      name: /treatment planning/i,
    });
    const dropdown = panel.getByRole("combobox").nth(stepIndex * 3 + 2);
    await dropdown.selectOption({ label: type });
    await expect(dropdown.locator("option:checked")).toHaveText(type);
  }

  async getNetTotalInput(stepIndex: number = 0) {
    const panel = this.page.getByRole("tabpanel", {
      name: /treatment planning/i,
    });
    const input = panel
      .getByText("Net Total", { exact: true })
      .nth(stepIndex)
      .locator("..")
      .getByRole("spinbutton");
    await expect(input).toBeVisible();
    return input;
  }

  // =========================
  // NEXT STEP
  // =========================

  async goToNextStep() {
    await expect(this.nextStepButton).toBeVisible();
    await expect(this.nextStepButton).toBeEnabled(); // 🔥 important
    await this.nextStepButton.click();
  }

  // =========================
  // FULL FLOW (CLEAN)
  // =========================


  async completeTreatmentPlanFlow() {
    await this.verifyPageLoaded();

    await this.clickAddTreatmentStep();

    await this.selectTooth("55");

    await this.selectProcedure("Pulpotomy (Baby Tooth)");

    await this.goToNextStep();
  }

}
