export class LoginPage {
  constructor(page) {
    this.page = page;
    this.user = page.getByTestId("username");
    this.password = page.getByTestId("password");
    this.loginButton = page.getByTestId("login-button");
    this.error = page.getByTestId("error");
  }

  async enter(user, password) {
    await this.user.fill(user);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}
