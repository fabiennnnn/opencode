---
name: openclaw
description: OpenClaw AI Assistant - A versatile AI tool for web automation, data extraction, API integration, and intelligent task automation. Think of it as a Swiss Army knife for AI-powered workflows.
version: 1.0.0
author: OpenCode Community
permissions:
  - bash
  - read
  - write
  - edit
---

# OpenClaw AI Assistant

OpenClaw is a multi-purpose AI assistant designed for intelligent automation, web interaction, data processing, and API integration. It combines the power of AI reasoning with practical tool execution.

## Core Capabilities

### 1. Web Automation & Scraping
```bash
# Using curl for simple requests
curl -s "https://api.example.com/data" | jq .

# Using Python with requests
python3 -c "
import requests
response = requests.get('https://api.example.com/data')
print(response.json())
"

# Using playwright for JavaScript-heavy sites
npx playwright codegen https://example.com
```

### 2. Data Processing Pipeline
```python
# data_pipeline.py
import pandas as pd
import json

def process_data(input_file, output_file):
    # Read data
    if input_file.endswith('.csv'):
        df = pd.read_csv(input_file)
    elif input_file.endswith('.json'):
        df = pd.read_json(input_file)
    
    # Clean and transform
    df = df.dropna()
    df['processed'] = df['raw'].apply(lambda x: x.strip().lower())
    
    # Save results
    df.to_csv(output_file, index=False)
    return df
```

### 3. API Integration Framework
```python
# api_client.py
import requests
from typing import Dict, Any

class APIClient:
    def __init__(self, base_url: str, api_key: str = None):
        self.base_url = base_url
        self.session = requests.Session()
        if api_key:
            self.session.headers.update({'Authorization': f'Bearer {api_key}'})
    
    def get(self, endpoint: str, params: Dict = None) -> Dict[str, Any]:
        response = self.session.get(f"{self.base_url}/{endpoint}", params=params)
        response.raise_for_status()
        return response.json()
    
    def post(self, endpoint: str, data: Dict) -> Dict[str, Any]:
        response = self.session.post(f"{self.base_url}/{endpoint}", json=data)
        response.raise_for_status()
        return response.json()
```

## Common Workflows

### Workflow 1: Web Data Collection
```bash
#!/bin/bash
# collect_data.sh
URL="https://example.com/data"
OUTPUT="data_$(date +%Y%m%d).json"

# Fetch data
curl -s "$URL" > raw_data.json

# Process with jq
cat raw_data.json | jq '.items[] | {id, name, value}' > "$OUTPUT"

echo "Data collected: $OUTPUT"
```

### Workflow 2: Automated Reporting
```python
# generate_report.py
import pandas as pd
import matplotlib.pyplot as plt
from datetime import datetime

def generate_report(data_file, output_dir="reports"):
    df = pd.read_csv(data_file)
    
    # Analysis
    summary = df.describe()
    trends = df.groupby('category').mean()
    
    # Visualization
    plt.figure(figsize=(10, 6))
    df['value'].plot(kind='hist')
    plt.title('Value Distribution')
    plt.savefig(f'{output_dir}/histogram.png')
    
    # Save report
    report = {
        'timestamp': datetime.now().isoformat(),
        'summary': summary.to_dict(),
        'trends': trends.to_dict()
    }
    
    with open(f'{output_dir}/report.json', 'w') as f:
        json.dump(report, f, indent=2)
    
    return report
```

### Workflow 3: Task Automation
```bash
#!/bin/bash
# daily_tasks.sh

# 1. Backup important files
tar -czf "backup_$(date +%Y%m%d).tar.gz" important_data/

# 2. Check system status
df -h | grep -E "/$|/home$"
free -h

# 3. Update dependencies
pip list --outdated | grep -v "^\-e"

# 4. Run tests
pytest tests/ -v

# 5. Generate summary
echo "Daily tasks completed at $(date)" >> task_log.txt
```

## Integration Patterns

