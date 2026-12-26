// All configuration options: https://remotion.dev/docs/config
import fs from "node:fs";
import os from "node:os";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Browser: local.json {"browserExecutable": "..."} wins; on a Mac, Google Chrome is used when installed
// (Remotion's own headless browser can crash with "Target closed" on recent macOS); otherwise Remotion's own.
const local = fs.existsSync("local.json") ? JSON.parse(fs.readFileSync("local.json", "utf8")) : {};
const MAC_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = local.browserExecutable ?? (process.platform === "darwin" && fs.existsSync(MAC_CHROME) ? MAC_CHROME : null);
if (browser) Config.setBrowserExecutable(browser);

// About 80 % of the CPU cores (Remotion uses half by default).
Config.setConcurrency(Math.max(1, Math.round(os.cpus().length * 0.8)));
