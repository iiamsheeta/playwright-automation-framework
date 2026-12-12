import { Page, Locator, expect } from "@playwright/test";

export type PaymentType = "FULL" | "LATER" | "NA" | "NEW_CASE";
export class AppointmentPage {
  readonly page: Page;

  // =========================
  // Patient Table
  // =========================

  readonly firstRow: Locator;
  readonly actionButton: Locator;
  readonly createAppointmentOption: Locator;

  // =========================
  // Appointment Table
  // =========================

  readonly latestAppointmentRow: Locator;
  readonly latestActionButton: Locator;

  // =========================
  // Filters
  // =========================

  readonly todayFilter: Locator;
  readonly allFilterOption: Locator;

  // =========================
  // Edit Appointment
  // =========================

  readonly editAppointmentOption: Locator;
  readonly updateButton: Locator;

  // =========================
  // Delete Appointment
  // =========================

  readonly deleteAppointmentOption: Locator;
  readonly confirmDeleteButton: Locator;

  // =========================
  // Form Fields
  // =========================

  readonly appointmentDate: Locator;
  readonly doctorField: Locator;
  readonly colourField: Locator;
  readonly chairField: Locator;

  readonly modeOfPayment: Locator;
  readonly consultationFees: Locator;

  readonly saveButton: Locator;
  readonly dateTimeInput: Locator;

  // =========================
  // Diagnosis
  // =========================

  readonly provisionalDiagnosisOption: Locator;

  // =========================
  // 🔥 NEW FLOW (ADDED ONLY)
  // =========================

  readonly allAppointmentsLink: Locator;
  readonly addIcon: Locator;
  readonly dialogTitle: Locator;

  readonly patientInput: Locator;
  readonly caseIdInput: Locator;

  readonly dropdownOptions: Locator;

  readonly laterCheckbox: Locator;
  readonly naCheckbox: Locator;

  readonly newCaseCheckbox: Locator;

  constructor(page: Page) {
    this.page = page;

    // LOCATORS


    this.firstRow = page.locator("table tbody tr").first();

    this.actionButton = this.firstRow.locator("button").last();

    this.createAppointmentOption = page
      .locator('[role="menuitem"]')
      .filter({ hasText: "Create Appointment" });

    this.latestAppointmentRow = page.locator("table tbody tr").first();

    this.latestActionButton = this.latestAppointmentRow
      .locator("button")
      .last();

    this.todayFilter = page.getByRole("button", { name: "TODAY" });

    this.allFilterOption = page
      .locator('[role="menuitem"]')
      .filter({ hasText: "ALL" });

    this.editAppointmentOption = page
      .locator('[role="menuitem"]')
      .filter({ hasText: "Edit Appointment" });

    this.updateButton = page.getByRole("button", { name: /update/i });

    this.deleteAppointmentOption = page
      .getByRole("menuitem")
      .filter({ hasText: "Delete Appointment" });

    this.confirmDeleteButton = page.getByRole("button", { name: "Delete" });

    this.newCaseCheckbox = page.getByRole("checkbox", { name: "New Case" });

    this.appointmentDate = page.getByLabel("Appointment Date & Time");

    this.doctorField = page
      .getByRole("dialog")
      .getByRole("combobox", {
        name: /Select Doctor For Treatment/,
      });

    this.colourField = page.getByRole("combobox", {
      name: "Select Colour For Appointment",
    });

    this.chairField = page.getByRole("combobox", {
      name: "Select Chair For Patient",
    });


    this.modeOfPayment = this.page
      .getByRole("dialog")
      .getByRole("combobox", {
        name: "Select Payment Mode..."
      });


    this.consultationFees = page.locator(
      'input[formcontrolname="consultingFees"]',
    );

    this.saveButton = page.getByRole("button", { name: "Save" });

    this.provisionalDiagnosisOption = page
      .locator('[role="menuitem"]')
      .filter({ hasText: "Provisional Diagnosis" });

    this.allAppointmentsLink = page.getByRole("link", {
      name: "All Appointments",
    });

    this.addIcon = page.locator('mat-icon:has-text("add_circle_outline")');

    this.dialogTitle = page.getByRole("heading", {
      name: "Appointment Registration",
    });

    this.patientInput = page
      .getByRole("dialog")
      .getByPlaceholder("e.g. Ram Kumar");
    this.caseIdInput = page
      .getByRole("dialog")
      .getByPlaceholder("Select Case ID...");

    this.dropdownOptions = page.locator(
      "mat-option .mdc-list-item__primary-text",
    );
    this.dateTimeInput = this.page
      .getByRole("dialog")
      .getByPlaceholder("Select Date & Time");

    this.laterCheckbox = this.page.getByRole("checkbox", { name: "Later" });

    this.naCheckbox = this.page.getByRole("checkbox", { name: "N/A" });

    this.newCaseCheckbox = this.page.getByRole("checkbox", {
      name: "New Case",
    });
  }

