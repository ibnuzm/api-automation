const { By, until } = require("selenium-webdriver");

class LoginPage {
    constructor(driver) {
        this.driver = driver;
        this.username = By.id("user-name");
        this.password = By.id("password");
        this.loginButton = By.id("login-button");
        this.errorMessage = By.css('[data-test="error"]');
        this.visualTarget = By.className("login_wrapper");
    }

    async open() {
        await this.driver.get("https://www.saucedemo.com/");
        await this.driver.wait(until.elementLocated(this.username), 10000);
    }

    async login(username, password) {
        await this.driver.findElement(this.username).sendKeys(username);
        await this.driver.findElement(this.password).sendKeys(password);
        await this.driver.findElement(this.loginButton).click();
    }

    async getErrorMessage() {
        const error = await this.driver.wait(
            until.elementLocated(this.errorMessage),
            10000
        );
        return error.getText();
    }

    async isVisible() {
        return this.driver.findElement(this.loginButton).isDisplayed();
    }
}

module.exports = LoginPage;
