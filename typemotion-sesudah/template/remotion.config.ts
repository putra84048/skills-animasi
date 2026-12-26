/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
// Without this, jpeg frames give a full-range bt470bg file (yuvj420p) that players read differently.
Config.setColorSpace("bt709");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// One setting for every command: stills, renders and the check scripts all use this browser.
if (process.env.REEL_BROWSER) Config.setBrowserExecutable(process.env.REEL_BROWSER);