  private getCalendarButton(): Locator {
    return this.dateTimeInput
      .locator('xpath=ancestor::*[.//button][1]')
      .getByRole("button");
  }
  async openCreateAppointment(patientIdentifier?: string) {
    const rows = this.page.locator("table tbody tr");
    await rows.first().waitFor({ state: "visible" });

    let patientRow: Locator;
    if (patientIdentifier) {
      patientRow = rows.filter({ hasText: patientIdentifier }).first();
    } else {
      const rowCount = await rows.count();
      const randomIndex = Math.floor(Math.random() * rowCount);
      patientRow = rows.nth(randomIndex);
    }

    await patientRow.waitFor({ state: "visible" });
    await patientRow.locator("button").last().click();

    await this.page.locator('[role="menu"]').waitFor();

    await this.createAppointmentOption.click();

    await this.page
      .getByRole("heading", {
        name: "Appointment Registration",
      })
      .waitFor();
  }

  async selectPatient() {
    await this.patientInput.click();

    const options = this.page.locator("mat-option");

    await expect(options.first()).toBeVisible();

    const count = await options.count();
    const randomIndex = Math.floor(Math.random() * count);

    await options.nth(randomIndex).click();
  }

  async fillAppointmentForm() {
    await this.page.locator(".ngx-overlay")
      .waitFor({ state: "hidden" });

    await this.newCaseCheckbox.check();

    const calendarButton = this.getCalendarButton();

    await expect(this.dateTimeInput).toBeVisible();
    await expect(calendarButton).toBeVisible();

    await calendarButton.click();

    await expect(
      this.page.locator(".owl-dt-container")
    ).toBeVisible();

    const calendarCells = this.page.locator(".owl-dt-calendar-cell");
    const todayCell = this.page.locator(".owl-dt-calendar-cell-today");
    await expect(todayCell).toBeVisible();

    const todayIndex = await todayCell.evaluate((today) => {
      const cell = today.closest(".owl-dt-calendar-cell");
      if (!cell) return -1;

      const cells = Array.from(
        cell.parentElement!.parentElement!.querySelectorAll(
          ".owl-dt-calendar-cell",
        ),
      );
      return cells.indexOf(cell);
    });

    if (todayIndex < 0) {
      throw new Error("Could not identify today's appointment date in the calendar.");
    }

    const totalCells = await calendarCells.count();
    let futureDateSelected = false;

    // Select the next enabled calendar day after today.
    for (let index = todayIndex + 1; index < totalCells; index++) {
      const cell = calendarCells.nth(index);
      const isDisabled = await cell.evaluate((element) =>
        element.classList.contains("owl-dt-calendar-cell-disabled"),
      );

      if (!isDisabled) {
        await cell.locator(".owl-dt-calendar-cell-content").click();
        futureDateSelected = true;
        break;
      }
    }

    if (!futureDateSelected) {
      throw new Error("No enabled future appointment date is available.");
    }


    await this.page.getByRole("button", { name: "Set" }).click();

    await expect(this.dateTimeInput).toHaveValue(/.+/);

    // Close the date picker using Escape
    await this.page.keyboard.press("Escape");

    const calendarPopup = this.page.locator(".owl-dt-container");

    await expect(calendarPopup).toBeHidden();

    // Now proceed to doctor selection
    await this.doctorField.click();

    const doctorOptions = this.page.locator("mat-option");

    await expect(doctorOptions.first()).toBeVisible();

    const selectedDoctor = (
      await doctorOptions.first().innerText()
    ).trim();

    await doctorOptions.first().click();

    console.log(`Selected doctor: ${selectedDoctor}`);

    const availableTimeSlots = this.page.getByRole("listbox", {
      name: /Available appointment time slots/i,
    });
    const availableSlots = availableTimeSlots.getByRole("option");
    const slotCount = await availableSlots.count();
    if (slotCount > 0) {
      const availableMessage = this.page.getByText(/Slot is available:/i);
      let foundAvailableSlot = false;

      for (let index = 0; index < slotCount; index++) {
        await availableSlots.nth(index).click();
        try {
          await expect(availableMessage).toBeVisible({ timeout: 1500 });
          foundAvailableSlot = true;
          break;
        } catch {
          // The slot was occupied; try the next option from the available slots list.
        }
      }

      if (!foundAvailableSlot) {
        throw new Error("No available appointment time slot could be selected.");
      }
    }



    // Select Appointment Color Tag
    const dialog = this.page.getByRole("dialog");

    const colorTagDropdown = dialog.getByRole("combobox", {
      name: "Select Priority",
    });

    await colorTagDropdown.click();

    const colorOptions = this.page.locator(
      ".cdk-overlay-pane mat-option"
    );

    await expect(colorOptions.first()).toBeVisible();

    const selectedColor = (
      await colorOptions.first().innerText()
    ).trim();

    await colorOptions.first().click();

    console.log(`Selected appointment color: ${selectedColor}`);

    // The priority picker remains open after selection; close it before opening chair options.
    await this.page.keyboard.press("Escape");
    await colorOptions.first().waitFor({ state: "hidden" });
    await this.chairField.click();

    const chairOption = this.page
      .getByRole("listbox")
      .getByRole("option", { name: "CHAIR 1", exact: true });
    await expect(chairOption).toBeVisible();
    await chairOption.click();


    await expect(this.modeOfPayment).toBeVisible();


    // Select Mode of Payment
    await expect(this.modeOfPayment).toBeVisible();

    await this.modeOfPayment.click();

    // Wait for payment dropdown options
    const cashOption = this.page.getByRole("option", {
      name: "CASH",
      exact: true,
    });
    const paymentListbox = this.page
      .getByRole("listbox")
      .filter({ has: cashOption });

    await expect(paymentListbox).toBeVisible();

    // Select CASH
    const scopedCashOption = paymentListbox.getByRole("option", {
      name: "CASH",
      exact: true,
    });

    await expect(scopedCashOption).toBeVisible();
    await scopedCashOption.click();

    // Enter consultation fees
    const randomFees = Math.floor(Math.random() * 200) + 100;

    await this.consultationFees.fill(randomFees.toString());

  }

