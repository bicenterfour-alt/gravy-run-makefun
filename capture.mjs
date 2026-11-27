// Take the entry's screenshots: serve game/, drive headless Chrome to each posed scene in shots.json, save the PNGs.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = process.argv[2] ?? '8101';
const shots = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));
for (const shot of shots) {
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--window-size=1280,480', '--virtual-time-budget=5000',
    `--screenshot=${new URL('./screenshots/' + shot.name, import.meta.url).pathname.replace(/^\//, '')}`,
    `http://localhost:${port}/${shot.query}`,
  ], { stdio: 'ignore' });
  console.log('captured', shot.name);
}
