
import { Page, Locator, expect } from "@playwright/test";

export class LoginPage {
  readonly page: Page;

  readonly tenantInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Tenant-ID is an Angular Material combobox
    this.tenantInput = page.getByRole("combobox", {
      name: "Tenant-ID"
    });

    this.usernameInput = page.getByRole("textbox", {
      name: "Username"
    });

    this.passwordInput = page.getByRole("textbox", {
      name: "Password"
    });

    this.loginButton = page.getByRole("button", {
      name: /login/i
    });
  }

  async navigate() {
    await this.page.goto("/login");
  }

  async login(
    tenant: string,
    username: string,
    password: string
  ) {

    // Check if already logged in
    const isLoggedIn = await this.page
      .getByText("Business Insights")
      .isVisible()
      .catch(() => false);

    if (isLoggedIn) {
      console.log("Already logged in → skipping login");
      return;
    }

    // Navigate to login page
    await this.navigate();

    await expect(this.tenantInput).toBeVisible();

    await this.tenantInput.fill(tenant);
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);

    await this.loginButton.click();

    await this.verifyLoginSuccess();
  }

  async verifyLoginSuccess() {
    await expect(
      this.page.getByText("Business Insights")
    ).toBeVisible({ timeout: 15000 });
  }
}