  async saveAppointment() {
    await this.saveButton.click();
  }


  async showAllAppointments() {

    await this.todayFilter.click();

    const menu = this.page.getByRole("menu");

    await expect(menu).toBeVisible();

    // Select This Month instead of ALL
    const thisMonthOption = menu.getByRole("menuitem", {
      name: "This Month",
      exact: true
    });

    await expect(thisMonthOption).toBeVisible();

    await thisMonthOption.click();

    await expect(menu).toBeHidden();

    // Wait for appointment data
    await this.page.locator("table tbody tr").first().waitFor();

  }


  async openEditAppointment() {
    await this.showAllAppointments();

    const latestRow = this.page.locator("table tbody tr").first();

    await expect(latestRow).toBeVisible();

    await latestRow.locator("button").last().click();

    await this.page.locator('[role="menu"]').waitFor();

    await this.editAppointmentOption.click();

    await expect(
      this.page.getByRole("heading", { name: /appointment/i }),
    ).toBeVisible();
  }

  async changeAppointmentDateToNextDay() {
    const calendarButton = this.getCalendarButton();

    await expect(calendarButton).toBeVisible();
    await calendarButton.click();

    await expect(
      this.page.locator(".owl-dt-container")
    ).toBeVisible();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const day = tomorrow.getDate().toString();

    await this.page
      .locator(".owl-dt-calendar-cell-content")
      .filter({ hasText: day })
      .first()
      .click();

    await this.page.getByRole("button", { name: "Set" }).click();

    await this.page.locator("body").click({
      position: { x: 0, y: 0 }
    });
  }

