import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

async function checkPdf(pdfName) {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const filePath = 'file://' + path.resolve('dan_koe_articles', pdfName);
    
    console.log(`Checking ${pdfName}...`);
    try {
        await page.goto(filePath);
        // Chromium's PDF viewer rendering takes a moment
        await page.waitForTimeout(3000);
        
        // Use accessibility snapshot to see if text is readable
        const snapshot = await page.accessibility.snapshot();
        const text = JSON.stringify(snapshot);
        
        // Heuristic: If it's a screenshot PDF, it won't have much text in the accessibility tree
        // If it's a text PDF, the word count in the snapshot will be high.
        const wordCount = text.split(/\s+/).length;
        console.log(`  Accessibility snapshot word count: ${wordCount}`);
        
        // Log a snippet of the text found
        const snippet = text.substring(0, 200).replace(/\n/g, ' ');
        console.log(`  Snippet: ${snippet}...`);

        if (wordCount < 100) {
            console.log(`  RESULT: POTENTIAL ISSUE - Very low word count in accessibility tree.`);
        } else {
            console.log(`  RESULT: SUCCESS - Text seems extractable.`);
        }
    } catch (e) {
        console.error(`  Error checking ${pdfName}: ${e.message}`);
    } finally {
        await browser.close();
    }
}

async function run() {
    const filesToCheck = [
        "2026-01-25_This prompt will change how you write (find your intellectual signature).pdf",
        "2026-01-21_The future of work when work is meaningless.pdf",
        "2025-05-06_Full Guide_ How I Write About Deep Ideas & Still Go Viral.pdf"
    ];
    
    for (const file of filesToCheck) {
        await checkPdf(file);
    }
}

run();
