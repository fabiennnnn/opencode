import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("https://letters.thedankoe.com/p/the-future-of-work-when-work-is-meaningless", { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('article');
  
  const textContent = await page.evaluate(() => document.querySelector('article')?.innerText);
  console.log("Text snippet (500-1500 chars):", textContent?.substring(500, 1500));
  
  await browser.close();
}
run();
