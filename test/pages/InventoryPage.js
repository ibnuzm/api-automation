const { By, until } = require("selenium-webdriver");

class InventoryPage {
    constructor(driver) {
        this.driver = driver;
        this.title = By.className("title");
        this.visualTarget = By.className("inventory_container");
    }

    async waitUntilLoaded() {
        await this.driver.wait(until.elementLocated(this.title), 10000);
    }

    async getTitle() {
        return this.driver.findElement(this.title).getText();
    }
}

module.exports = InventoryPage;
