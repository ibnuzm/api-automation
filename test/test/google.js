const assert = require("assert");
const { Builder, By, until } = require("selenium-webdriver");
describe("Open Google", function () {
    let driver;

    it("Should success login to Saucedemo", async function () {
        //  this.timeout(9000); 
        const response = await fetch("https://belajar-bareng.onrender.com/");
        driver = await new Builder().forBrowser("chrome").build();
        // 1. Buka web nya
        await driver.get("https://belajar-bareng.onrender.com/");
        // 2. Isi username dan password
        let username = await driver.findElement({ id: "username" });
        let password = await driver.findElement({ id: "password" });
        let loginbutton = await driver.findElement({ id: "sign-in-submit" });

        await username.sendKeys("belajarbareng");
        await password.sendKeys("belajarbareng");    
        await loginbutton.click();

        assert.strictEqual(response.status, 200);
        await driver.wait(until.urlContains("/users"), 10000);
        assert.ok((await driver.getCurrentUrl()).endsWith("/users"));
    });

    it("Add user baru arman", async function () {
        // Klik tombol Add setelah login berhasil
        let addButton = await driver.findElement(By.id("add-user-button"));
        await addButton.click();

        // Isi username dan age
        let username = await driver.findElement({ id: "add-username" });
        let password = await driver.findElement({ id: "add-user-age" });
        let loginbutton = await driver.findElement({ id: "submit-new-user" });

        await username.sendKeys("arman");
        await password.sendKeys("25");    
        await loginbutton.click();

        assert.ok((await driver.getCurrentUrl()).endsWith("/add"));
        await driver.quit();
    });
});