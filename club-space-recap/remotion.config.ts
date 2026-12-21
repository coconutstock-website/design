import fs from 'fs';
import { Config } from '@remotion/cli/config';

// Source assets live in ./assets (raw-footage, photos, fonts, branding, music).
Config.setPublicDir('./assets');
Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setConcurrency(4);

// Use a locally installed Chrome Headless Shell when one is present (cloud sandbox);
// otherwise Remotion downloads its own.
const LOCAL_SHELL = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(LOCAL_SHELL)) Config.setBrowserExecutable(LOCAL_SHELL);
