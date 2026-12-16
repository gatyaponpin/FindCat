import puppeteer from '/home/einoshin/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';

const browser = await puppeteer.launch({ executablePath: '/snap/bin/chromium', headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 420, height: 820, deviceScaleFactor: 2 });
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });

for (let i = 0; i < 20; i++) {
  const buttons = await page.$$('button.box:not([disabled])');
  if (!buttons.length) break;
  await buttons[i % buttons.length].click();
  await new Promise((r) => setTimeout(r, 450));
  const won = await page.evaluate(() => document.querySelector('.message--won') !== null);
  if (won) break;
}
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: '/home/einoshin/company/develop/FindCat/app/.hallmark/shots/win-375.png' });
await browser.close();
console.log('ok');