### Pattern 1: AI + Script Combination
```python
# ai_script.py
import subprocess
import json

def ai_guided_task(task_description: str):
    """
    Use AI to analyze task, then execute appropriate scripts
    """
    # Step 1: AI analyzes task and generates plan
    plan = {
        "steps": [
            {"action": "download", "target": "https://api.example.com/data"},
            {"action": "process", "method": "clean_transform"},
            {"action": "store", "location": "database"}
        ]
    }
    
    # Step 2: Execute plan
    for step in plan["steps"]:
        if step["action"] == "download":
            subprocess.run(["curl", "-o", "data.json", step["target"]])
        elif step["action"] == "process":
            subprocess.run(["python3", "process_data.py"])
    
    return {"status": "completed", "plan": plan}
```

### Pattern 2: Event-Driven Automation
```python
# event_handler.py
import time
import watchdog
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

class FileChangeHandler(FileSystemEventHandler):
    def on_created(self, event):
        if event.src_path.endswith('.csv'):
            print(f"New CSV file: {event.src_path}")
            # Trigger processing pipeline
            subprocess.run(["python3", "process_csv.py", event.src_path])
    
    def on_modified(self, event):
        if event.src_path.endswith('.json'):
            print(f"JSON file modified: {event.src_path}")
            # Update dashboard
            subprocess.run(["python3", "update_dashboard.py"])

def start_monitor(directory="."):
    event_handler = FileChangeHandler()
    observer = Observer()
    observer.schedule(event_handler, directory, recursive=True)
    observer.start()
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
    observer.join()
```

## For Dan Koe Articles Project

### Article Processing Pipeline
```python
# article_pipeline.py
import os
from pathlib import Path

class ArticleProcessor:
    def __init__(self, articles_dir="dan_koe_articles"):
        self.articles_dir = Path(articles_dir)
    
    def process_all(self):
        """Process all PDF articles in directory"""
        for pdf_file in self.articles_dir.glob("*.pdf"):
            # Extract text
            text = self.extract_text(pdf_file)
            
            # Analyze content
            analysis = self.analyze_content(text)
            
            # Generate summary
            summary = self.generate_summary(text)
            
            # Save results
            output_file = pdf_file.with_suffix('.json')
            self.save_results(output_file, {
                'file': str(pdf_file),
                'analysis': analysis,
                'summary': summary
            })
    
    def extract_text(self, pdf_file):
        """Extract text from PDF"""
        import PyPDF2
        with open(pdf_file, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            text = ""
            for page in reader.pages:
                text += page.extract_text()
        return text
    
    def analyze_content(self, text):
        """Analyze article content"""
        # Implement analysis logic
        return {
            'word_count': len(text.split()),
            'topics': self.extract_topics(text),
            'sentiment': self.analyze_sentiment(text)
        }
```

## Installation & Setup

### Dependencies
```bash
# Python packages
pip install requests pandas numpy matplotlib watchdog PyPDF2

# System tools
brew install jq curl  # macOS
# or
sudo apt install jq curl  # Ubuntu

# Optional: Playwright for advanced web automation
npx playwright install
```

### Configuration
```bash
# Create config file
cat > .openclaw_config << 'CONFIG'
{
  "api_keys": {
    "openai": "${OPENAI_API_KEY}",
    "github": "${GITHUB_TOKEN}"
  },
  "paths": {
    "data": "./data",
    "logs": "./logs",
    "scripts": "./scripts"
  },
  "settings": {
    "auto_backup": true,
    "log_level": "INFO",
    "max_retries": 3
  }
}
CONFIG
```

## Best Practices

1. **Modular Design**: Keep functions small and focused
2. **Error Handling**: Always handle exceptions gracefully
3. **Logging**: Log important actions for debugging
4. **Configuration**: Use environment variables for secrets
5. **Testing**: Write tests for critical functionality
6. **Documentation**: Document APIs and workflows

## Example Use Cases

1. **Automated Research**: Collect and analyze data from multiple sources
2. **Content Generation**: Create articles, reports, or social media posts
3. **System Monitoring**: Watch files, APIs, or services for changes
4. **Data Migration**: Move and transform data between systems
5. **Workflow Orchestration**: Coordinate multiple tools and services

## Quick Start

```bash
# Clone the skill
git clone https://github.com/yourusername/openclaw.git skill/openclaw

# Install dependencies
pip install -r skill/openclaw/requirements.txt

# Run example
python3 skill/openclaw/examples/basic_automation.py
```

OpenClaw is designed to be extended - add your own modules and workflows!
