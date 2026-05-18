import time
import copy
from backend.trending import trending_tracker
from backend.lookup_table import lookup_table_instance

def compute_feed_linear(user_interests, all_articles):
    """SLOW: Linear scan through all articles O(N)"""
    start_time = time.perf_counter()
    relevant = []
    for article in all_articles:
        if article.get("topic") in user_interests:
            relevant.append(article)
    # Sort just to complete the feed logic
    relevant.sort(key=lambda x: x.get("score", 0), reverse=True)
    end_time = time.perf_counter()
    return relevant[:15], end_time - start_time

def compute_feed_lookup(user_interests, apply_trending=True):
    """FAST: Direct lookup using hash table O(1) per interest"""
    start_time = time.perf_counter()
    relevant = []
    
    # We retrieve from lookup table
    for interest in user_interests:
        articles = lookup_table_instance.get_by_topic(interest)
        # Fast copy to avoid modifying the original cache
        relevant.extend([dict(a) for a in articles])
        
    if apply_trending:
        for article in relevant:
            boost = trending_tracker.get_boost(article["id"])
            article["score"] = round(article.get("score", 0) + boost, 1)
            if boost > 0:
                article["is_trending"] = True

    relevant.sort(key=lambda x: x.get("score", 0), reverse=True)
    end_time = time.perf_counter()
    
    # Log access for the top items
    top_articles = relevant[:15]
    for article in top_articles:
        trending_tracker.log_access(article["id"])
        
    return top_articles, end_time - start_time
