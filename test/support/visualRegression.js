const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const pixelmatch = require("pixelmatch");
const { PNG } = require("pngjs");

const baselineDirectory = path.resolve(__dirname, "..", "visual-baselines");
const diffDirectory = path.resolve(__dirname, "..", "visual-diffs");

async function compareScreenshot(driver, name, target) {
    await driver.executeScript(`
        const style = document.createElement("style");
        style.textContent = "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }";
        document.head.appendChild(style);
    `);

    const element = await driver.findElement(target);
    const actual = PNG.sync.read(
        Buffer.from(await element.takeScreenshot(), "base64")
    );
    const baselinePath = path.join(baselineDirectory, `${name}.png`);

    if (process.env.UPDATE_VISUAL_BASELINES === "1") {
        fs.mkdirSync(baselineDirectory, { recursive: true });
        fs.writeFileSync(baselinePath, PNG.sync.write(actual));
        return;
    }

    assert.ok(
        fs.existsSync(baselinePath),
        `Missing visual baseline ${baselinePath}. Run "npm run visual:update" to create or update baselines.`
    );

    const expected = PNG.sync.read(fs.readFileSync(baselinePath));
    assert.equal(
        actual.width,
        expected.width,
        `Visual regression for ${name}: screenshot width changed`
    );
    assert.equal(
        actual.height,
        expected.height,
        `Visual regression for ${name}: screenshot height changed`
    );

    const diff = new PNG({ width: actual.width, height: actual.height });
    const differentPixels = pixelmatch(
        expected.data,
        actual.data,
        diff.data,
        actual.width,
        actual.height,
        { threshold: 0.1 }
    );
    const allowedDifferentPixels = Math.floor(
        actual.width * actual.height * 0.005
    );

    if (differentPixels > allowedDifferentPixels) {
        fs.mkdirSync(diffDirectory, { recursive: true });
        fs.writeFileSync(
            path.join(diffDirectory, `${name}-diff.png`),
            PNG.sync.write(diff)
        );
        fs.writeFileSync(
            path.join(diffDirectory, `${name}-actual.png`),
            PNG.sync.write(actual)
        );
    }

    assert.ok(
        differentPixels <= allowedDifferentPixels,
        `Visual regression for ${name}: ${differentPixels} pixels differ (maximum ${allowedDifferentPixels}). See test/visual-diffs/.`
    );
}

module.exports = { compareScreenshot };
