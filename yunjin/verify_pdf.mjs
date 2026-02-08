import { chromium } from 'playwright';
import path from 'path';

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const pdfPath = 'file://' + path.resolve('test_article.pdf');
  console.log("Opening PDF at:", pdfPath);
  
  await page.goto(pdfPath);
  await page.waitForTimeout(5000); // Give it time to render in the viewer

  // In Chromium, the PDF viewer is an extension. 
  // We might not be able to access the DOM inside it easily, 
  // but accessibility tree often shows the text if it's a text-based PDF.
  const snapshot = await page.accessibility.snapshot();
  
  // Look for text in the snapshot
  const snapshotStr = JSON.stringify(snapshot);
  const hasText = snapshotStr.includes("future") || snapshotStr.includes("meaningless");
  
  console.log("Accessibility snapshot contains expected text:", hasText);
  if (hasText) {
    console.log("Verification SUCCESS: PDF contains extractable text.");
  } else {
    console.log("Verification FAILURE or INCONCLUSIVE: Text not found in accessibility snapshot.");
    // Log a bit of the snapshot for debugging
    console.log("Snapshot excerpt:", snapshotStr.substring(0, 500));
  }

  await browser.close();
}

run().catch(console.error);
