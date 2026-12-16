export class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.checkoutButton = page.getByTestId("checkout");
    this.name = page.getByTestId("firstName");
    this.lastName = page.getByTestId("lastName");
    this.postalCode = page.getByTestId("postalCode");
    this.continueButton = page.getByTestId("continue");
    this.finishButton = page.getByTestId("finish");
    this.finalMessage = page.getByTestId("complete-header");
  }

  async fillData(name, lastName, postalCode) {
    await this.name.fill(name);
    await this.lastName.fill(lastName);
    await this.postalCode.fill(postalCode);
    await this.continueButton.click();
  }
}
