from collections import deque

class FIFOCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = {}
        self.order = deque()
        self.hits = 0
        self.misses = 0
        self.evictions = 0
        
    def get(self, key):
        if key in self.cache:
            self.hits += 1
            return self.cache[key]
        self.misses += 1
        return None
        
    def put(self, key, value):
        if key not in self.cache:
            if len(self.cache) >= self.capacity:
                oldest = self.order.popleft()
                del self.cache[oldest]
                self.evictions += 1
            self.order.append(key)
        self.cache[key] = value

    def get_stats(self):
        total = self.hits + self.misses
        ratio = (self.hits / total * 100) if total > 0 else 0
        return {
            "strategy": "FIFO",
            "hits": self.hits,
            "misses": self.misses,
            "evictions": self.evictions,
            "hit_ratio": f"{ratio:.2f}%"
        }
