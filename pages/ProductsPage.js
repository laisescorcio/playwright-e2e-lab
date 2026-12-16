export class ProductsPage {
  constructor(page) {
    this.page = page;
    this.title = page.getByTestId("title");
    this.cartIcon = page.getByTestId("shopping-cart-link");
    this.cartBadge = page.getByTestId("shopping-cart-badge");
  }

  async addToCart(product) {
    await this.page.getByTestId(`add-to-cart-${product}`).click();
  }

  async goToCart() {
    await this.cartIcon.click();
  }
}
