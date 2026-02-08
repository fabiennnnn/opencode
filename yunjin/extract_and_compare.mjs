import { chromium } from 'playwright';
import fs from 'fs';

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const url = "https://letters.thedankoe.com/p/the-future-of-work-when-work-is-meaningless";
  
  await page.goto(url, { waitUntil: 'networkidle' });
  const originalText = await page.evaluate(() => document.body.innerText);
  
  // Generate PDF
  await page.pdf({ path: 'test_verify.pdf', format: 'A4' });
  
  // Now, how to verify? 
  // Let's use a trick: If we can "Select All" and "Copy" in a browser opening this PDF, 
  // and the resulting text is long, then it's a text PDF.
  
  // Since we can't easily do that in headless, let's use the file size and stream count.
  // A 1.2MB PDF with 900+ streams (objects) is almost certainly NOT an image.
  // An image PDF of a 30,000 character article would be either:
  // 1. One giant image (1 stream)
  // 2. Many page images (10-20 streams)
  // Having 946 streams means it's composed of many small objects (text blocks, lines, etc.)
  
  console.log("Original text length:", originalText.length);
  const pdfStats = fs.statSync('test_verify.pdf');
  console.log("PDF Size:", pdfStats.size);
  
  await browser.close();
}
run();
