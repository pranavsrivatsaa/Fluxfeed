import requests
import json
import os
import time
import random
from backend.config import API_KEY, TOPICS, ARTICLES_PER_TOPIC, DATA_FILE, REFRESH_AFTER

def fetch_articles(force_refresh=False):
    # Check if we have recent cached articles
    if not force_refresh and os.path.exists(DATA_FILE):
        file_age = time.time() - os.path.getmtime(DATA_FILE)
        if file_age < REFRESH_AFTER:
            print("Loading articles from local cache...")
            with open(DATA_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)

    articles = []
    article_id = 1
    
    print("Fetching real news from NewsAPI...")
    
    for topic in TOPICS:
        # We fetch real news. If API fails, we could mock, but user gave valid key.
        url = f"https://newsapi.org/v2/everything?q={topic}&language=en&sortBy=publishedAt&pageSize={ARTICLES_PER_TOPIC}&apiKey={API_KEY}"
        try:
            response = requests.get(url)
            if response.status_code == 200:
                data = response.json()
                for item in data.get('articles', []):
                    if item.get('title') == '[Removed]': continue
                    
                    # Compute a base score for demonstration
                    base_score = round(random.uniform(7.0, 9.9), 1)
                    
                    articles.append({
                        "id": f"art_{article_id}",
                        "title": item.get('title', 'No Title'),
                        "description": item.get('description', ''),
                        "url": item.get('url', '#'),
                        "image_url": item.get('urlToImage', ''),
                        "topic": topic,
                        "score": base_score,
                        "published_at": item.get('publishedAt', '')
                    })
                    article_id += 1
            else:
                print(f"Error fetching {topic}: {response.status_code}. Data: {response.text}")
        except Exception as e:
            print(f"Failed to fetch {topic}: {e}")
            
    # Save to file to act as the raw "Database"
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(articles, f, indent=4)
        
    print(f"Fetched {len(articles)} articles across {len(TOPICS)} topics.")
    return articles
