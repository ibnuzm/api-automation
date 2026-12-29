const assert = require("node:assert/strict");
const { Builder } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const LoginPage = require("../pages/LoginPage");
const InventoryPage = require("../pages/InventoryPage");
const { compareScreenshot } = require("../support/visualRegression");

const credentials = {
    valid: { username: "standard_user", password: "secret_sauce" },
    invalidUsername: { username: "invalid_user", password: "secret_sauce" },
    wrongPassword: { username: "standard_user", password: "wrong_password" },
    lockedUser: { username: "locked_out_user", password: "secret_sauce" },
};

describe("SauceDemo login", function () {
    this.timeout(60000);

    let driver;
    let loginPage;

    beforeEach(async function () {
        const options = new chrome.Options()
            .addArguments("--headless=new")
            .addArguments("--disable-gpu")
            .addArguments("--remote-debugging-port=0")
            .addArguments("--window-size=1365,900");

        driver = await new Builder()
            .forBrowser("chrome")
            .setChromeOptions(options)
            .build();
        await driver.manage().window().setRect({ width: 1365, height: 900 });
        loginPage = new LoginPage(driver);
        await loginPage.open();
    });

    afterEach(async function () {
        if (driver) {
            await driver.quit();
            driver = null;
        }
    });

    it("login berhasil dengan kredensial valid", async function () {
        await loginPage.login(
            credentials.valid.username,
            credentials.valid.password
        );

        const inventoryPage = new InventoryPage(driver);
        await inventoryPage.waitUntilLoaded();
        assert.strictEqual(await inventoryPage.getTitle(), "Products");
        assert.match(await driver.getCurrentUrl(), /\/inventory\.html$/);
        await compareScreenshot(driver, "login-success", inventoryPage.visualTarget);
    });

    it("menolak username yang tidak valid", async function () {
        await loginPage.login(
            credentials.invalidUsername.username,
            credentials.invalidUsername.password
        );

        assert.strictEqual(
            await loginPage.getErrorMessage(),
            "Epic sadface: Username and password do not match any user in this service"
        );
        assert.equal(await loginPage.isVisible(), true);
        await compareScreenshot(driver, "invalid-username", loginPage.visualTarget);
    });

    it("menolak password yang salah", async function () {
        await loginPage.login(
            credentials.wrongPassword.username,
            credentials.wrongPassword.password
        );

        assert.strictEqual(
            await loginPage.getErrorMessage(),
            "Epic sadface: Username and password do not match any user in this service"
        );
        assert.equal(await loginPage.isVisible(), true);
        await compareScreenshot(driver, "wrong-password", loginPage.visualTarget);
    });

    it("menolak locked_out_user", async function () {
        await loginPage.login(
            credentials.lockedUser.username,
            credentials.lockedUser.password
        );

        assert.strictEqual(
            await loginPage.getErrorMessage(),
            "Epic sadface: Sorry, this user has been locked out."
        );
        assert.equal(await loginPage.isVisible(), true);
        await compareScreenshot(driver, "locked-out-user", loginPage.visualTarget);
    });
});
