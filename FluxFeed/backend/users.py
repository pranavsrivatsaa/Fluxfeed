# Simulated users with interests
simulated_users = {
    "Rahul": {"name": "Rahul", "interests": ["sports", "technology"]},
    "Priya": {"name": "Priya", "interests": ["finance", "health"]},
    "Arjun": {"name": "Arjun", "interests": ["technology", "science"]},
    "Sneha": {"name": "Sneha", "interests": ["sports", "health"]},
    "Vikram": {"name": "Vikram", "interests": ["finance", "technology"]},
    "Meera": {"name": "Meera", "interests": ["science", "health"]},
    "Rohan": {"name": "Rohan", "interests": ["sports", "finance"]},
    "Ananya": {"name": "Ananya", "interests": ["technology", "health"]},
    "Karan": {"name": "Karan", "interests": ["science", "finance"]},
    "Divya": {"name": "Divya", "interests": ["sports", "science"]}
}

def generate_request_sequence(count=50):
    import random
    user_ids = list(simulated_users.keys())
    return [random.choice(user_ids) for _ in range(count)]