  async updateAppointment() {
    await this.updateButton.click();

    await this.page.waitForLoadState("networkidle");

    await expect(
      this.page.getByRole("heading", { name: "Update Appointment" }),
    ).toBeHidden();
  }

  async deleteAppointment() {
    await this.showAllAppointments();

    const statusFilter = this.page.getByRole("button", { name: "By Status" });
    await statusFilter.click();
    const statusMenu = this.page.getByRole("menu");
    await expect(statusMenu).toBeVisible();

    const statusOptions = statusMenu.getByRole("menuitem");
    const statusOptionCount = await statusOptions.count();
    let deletableStatusOption: Locator | undefined;

    for (let index = 0; index < statusOptionCount; index++) {
      const option = statusOptions.nth(index);
      const text = (await option.innerText()).trim();
      if (/^(not confirmed|unconfirmed|unconfirm)$/i.test(text)) {
        deletableStatusOption = option;
        break;
      }
    }

    if (!deletableStatusOption) {
      await this.page.keyboard.press("Escape");
      throw new Error("The status filter has no Unconfirmed option.");
    }

    await deletableStatusOption.click();
    await expect(statusMenu).toBeHidden();

    const rows = this.page.locator("table tbody tr");
    await expect(rows.first()).toBeVisible();

    let deletedRowText: string | undefined;
    while (!deletedRowText) {
      const rowCount = await rows.count();

      for (let index = 0; index < rowCount; index++) {
        const row = rows.nth(index);
        const statusCells = row.locator("td");
        if ((await statusCells.count()) < 7) continue;

        const appointmentStatus = (await statusCells.nth(5).innerText()).trim();
        const paymentStatus = (await statusCells.nth(6).innerText()).trim();

        if (
          !/^(not confirmed|unconfirmed|unconfirm)$/i.test(appointmentStatus) &&
          !/^(not confirmed|unconfirmed|unconfirm)$/i.test(paymentStatus)
        ) {
          continue;
        }

        await row.locator("button").last().click();

        const menu = this.page.getByRole("menu");
        await expect(menu).toBeVisible();

        const deleteOption = menu.getByRole("menuitem", {
          name: /delete appointment/i,
        });

        if (await deleteOption.isEnabled()) {
          deletedRowText = (await row.innerText()).trim();
          await deleteOption.click();
          break;
        }

        await this.page.keyboard.press("Escape");
        await expect(menu).toBeHidden();
      }

      if (!deletedRowText) {
        const nextPage = this.page.getByRole("button", { name: "Next page" });
        if (!(await nextPage.isEnabled())) break;
        await nextPage.click();
        await expect(rows.first()).toBeVisible();
      }
    }

    if (!deletedRowText) {
      throw new Error(
        "No Unconfirmed appointment is available. Create one from the patient profile in the mobile app before running this test.",
      );
    }

    await this.page.getByText("Are You Sure?").waitFor();

    await this.page.getByRole("button", { name: "Delete" }).click();

    await this.page.waitForLoadState("networkidle");
    await expect(this.page.getByText("Are You Sure?")).toBeHidden();

    const refreshIcon = this.page.locator('mat-icon:has-text("refresh")');
    await refreshIcon.click();
    await this.page.locator(".ngx-overlay").waitFor({ state: "hidden" }).catch(() => {});

    await expect(rows.filter({ hasText: deletedRowText })).toHaveCount(0);
  }
  async selectMenuOption(buttonName: string, optionName: string) {
    const button = this.page.getByRole("button", { name: buttonName });

    await button.click();

    const menu = this.page.getByRole("menu");
    await expect(menu).toBeVisible();

    const option = menu.getByRole("menuitem", {
      name: optionName,
      exact: true,
    });

    await expect(option).toBeVisible();
    await option.click();

    // wait for overlay to close
    await this.page
      .locator(".cdk-overlay-backdrop")
      .waitFor({ state: "hidden" })
      .catch(() => { });
  }
  async hasGreenConfirmedAppointment() {
    await this.page.locator("table tbody tr").first().waitFor({
      state: "visible",
    });

    await this.selectMenuOption("Today", "Custom");
    await this.selectMenuOption("By Status", "Confirm");

    const eligibleRows = this.page
      .locator("table tbody tr")
      .filter({ has: this.page.locator("td:nth-child(5) .text-success") })
      .filter({ has: this.page.getByText("Confirm", { exact: true }) });

    return (await eligibleRows.count()) > 0;
  }

