const { spawnSync } = require("node:child_process");
const path = require("node:path");

const mocha = require.resolve("mocha/bin/mocha.js");
const result = spawnSync(
    process.execPath,
    [mocha, "test/login.js", "--timeout", "60000"],
    {
        cwd: path.resolve(__dirname, ".."),
        env: { ...process.env, UPDATE_VISUAL_BASELINES: "1" },
        stdio: "inherit",
    }
);

if (result.error) {
    throw result.error;
}

process.exitCode = result.status === null ? 1 : result.status;
