import { chromium } from 'playwright';
import path from 'path';

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  console.log("Navigating to article...");
  try {
    await page.goto("https://letters.thedankoe.com/p/the-future-of-work-when-work-is-meaningless", { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 
    });
    console.log("Page loaded (domcontentloaded).");
  } catch (e) {
    console.log("Initial goto failed or timed out, but proceeding to wait for article...");
  }
  
  // Wait for the main article content to appear
  console.log("Waiting for article selector...");
  await page.waitForSelector('article', { timeout: 30000 });
  console.log("Article selector found.");

  // Handle potential overlays/popups
  await page.evaluate(() => {
    const selectors = [
      '.pwa-install-banner', 
      '.subscribe-overlay', 
      '#paywall-banner', 
      '.modal',
      '.topbar', // Maybe hide topbar for cleaner PDF
      '.nav-wrapper'
    ];
    selectors.forEach(s => {
      const elements = document.querySelectorAll(s);
      elements.forEach(el => {
        el.style.display = 'none';
      });
    });
  });

  const pdfPath = path.resolve('test_article.pdf');
  console.log("Generating PDF at:", pdfPath);
  
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
  });

  console.log("PDF generated successfully.");

  const title = await page.title();
  const textContent = await page.evaluate(() => document.querySelector('article')?.innerText);
  console.log("Article Title:", title);
  console.log("Article text length (from browser):", textContent?.length);
  console.log("First 100 chars of text:", textContent?.substring(0, 100));

  await browser.close();
}

run().catch(err => {
  console.error("Error during PDF generation:", err);
  process.exit(1);
});
