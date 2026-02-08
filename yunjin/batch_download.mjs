import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function run() {
  const outputDir = path.resolve('dan_koe_articles');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const csvContent = fs.readFileSync('dan_koe_articles_list.csv', 'utf-8');
  const lines = csvContent.split('\n').filter(l => l.trim() !== '');
  
  const headers = lines[0].split(',');
  const records = lines.slice(1).map(line => {
    // Handling quoted CSV fields if any (simple version)
    const matches = line.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
    if (!matches) return null;
    const obj = {};
    headers.forEach((h, i) => {
      obj[h.trim()] = (matches[i] || '').replace(/^"|"$/g, '').trim();
    });
    return obj;
  }).filter(r => r !== null);

  console.log(`Checking progress...`);
  const existingFiles = fs.readdirSync(outputDir);
  
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 1600 });

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const date = record['发布日期'];
    const title = record['标题'].replace(/[\\/:*?"<>|]/g, '_');
    const url = record['URL'];
    
    if (!url || !date) continue;

    const fileName = `${date}_${title}.pdf`;
    const filePath = path.join(outputDir, fileName);

    if (existingFiles.includes(fileName)) {
        console.log(`[${i + 1}/${records.length}] Skipping: ${fileName} (already exists)`);
        continue;
    }

    console.log(`[${i + 1}/${records.length}] Downloading: ${fileName}`);

    let success = false;
    let retries = 2;

    while (retries >= 0 && !success) {
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        
        try {
          await page.waitForSelector('article', { timeout: 15000 });
        } catch (e) {
          // ignore
        }

        await page.evaluate(() => {
          const selectors = [
            '.pwa-install-banner', '.subscribe-overlay', '#paywall-banner', '.modal',
            '.topbar', '.nav-wrapper', '.side-rail', '.post-footer', '.comments-section',
            '.signup-section', '.pwa-install-prompt'
          ];
          selectors.forEach(s => {
            document.querySelectorAll(s).forEach(el => { el.style.display = 'none'; });
          });
          window.scrollTo(0, 500);
        });

        await new Promise(resolve => setTimeout(resolve, 2000));

        await page.pdf({
          path: filePath,
          format: 'A4',
          printBackground: true,
          margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
        });

        console.log(`  Saved.`);
        success = true;

      } catch (err) {
        console.error(`  Error downloading ${url}:`, err.message);
        retries--;
        if (retries >= 0) await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    const delay = 3000 + Math.random() * 2000;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  await browser.close();
  console.log('Batch download completed.');
}

run().catch(console.error);
