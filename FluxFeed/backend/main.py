from flask import Flask, request, jsonify, send_from_directory
import os
import copy
from backend.config import CACHE_SIZE
from backend.news_fetcher import fetch_articles
from backend.lookup_table import lookup_table_instance
from backend.lru_cache import LRUCache
from backend.fifo_cache import FIFOCache
from backend.optimal_cache import OptimalCache
from backend.feed_engine import compute_feed_linear, compute_feed_lookup
from backend.users import simulated_users, generate_request_sequence

app = Flask(__name__, static_folder="../frontend")

# Initialize Caches
lru_cache = LRUCache(CACHE_SIZE)
fifo_cache = FIFOCache(CACHE_SIZE)
optimal_cache = OptimalCache(CACHE_SIZE)

# Global stats to hold speed comparison
speed_stats = {
    "linear_time": 0,
    "lookup_time": 0,
    "speedup": 0
}

all_articles_cache = []

def init_system():
    global all_articles_cache
    print("Initializing FeedFlow System...")
    # 1. Fetch articles
    all_articles_cache = fetch_articles()
    
    # 2. Build Lookup Table
    lookup_table_instance.build(all_articles_cache)
    
    # 3. Prove speed difference on a random user
    test_interests = ["sports", "technology"]
    
    # We multiply the articles by 100 to simulate a larger database (e.g. 10,000 articles)
    # so the CPU actually takes measurable time to linear scan.
    global massive_article_db
    massive_article_db = all_articles_cache * 100 
    
    _, linear_time = compute_feed_linear(test_interests, massive_article_db)
    _, lookup_time = compute_feed_lookup(test_interests, apply_trending=False)
    
    speed_stats["linear_time"] = linear_time
    speed_stats["lookup_time"] = lookup_time
    speed_stats["speedup"] = linear_time / lookup_time if lookup_time > 0 else 0
    print(f"Speed comparison done on {len(massive_article_db)} items. Lookup is {speed_stats['speedup']:.2f}x faster.")
    
    # 4. Simulate 50 requests to populate cache stats
    requests_seq = generate_request_sequence(50)
    print(f"Reference String (50 requests): {requests_seq}")
    
    for uid in requests_seq:
        # LRU
        if lru_cache.get(uid) is None:
            feed, _ = compute_feed_lookup(simulated_users[uid]["interests"])
            lru_cache.put(uid, feed)
            
        # FIFO
        if fifo_cache.get(uid) is None:
            feed, _ = compute_feed_lookup(simulated_users[uid]["interests"])
            fifo_cache.put(uid, feed)
            
    # Optimal
    def compute_for_opt(uid):
        feed, _ = compute_feed_lookup(simulated_users[uid]["interests"])
        return feed
    optimal_cache.simulate(requests_seq, compute_for_opt)
    
    print("Initialization Complete.")

@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")

@app.route("/api/feed", methods=["POST"])
def get_feed():
    data = request.json
    username = data.get("username", "Guest")
    interests = data.get("interests", [])
    force_refresh = data.get("refresh", False)
    
    user_id = f"custom_{username.lower()}"
    
    is_hit = False
    
    if force_refresh:
        lru_cache.invalidate(user_id)
        
    feed = lru_cache.get(user_id)
    compute_time = 0
    
    if feed is not None:
        is_hit = True
    else:
        # Miss -> Compute
        feed, compute_time = compute_feed_lookup(interests)
        lru_cache.put(user_id, feed)
        
    # Dynamically compute FIFO for comparison (just to keep stats live)
    if fifo_cache.get(user_id) is None:
        fifo_cache.put(user_id, feed)
        
    # Dynamically update the speed stats based on THIS user's interests!
    global massive_article_db, speed_stats
    if 'massive_article_db' in globals():
        _, lin_time = compute_feed_linear(interests, massive_article_db)
        _, look_time = compute_feed_lookup(interests, apply_trending=False)
        speed_stats["linear_time"] = lin_time
        speed_stats["lookup_time"] = look_time
        speed_stats["speedup"] = lin_time / look_time if look_time > 0 else 0
        
    return jsonify({
        "username": username,
        "is_hit": is_hit,
        "compute_time": compute_time,
        "feed": feed
    })

@app.route("/api/stats", methods=["GET"])
def get_stats():
    return jsonify({
        "speed": speed_stats,
        "lru": lru_cache.get_stats(),
        "fifo": fifo_cache.get_stats(),
        "optimal": optimal_cache.get_stats()
    })

@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory(app.static_folder, path)

if __name__ == "__main__":
    init_system()
    app.run(port=5000, debug=True, use_reloader=False)
