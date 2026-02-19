import os
import time
import random
import jwt
import requests
from typing import List, Optional
from datetime import datetime
from fastapi import FastAPI, HTTPException, Depends, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pymongo import MongoClient
from pydantic import BaseModel
from dotenv import load_dotenv
from bson import ObjectId

load_dotenv()

app = FastAPI(title="Cart & Order Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Config ───────────────────────────────────────────────────────────────────
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "cart_order_db")
PRODUCT_SERVICE_URL = os.getenv("PRODUCT_SERVICE_URL", "http://product-service:8000")
JWT_SECRET = os.getenv("JWT_SECRET", "your-super-secret-jwt-key")

# ─── DB ───────────────────────────────────────────────────────────────────────
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
carts_collection = db["carts"]
orders_collection = db["orders"]

# ─── Security ─────────────────────────────────────────────────────────────────
bearer_scheme = HTTPBearer()

def decode_jwt(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_user_id(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    payload = decode_jwt(credentials.credentials)
    return payload["sub"]

# ─── Pydantic Models ──────────────────────────────────────────────────────────
class CartItemRequest(BaseModel):
    product_id: str
    quantity: int

class CartRemoveRequest(BaseModel):
    product_id: str

# ─── Helpers ──────────────────────────────────────────────────────────────────
def get_product_details(product_id: str):
    try:
        response = requests.get(f"{PRODUCT_SERVICE_URL}/products/{product_id}", timeout=5)
        if response.status_code == 200:
            return response.json()
        elif response.status_code == 404:
            raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
        else:
            raise HTTPException(status_code=502, detail="Error communicating with Product Service")
    except requests.exceptions.RequestException:
        raise HTTPException(status_code=503, detail="Product Service is unavailable")

def generate_order_id():
    ts = int(time.time())
    rand = random.randint(1000, 9999)
    return f"ORD-{ts}-{rand}"

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "cart-order-service"}

@app.get("/cart")
def get_cart(user_id: str = Depends(get_current_user_id)):
    cart = carts_collection.find_one({"user_id": user_id})
    if not cart:
        return {"user_id": user_id, "items": [], "total_price": 0.0}
    
    # Recalculate total price potentially? For now just return stored
    total_price = sum(item["price"] * item["quantity"] for item in cart.get("items", []))
    return {
        "user_id": user_id,
        "items": cart.get("items", []),
        "total_price": round(total_price, 2)
    }

@app.post("/cart/add")
def add_to_cart(req: CartItemRequest, user_id: str = Depends(get_current_user_id)):
    product = get_product_details(req.product_id)
    
    cart = carts_collection.find_one({"user_id": user_id})
    item_data = {
        "product_id": req.product_id,
        "name": product["name"],
        "price": product["price"],
        "quantity": req.quantity
    }

    if not cart:
        carts_collection.insert_one({
            "user_id": user_id,
            "items": [item_data],
            "updated_at": datetime.utcnow().isoformat()
        })
    else:
        # Check if item exists
        items = cart.get("items", [])
        found = False
        for item in items:
            if item["product_id"] == req.product_id:
                item["quantity"] += req.quantity
                found = True
                break
        
        if not found:
            items.append(item_data)
        
        carts_collection.update_one(
            {"user_id": user_id},
            {"$set": {"items": items, "updated_at": datetime.utcnow().isoformat()}}
        )
    
    return {"message": "Cart updated"}

@app.post("/cart/remove")
def remove_from_cart(req: CartRemoveRequest, user_id: str = Depends(get_current_user_id)):
    carts_collection.update_one(
        {"user_id": user_id},
        {"$pull": {"items": {"product_id": req.product_id}}}
    )
    return {"message": "Item removed from cart"}

@app.post("/order/create")
def create_order(user_id: str = Depends(get_current_user_id)):
    cart = carts_collection.find_one({"user_id": user_id})
    if not cart or not cart.get("items"):
        raise HTTPException(status_code=400, detail="Cart is empty")

    total_price = sum(item["price"] * item["quantity"] for item in cart["items"])
    
    order_doc = {
        "order_id": generate_order_id(),
        "user_id": user_id,
        "items": cart["items"],
        "total": round(total_price, 2),
        "status": "PLACED",
        "created_at": datetime.utcnow().isoformat()
    }
    
    orders_collection.insert_one(order_doc)
    
    # Clear cart
    carts_collection.delete_one({"user_id": user_id})
    
    # Clean MongoDB internal ID for response
    order_doc.pop("_id", None)
    return {
        "message": "Order placed successfully",
        "order": order_doc
    }

@app.get("/orders")
def get_orders(user_id: str = Depends(get_current_user_id)):
    orders_cursor = orders_collection.find({"user_id": user_id}).sort("created_at", -1)
    orders = []
    for doc in orders_cursor:
        doc.pop("_id", None)
        orders.append(doc)
    return orders
