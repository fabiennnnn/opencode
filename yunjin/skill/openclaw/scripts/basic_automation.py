#!/usr/bin/env python3
"""
OpenClaw Basic Automation Script
Example script demonstrating OpenClaw capabilities
"""

import os
import json
import requests
from datetime import datetime
from pathlib import Path

class OpenClawAutomation:
    def __init__(self, config_file=".openclaw_config.json"):
        self.config = self.load_config(config_file)
        self.setup_directories()
    
    def load_config(self, config_file):
        """Load configuration from file or create default"""
        if os.path.exists(config_file):
            with open(config_file, 'r') as f:
                return json.load(f)
        else:
            return {
                "paths": {
                    "data": "./data",
                    "logs": "./logs",
                    "output": "./output"
                },
                "settings": {
                    "log_level": "INFO",
                    "max_retries": 3
                }
            }
    
    def setup_directories(self):
        """Create necessary directories"""
        for path in self.config["paths"].values():
            Path(path).mkdir(parents=True, exist_ok=True)
    
    def fetch_data(self, url, params=None):
        """Fetch data from URL"""
        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error fetching data: {e}")
            return None
    
    def process_data(self, data, output_file):
        """Process and save data"""
        if data:
            # Simple processing example
            processed = {
                "timestamp": datetime.now().isoformat(),
                "data_count": len(data) if isinstance(data, list) else 1,
                "processed_data": data
            }
            
            with open(output_file, 'w') as f:
                json.dump(processed, f, indent=2)
            
            print(f"Data saved to {output_file}")
            return processed
        return None
    
    def run_pipeline(self, url, output_name):
        """Run complete data pipeline"""
        print(f"Starting pipeline for {url}")
        
        # Step 1: Fetch data
        data = self.fetch_data(url)
        
        # Step 2: Process data
        output_file = f"{self.config['paths']['output']}/{output_name}.json"
        result = self.process_data(data, output_file)
        
        # Step 3: Log results
        self.log_result(url, result is not None)
        
        return result
    
    def log_result(self, url, success):
        """Log operation result"""
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "url": url,
            "success": success,
            "message": "Operation completed" if success else "Operation failed"
        }
        
        log_file = f"{self.config['paths']['logs']}/openclaw.log"
        with open(log_file, 'a') as f:
            f.write(json.dumps(log_entry) + "\n")
        
        print(f"Logged: {log_entry['message']}")

def main():
    """Main execution function"""
    print("=== OpenClaw Automation ===")
    
    # Initialize
    automator = OpenClawAutomation()
    
    # Example: Fetch sample data
    sample_url = "https://jsonplaceholder.typicode.com/posts"
    result = automator.run_pipeline(sample_url, "sample_posts")
    
    if result:
        print(f"Successfully processed {result['data_count']} items")
    else:
        print("Pipeline failed")
    
    print("=== Automation Complete ===")

if __name__ == "__main__":
    main()
