class OptimalCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = {}
        self.hits = 0
        self.misses = 0
        self.evictions = 0
        
    def simulate(self, requests, compute_func):
        """
        Optimal needs the future requests sequence.
        """
        self.hits = 0
        self.misses = 0
        self.evictions = 0
        self.cache = {}
        
        for i, user_id in enumerate(requests):
            if user_id in self.cache:
                self.hits += 1
            else:
                self.misses += 1
                if len(self.cache) >= self.capacity:
                    # Find furthest used
                    future = requests[i+1:]
                    farthest_idx = -1
                    evict_key = None
                    for key in self.cache.keys():
                        if key not in future:
                            evict_key = key
                            break
                        else:
                            idx = future.index(key)
                            if idx > farthest_idx:
                                farthest_idx = idx
                                evict_key = key
                    del self.cache[evict_key]
                    self.evictions += 1
                # compute feed just to simulate storing
                self.cache[user_id] = compute_func(user_id)
                
    def get_stats(self):
        total = self.hits + self.misses
        ratio = (self.hits / total * 100) if total > 0 else 0
        return {
            "strategy": "Optimal",
            "hits": self.hits,
            "misses": self.misses,
            "evictions": self.evictions,
            "hit_ratio": f"{ratio:.2f}%"
        }
