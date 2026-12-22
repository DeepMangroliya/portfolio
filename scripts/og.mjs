// Renders scripts/og.html to public/og.png (1200x630) with local headless Chrome.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(fileURLToPath(import.meta.url), '../..');
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
execFileSync(chrome, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1200,630', '--virtual-time-budget=2000',
  `--screenshot=${resolve(root, 'public/og.png')}`,
  `file://${resolve(root, 'scripts/og.html')}`,
], { stdio: 'inherit' });