  async openProvisionalDiagnosisFlow() {
    await this.page.locator("table tbody tr").first().waitFor({
      state: "visible",
    });

    // ✅ Today → All
    await this.selectMenuOption("Today", "Custom");

    // ✅ By Status → Confirm
    await this.selectMenuOption("By Status", "Confirm");

    // ✅ Open 3-dot menu
    const row = await this.getGreenConfirmAppointment();

    const actionButton = row.locator("button").last();

    await expect(actionButton).toBeVisible();
    await actionButton.click();

    // ✅ Wait for overlay menu
    const menu = this.page.getByRole("menu");
    await expect(menu).toBeVisible();

    // ✅ Click "New provisional"
    const menuItem = this.page
      .locator(".cdk-overlay-pane")
      .getByRole("menuitem", { name: /provisional diagnosis/i });

    await expect(menuItem).toBeVisible();
    await menuItem.click();
  }

  async clickAddIcon() {
    // 🔥 FIX: wait for loader & overlay
    await this.waitForNoOverlay();

    // ✅ Ensure icon is visible
    await expect(this.addIcon).toBeVisible();

    // ✅ Scroll (extra safety)
    await this.addIcon.scrollIntoViewIfNeeded();

    // ✅ Click
    await this.addIcon.click();

    // ✅ Wait for dialog
    await expect(this.dialogTitle).toBeVisible();
  }

  async selectPatientFromDropdown() {
    await this.patientInput.click();
    await expect(this.dropdownOptions.first()).toBeVisible();

    return await this.selectRandomDropdownOption();
  }

  async openCaseIdDropdown() {
    await expect(this.caseIdInput).toBeVisible();

    await this.caseIdInput.click();

    await expect(this.dropdownOptions.first()).toBeVisible();
  }

  // NEW FLOW METHODS

  async selectRandomDropdownOption() {
    const count = await this.dropdownOptions.count();

    if (count === 0) {
      throw new Error("No dropdown options found");
    }

    const randomIndex = Math.floor(Math.random() * count);

    const selectedOption = this.dropdownOptions.nth(randomIndex);

    const value = await selectedOption.innerText();

    await selectedOption.click();

    console.log(`✅ Selected option: ${value}`);

    return value;
  }

  async selectRandomDateTime() {
    const now = new Date();

    now.setDate(now.getDate() + Math.floor(Math.random() * 5) + 1);
    now.setHours(10 + Math.floor(Math.random() * 8));
    now.setMinutes(Math.random() > 0.5 ? 0 : 30);

    const formatted = now.toLocaleString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    await expect(this.dateTimeInput).toBeVisible();

    await this.dateTimeInput.fill("");
    await this.dateTimeInput.fill(formatted);

    await this.dateTimeInput.press("Tab");

    console.log(`📅 Selected DateTime: ${formatted}`);

    return formatted;
  }

  async selectCaseId() {
    return await this.selectRandomDropdownOption();
  }

  async selectAppointmentDateTime() {
    await this.page.getByText("Appointment Date & Time").locator("..").click();

    await this.page.locator(".owl-dt-calendar").waitFor();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = tomorrow.getDate().toString();

    await this.page
      .locator(".owl-dt-calendar-cell-content")
      .filter({ hasText: day })
      .first()
      .click();

    await this.page.getByRole("button", { name: "Set" }).click();
  }

  async openDoctorDropdown() {
    await expect(this.doctorField).toBeVisible();

    await this.doctorField.click();

    await expect(this.dropdownOptions.first()).toBeVisible();
  }

  async selectDoctor() {
    return await this.selectRandomDropdownOption();
  }

  async openColourDropdown() {
    const priorityDropdown = this.page
      .getByRole("dialog")
      .getByRole("combobox", {
        name: "Select Priority",
      });

    await expect(priorityDropdown).toBeVisible();

    await priorityDropdown.click();

    await expect(this.dropdownOptions.first()).toBeVisible();
  }

