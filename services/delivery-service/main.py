import os
import asyncio
import jwt
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pymongo import MongoClient
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Delivery Status Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Config ───────────────────────────────────────────────────────────────────
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "delivery_db")
JWT_SECRET = os.getenv("JWT_SECRET", "your-super-secret-jwt-key")
AUTO_PROGRESSION = os.getenv("AUTO_PROGRESSION_ENABLED", "true").lower() == "true"

# ─── DB ───────────────────────────────────────────────────────────────────────
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
status_collection = db["order_status"]

# ─── Security ─────────────────────────────────────────────────────────────────
bearer_scheme = HTTPBearer()

def decode_jwt(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_user_email(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    payload = decode_jwt(credentials.credentials)
    return payload.get("email", "unknown")

# ─── Constants ────────────────────────────────────────────────────────────────
STATUS_FLOW = ["PLACED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"]

AUTO_PROGRESS_TIMES = {
    "PLACED": 5,           # 5 mins to PACKED
    "PACKED": 3,           # 3 mins to OUT_FOR_DELIVERY
    "OUT_FOR_DELIVERY": 10  # 10 mins to DELIVERED
}

# ─── Models ───────────────────────────────────────────────────────────────────
class StatusUpdateRequest(BaseModel):
    new_status: str

# ─── Helpers ──────────────────────────────────────────────────────────────────
def validate_transition(current: str, new: str):
    if new not in STATUS_FLOW:
        raise HTTPException(status_code=400, detail=f"Invalid status: {new}")
    
    current_idx = STATUS_FLOW.index(current)
    new_idx = STATUS_FLOW.index(new)
    
    if new_idx <= current_idx:
        raise HTTPException(status_code=400, detail=f"Cannot reverse or repeat status: {current} -> {new}")
    
    if new_idx != current_idx + 1:
        raise HTTPException(status_code=400, detail=f"Cannot skip status steps: {current} -> {new}")

async def auto_progress_task():
    """Background task to advance order statuses automatically."""
    while True:
        try:
            now = datetime.utcnow()
            orders = status_collection.find({"current_status": {"$ne": "DELIVERED"}})
            
            for order in orders:
                current_status = order["current_status"]
                last_updated = order["last_updated"]
                
                if isinstance(last_updated, str):
                    last_updated = datetime.fromisoformat(last_updated)
                
                wait_time = AUTO_PROGRESS_TIMES.get(current_status, 999)
                next_status = STATUS_FLOW[STATUS_FLOW.index(current_status) + 1]
                
                if now >= last_updated + timedelta(minutes=wait_time):
                    # Update status
                    status_collection.update_one(
                        {"order_id": order["order_id"]},
                        {
                            "$set": {
                                "current_status": next_status,
                                "last_updated": now.isoformat()
                            },
                            "$push": {
                                "status_history": {
                                    "status": next_status,
                                    "timestamp": now.isoformat(),
                                    "updated_by": "SYSTEM_AUTO_PROGRESS"
                                }
                            }
                        }
                    )
                    print(f"Auto-progressed order {order['order_id']} to {next_status}")
                    
        except Exception as e:
            print(f"Error in auto-progression task: {e}")
            
        await asyncio.sleep(60) # Check every minute

@app.on_event("startup")
async def startup_event():
    if AUTO_PROGRESSION:
        asyncio.create_task(auto_progress_task())

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "delivery-service"}

@app.get("/order/{order_id}/status")
def get_status(order_id: str):
    status_doc = status_collection.find_one({"order_id": order_id})
    if not status_doc:
        # If not tracked yet, assume it's just been PLACED (first time tracking)
        # In a real app, this would be triggered by the Order Service
        initial_now = datetime.utcnow().isoformat()
        status_doc = {
            "order_id": order_id,
            "current_status": "PLACED",
            "status_history": [
                {"status": "PLACED", "timestamp": initial_now, "updated_by": "SYSTEM_INIT"}
            ],
            "last_updated": initial_now
        }
        status_collection.insert_one(status_doc)
        status_doc.pop("_id", None)
        return status_doc
    
    status_doc.pop("_id", None)
    return status_doc

@app.post("/order/{order_id}/update-status")
def update_status(order_id: str, req: StatusUpdateRequest, updated_by: str = Depends(get_current_user_email)):
    status_doc = status_collection.find_one({"order_id": order_id})
    if not status_doc:
        raise HTTPException(status_code=404, detail="Order tracking not found")
    
    current_status = status_doc["current_status"]
    validate_transition(current_status, req.new_status)
    
    now = datetime.utcnow().isoformat()
    status_collection.update_one(
        {"order_id": order_id},
        {
            "$set": {
                "current_status": req.new_status,
                "last_updated": now
            },
            "$push": {
                "status_history": {
                    "status": req.new_status,
                    "timestamp": now,
                    "updated_by": updated_by
                }
            }
        }
    )
    
    return {"message": f"Status updated to {req.new_status}"}
