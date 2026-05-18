import os

API_KEY = "09a8d23287db4fd489f36a6952ad76bd"
CACHE_SIZE = 5
TOPICS = ["sports", "technology", "finance", "health", "science"]
ARTICLES_PER_TOPIC = 20
REFRESH_AFTER = 3600 # seconds (1 hour)
DATA_FILE = os.path.join(os.path.dirname(__file__), "articles.json")
