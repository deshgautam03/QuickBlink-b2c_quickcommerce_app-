import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "product_db")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
products_collection = db["products"]

products = [
    # Fruits & Vegetables (10 items)
    {"name": "Apples - Red Fuji", "description": "Crisp and sweet fuji apples.", "price": 120.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Apples", "available": True},
    {"name": "Bananas - Robusta", "description": "A dozen fresh yellow bananas.", "price": 60.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Bananas", "available": True},
    {"name": "Carrots - Orange", "description": "Fresh and crunchy carrots, 500g.", "price": 40.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Carrots", "available": True},
    {"name": "Potatoes - New Crop", "description": "Versatile all-purpose potatoes, 1kg.", "price": 30.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Potatoes", "available": True},
    {"name": "Onions", "description": "Red onions for daily cooking, 1kg.", "price": 35.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Onions", "available": True},
    {"name": "Tomatoes - Hybrid", "description": "Firm and juicy tomatoes, 500g.", "price": 25.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Tomatoes", "available": True},
    {"name": "Spinach", "description": "Fresh green spinach bunch.", "price": 20.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Spinach", "available": True},
    {"name": "Broccoli", "description": "Fresh green broccoli floret, 250g.", "price": 80.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Broccoli", "available": True},
    {"name": "Bell Peppers - Mix", "description": "Red, yellow, and green bell peppers.", "price": 150.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Peppers", "available": True},
    {"name": "Grapes - Green", "description": "Sweet seedless green grapes, 500g.", "price": 100.0, "category": "Fruits & Vegetables", "image_url": "https://placehold.co/300x300?text=Grapes", "available": True},

    # Dairy & Eggs (5 items)
    {"name": "Milk - Full Cream", "description": "Fresh pasteurized full cream milk, 1L.", "price": 66.0, "category": "Dairy & Eggs", "image_url": "https://placehold.co/300x300?text=Milk", "available": True},
    {"name": "Eggs - Pack of 6", "description": "Farm-fresh white eggs.", "price": 45.0, "category": "Dairy & Eggs", "image_url": "https://placehold.co/300x300?text=Eggs", "available": True},
    {"name": "Butter - Salted", "description": "Classic salted butter, 100g.", "price": 55.0, "category": "Dairy & Eggs", "image_url": "https://placehold.co/300x300?text=Butter", "available": True},
    {"name": "Paneer - Fresh", "description": "Soft and fresh cottage cheese, 200g.", "price": 90.0, "category": "Dairy & Eggs", "image_url": "https://placehold.co/300x300?text=Paneer", "available": True},
    {"name": "Curd - Probiotic", "description": "Thick and creamy curd, 400g.", "price": 40.0, "category": "Dairy & Eggs", "image_url": "https://placehold.co/300x300?text=Curd", "available": True},

    # Snacks & Beverages (8 items)
    {"name": "Potato Chips - Classic", "description": "Thin and crispy salted chips.", "price": 20.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Chips", "available": True},
    {"name": "Chocolate Bar", "description": "Creamy milk chocolate with almonds.", "price": 80.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Chocolate", "available": True},
    {"name": "Biscuits - Digestive", "description": "High fiber wheat biscuits.", "price": 30.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Biscuits", "available": True},
    {"name": "Cold Drink - Cola", "description": "Refreshing cola carbonated drink, 250ml.", "price": 20.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Cola", "available": True},
    {"name": "Orange Juice", "description": "100% pure orange juice, 1L.", "price": 110.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Juice", "available": True},
    {"name": "Green Tea Bags", "description": "Antioxidant-rich green tea, 25 bags.", "price": 150.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Tea", "available": True},
    {"name": "Coffee Roast", "description": "Instant coffee powder, 50g.", "price": 190.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Coffee", "available": True},
    {"name": "Mixed Nuts", "description": "Healthy mix of almonds, cashews, and raisins.", "price": 250.0, "category": "Snacks & Beverages", "image_url": "https://placehold.co/300x300?text=Nuts", "available": True},

    # Personal Care (4 items)
    {"name": "Shampoo - Strengthening", "description": "Gentle shampoo for strong hair, 200ml.", "price": 180.0, "category": "Personal Care", "image_url": "https://placehold.co/300x300?text=Shampoo", "available": True},
    {"name": "Soap Bar - Aloe Vera", "description": "Moisturizing soap with aloe vera extract.", "price": 40.0, "category": "Personal Care", "image_url": "https://placehold.co/300x300?text=Soap", "available": True},
    {"name": "Toothpaste - Whitening", "description": "Total protection whitening toothpaste.", "price": 95.0, "category": "Personal Care", "image_url": "https://placehold.co/300x300?text=Toothpaste", "available": True},
    {"name": "Hand Wash - Liquid", "description": "Antibacterial liquid hand wash, 250ml.", "price": 75.0, "category": "Personal Care", "image_url": "https://placehold.co/300x300?text=Handwash", "available": True},

    # Household Items (5 items)
    {"name": "Detergent Powder", "description": "Tough stain removal laundry powder, 1kg.", "price": 160.0, "category": "Household Items", "image_url": "https://placehold.co/300x300?text=Detergent", "available": True},
    {"name": "Dishwash Gel", "description": "Grease removal liquid gel, 500ml.", "price": 105.0, "category": "Household Items", "image_url": "https://placehold.co/300x300?text=Dishwash", "available": True},
    {"name": "Floor Cleaner", "description": "Disinfectant surface cleaner, 1L.", "price": 140.0, "category": "Household Items", "image_url": "https://placehold.co/300x300?text=FloorCleaner", "available": True},
    {"name": "Kitchen Towels", "description": "Absorbent 2-ply paper towels, pack of 2.", "price": 85.0, "category": "Household Items", "image_url": "https://placehold.co/300x300?text=KitchenTowels", "available": True},
    {"name": "Garbage Bags", "description": "Biodegradable medium size bags, 15 rolls.", "price": 120.0, "category": "Household Items", "image_url": "https://placehold.co/300x300?text=GarbageBags", "available": True},

]

def seed_db():
    print(f"Connecting to MongoDB at {MONGO_URI}...")
    products_collection.delete_many({}) # Clear existing
    result = products_collection.insert_many(products)
    print(f"Seeded {len(result.inserted_ids)} products successfully!")

if __name__ == "__main__":
    seed_db()
