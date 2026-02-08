---
name: content-summarizer
description: Summarize and analyze text content, especially useful for articles and documents
version: 1.0.0
author: Community
permissions:
  - read
  - bash
---

# Content Summarizer Skill

This skill helps summarize and analyze text content, perfect for Dan Koe articles analysis.

## Features

- **Text summarization**: Create concise summaries of long articles
- **Key point extraction**: Identify main arguments and insights
- **Topic analysis**: Categorize content by themes
- **Sentiment analysis**: Understand tone and perspective

## Usage Examples

1. **Summarize a PDF article:**
   ```bash
   # Extract text from PDF and summarize
   pdftotext article.pdf - | head -1000
   ```

2. **Analyze article structure:**
   ```bash
   # Count sections and identify headings
   grep -E "^#+|^[A-Z].*:$" article.txt
   ```

3. **Extract key quotes:**
   ```bash
   # Find impactful statements
   grep -E '"[^"]+"|'\''[^'\'']+'\''' article.txt
   ```

## For Dan Koe Articles

This skill is particularly useful for:
- Summarizing 72 Dan Koe articles
- Identifying recurring themes
- Extracting actionable insights
- Creating content indexes
