import time

class TrendingBoost:
    def __init__(self, window=300):
        self.window = window # 5 minutes by default
        self.access_log = []
        
    def log_access(self, article_id):
        self.access_log.append({
            "article_id": article_id,
            "time": time.time()
        })
        
    def get_boost(self, article_id):
        current_time = time.time()
        # Filter old logs periodically to save memory
        self.access_log = [log for log in self.access_log if current_time - log["time"] <= self.window]
        
        recent_access = [log for log in self.access_log if log["article_id"] == article_id]
        return len(recent_access) * 0.5 # 0.5 boost per access

trending_tracker = TrendingBoost()
