class LookupTable:
    def __init__(self):
        self.table = {}
        self.total_articles = 0
        
    def build(self, articles):
        """
        Input Enhancement: Pre-indexes articles by topic for O(1) lookup.
        """
        self.table = {}
        self.total_articles = len(articles)
        for article in articles:
            topic = article.get("topic")
            if not topic: continue
            if topic not in self.table:
                self.table[topic] = []
            self.table[topic].append(article)
            
        print(f"Lookup Table built! Indexed {self.total_articles} articles across {len(self.table)} topics.")

    def get_by_topic(self, topic):
        """Returns articles for a topic in O(1) time."""
        return self.table.get(topic, [])

lookup_table_instance = LookupTable()
