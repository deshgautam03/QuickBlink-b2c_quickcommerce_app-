import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from bson import ObjectId

load_dotenv()

app = FastAPI(title="Product Catalog Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Config ───────────────────────────────────────────────────────────────────
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "product_db")

# ─── DB ───────────────────────────────────────────────────────────────────────
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
products_collection = db["products"]

# ─── Pydantic Models ──────────────────────────────────────────────────────────
class Product(BaseModel):
    id: str = Field(alias="_id")
    name: str
    description: str
    price: float
    category: str
    image_url: str
    available: bool

    class Config:
        allow_population_by_field_name = True
        json_encoders = {ObjectId: str}

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "product-service"}

@app.get("/categories")
def get_categories():
    categories = products_collection.distinct("category")
    return {"categories": categories}

@app.get("/products", response_model=List[Product])
def get_products(
    category: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    query = {}
    if category:
        query["category"] = category
    
    products_cursor = products_collection.find(query).skip(offset).limit(limit)
    products = []
    for doc in products_cursor:
        doc["_id"] = str(doc["_id"])
        products.append(doc)
    return products

@app.get("/products/{product_id}", response_model=Product)
def get_product(product_id: str):
    if not ObjectId.is_valid(product_id):
        raise HTTPException(status_code=400, detail="Invalid product ID")
    
    product = products_collection.find_one({"_id": ObjectId(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    product["_id"] = str(product["_id"])
    return product
