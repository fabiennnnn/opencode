import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const CSV_FILE = 'dan_koe_articles_list.csv';
const OUTPUT_DIR = 'dan_koe_articles';
const DELAY_BETWEEN_REQUESTS = 3000;
const MAX_RETRIES = 3;

async function run() {
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR);
    }

    const csvContent = fs.readFileSync(CSV_FILE, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim() !== '');
    
    const articles = [];
    for (let i = 1; i < lines.length; i++) {
        const parts = parseCsvLine(lines[i]);
        if (parts.length >= 4) {
            articles.push({
                date: parts[1],
                title: parts[2],
                url: parts[3]
            });
        }
    }

    console.log(`Found ${articles.length} articles in CSV.`);

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 1440 },
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    });

    for (let i = 0; i < articles.length; i++) {
        const article = articles[i];
        const safeTitle = article.title
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '_')
            .substring(0, 100);
        
        const fileName = `${article.date}_${safeTitle}.pdf`;
        const filePath = path.join(OUTPUT_DIR, fileName);

        if (fs.existsSync(filePath)) {
            console.log(`[${i + 1}/${articles.length}] Skipping existing: ${fileName}`);
            continue;
        }

        console.log(`[${i + 1}/${articles.length}] Downloading: ${article.title}`);
        
        let success = false;
        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            let page;
            try {
                page = await context.newPage();
                console.log(`  Navigating to ${article.url}...`);
                await page.goto(article.url, { waitUntil: 'load', timeout: 30000 });
                
                try {
                    const popupSelectors = [
                        '.pwa-install-overlay .close',
                        '.subscription-widget-wrap .later',
                        '.popover.subscribe-popover .close',
                        'div[role="dialog"] button:has-text("No thanks")',
                        'button:has-text("Let me read it first")',
                        '.paywall-overlay .later'
                    ];
                    
                    for (const selector of popupSelectors) {
                        const locator = page.locator(selector);
                        if (await locator.isVisible({ timeout: 5000 })) {
                            await locator.click();
                            console.log('  Closed popup');
                        }
                    }
                } catch (e) {}

                await page.waitForTimeout(5000);
                
                console.log('  Waiting for images...');
                await page.evaluate(async () => {
                    const images = Array.from(document.querySelectorAll('img'));
                    await Promise.all(images.map(img => {
                        if (img.complete) return Promise.resolve();
                        return new Promise(resolve => {
                            img.onload = resolve;
                            img.onerror = resolve;
                            setTimeout(resolve, 5000);
                        });
                    }));
                });

                await page.evaluate(() => {
                    const elementsToHide = document.querySelectorAll('.topbar, .newsletter-header, .post-footer, .comments-section, .subscription-widget-wrap, .nav, .footer, .substack-watermark');
                    elementsToHide.forEach(el => el.style.display = 'none');
                });

                console.log('  Generating PDF...');
                await page.pdf({
                    path: filePath,
                    format: 'A4',
                    printBackground: true,
                    margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
                });

                console.log(`  Saved as ${fileName}`);
                success = true;
                break;
            } catch (error) {
                console.error(`  Attempt ${attempt} failed: ${error.message}`);
                if (attempt < MAX_RETRIES) {
                    await new Promise(r => setTimeout(r, 5000));
                }
            } finally {
                if (page) await page.close();
            }
        }

        if (!success) {
            console.error(`  Failed to download: ${article.title} after ${MAX_RETRIES} attempts`);
        }

        if (i < articles.length - 1) {
            await new Promise(r => setTimeout(r, DELAY_BETWEEN_REQUESTS));
        }
    }

    await browser.close();
    console.log('Finished downloading articles.');
}

function parseCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

run().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