  async selectColour() {
    const options = this.page.locator("mat-option");

    const count = await options.count();
    const randomIndex = Math.floor(Math.random() * count);

    const option = options.nth(randomIndex);
    const value = await option.innerText();

    await option.click();

    console.log(`🎨 Selected colour: ${value}`);

    return value;
  }

  async openChairDropdown() {
    await this.page.getByText("Select Chair For Patient").locator("..").click();

    await expect(this.dropdownOptions.first()).toBeVisible();
  }

  async selectChair() {
    return await this.selectRandomDropdownOption();
  }

  async openModeOfPaymentDropdown() {
    await this.page.getByText("Mode Of Payment").locator("..").click();

    await expect(this.dropdownOptions.first()).toBeVisible();
  }

  async selectModeOfPayment() {
    const paymentOptions = this.dropdownOptions;

    await expect(paymentOptions.first()).toBeVisible();

    const count = await paymentOptions.count();

    if (count === 0) {
      throw new Error("No payment methods available");
    }

    const randomIndex = Math.floor(Math.random() * count);

    const selectedOption = paymentOptions.nth(randomIndex);

    const value = (await selectedOption.innerText()).trim();

    await selectedOption.click();

    console.log(`💳 Selected payment method: ${value}`);

    return value;
  }

  async fillConsultationFees() {
    const randomFees = Math.floor(Math.random() * 200) + 100;

    await this.consultationFees.fill(randomFees.toString());
  }

  //  NEW CHECKBOX

  async selectLaterCheckbox() {
    if (!(await this.laterCheckbox.isChecked())) {
      await this.laterCheckbox.check();
    }
  }

  async selectNACheckbox() {
    if (!(await this.naCheckbox.isChecked())) {
      await this.naCheckbox.check();
    }
  }

  async selectNewCaseCheckbox() {
    await expect(this.newCaseCheckbox).toBeVisible();
    await this.newCaseCheckbox.check();
  }

  async createAppointmentFlow(paymentType: PaymentType = "FULL") {
    console.log(`🚀 Creating appointment with type: ${paymentType}`);

    if (paymentType === "NEW_CASE") {
      await this.selectNewCaseCheckbox();
    }

    await this.selectPatientFromDropdown();
    await expect(this.patientInput).toHaveValue(/.+/);

    if (paymentType !== "NEW_CASE") {
      await this.openCaseIdDropdown();
      await this.selectCaseId();
    }

    await this.selectRandomDateTime();

    await this.openDoctorDropdown();
    await this.selectDoctor();

    await this.openColourDropdown();
    await this.selectColour();

    await this.openChairDropdown();
    await this.selectChair();

    switch (paymentType) {
      case "LATER":
        await this.selectLaterCheckbox();
        break;

      case "NA":
        await this.selectNACheckbox();
        break;

      case "FULL":
      case "NEW_CASE":
        await this.openModeOfPaymentDropdown();
        await this.selectModeOfPayment();
        await this.fillConsultationFees();
        break;
    }

    await this.page.getByRole("button", { name: "Save" }).click();

    // Optional: wait for dialog close
    await this.page.waitForTimeout(1000);
  }
  async waitForNoOverlay() {
    // loader
    await this.page
      .locator(".ngx-overlay")
      .waitFor({ state: "hidden" })
      .catch(() => { });

    // angular backdrop
    const overlay = this.page.locator(".cdk-overlay-backdrop");

    if (await overlay.isVisible().catch(() => false)) {
      await this.page.keyboard.press("Escape");
      await overlay.waitFor({ state: "hidden" }).catch(() => { });
    }
  }

  async getGreenConfirmAppointment() {
    const rows = this.page.locator("table tbody tr");

    await expect(rows.first()).toBeVisible();

    // Green date/time must be inside column 5
    const eligibleRows = rows.filter({
      has: this.page.locator(
        'td:nth-child(5) .text-success'
      )
    }).filter({
      has: this.page.getByText("Confirm", { exact: true })
    });

    const count = await eligibleRows.count();

    if (count === 0) {
      throw new Error(
        "No confirmed appointment with green date/time found."
      );
    }

    const selectedRow = eligibleRows.first();

    await expect(selectedRow).toBeVisible();

    console.log(
      "Selected green confirmed appointment:",
      await selectedRow.innerText()
    );

    return selectedRow;
  }

}
