import { chromium } from 'playwright';
import fs from 'fs';

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  const url = "https://letters.thedankoe.com/p/the-future-of-work-when-work-is-meaningless";
  console.log(`Navigating to ${url}...`);
  
  await page.goto(url, { waitUntil: 'networkidle' });
  
  // Wait a bit more
  await page.waitForTimeout(5000);
  
  const stats = await page.evaluate(() => {
    return {
      bodyLength: document.body.innerText.length,
      articleFound: !!document.querySelector('article'),
      articleTextLength: document.querySelector('article')?.innerText.length || 0,
      visibleText: document.body.innerText.substring(0, 200)
    };
  });
  
  console.log("Render Stats:", stats);
  
  // Try to generate PDF again and check size
  await page.pdf({ path: 'debug_check.pdf', format: 'A4' });
  const size = fs.statSync('debug_check.pdf').size;
  console.log(`Generated PDF size: ${size} bytes`);
  
  await browser.close();
}
run();
