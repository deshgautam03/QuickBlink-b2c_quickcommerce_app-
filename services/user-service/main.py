import os
import jwt
import bcrypt
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pymongo import MongoClient
from pydantic import BaseModel, EmailStr
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="User Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For production, specify the exact origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Config ───────────────────────────────────────────────────────────────────
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "user_db")
JWT_SECRET = os.getenv("JWT_SECRET", "your-super-secret-jwt-key")
JWT_EXPIRY_HOURS = int(os.getenv("JWT_EXPIRY_HOURS", "24"))
HARDCODED_OTP = os.getenv("OTP", "1234")

# ─── DB ───────────────────────────────────────────────────────────────────────
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
users_collection = db["users"]
users_collection.create_index("email", unique=True)

# ─── Security ─────────────────────────────────────────────────────────────────
bearer_scheme = HTTPBearer()

# ─── Pydantic Models ──────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    otp: str = "1234"

class LoginRequest(BaseModel):
    email: str
    password: str

# ─── Helpers ──────────────────────────────────────────────────────────────────
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))

def create_jwt(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRY_HOURS),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def decode_jwt(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    payload = decode_jwt(credentials.credentials)
    user = users_collection.find_one({"_id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "user-service"}


@app.post("/register", status_code=201)
def register(req: RegisterRequest):
    """Register a new user. OTP must be '1234'."""
    if req.otp != HARDCODED_OTP:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    if users_collection.find_one({"email": req.email}):
        raise HTTPException(status_code=409, detail="Email already registered")

    from bson import ObjectId
    user_id = str(ObjectId())
    user_doc = {
        "_id": user_id,
        "name": req.name,
        "email": req.email,
        "password": hash_password(req.password),
        "created_at": datetime.utcnow().isoformat(),
    }
    users_collection.insert_one(user_doc)

    token = create_jwt(user_id, req.email)
    return {
        "message": "User registered successfully",
        "user_id": user_id,
        "token": token,
    }


@app.post("/login")
def login(req: LoginRequest):
    """Login with email and password, returns JWT."""
    user = users_collection.find_one({"email": req.email})
    if not user or not verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_jwt(user["_id"], user["email"])
    return {
        "message": "Login successful",
        "token": token,
        "user_id": user["_id"],
    }


@app.get("/profile")
def get_profile(current_user: dict = Depends(get_current_user)):
    """Get authenticated user's profile. Requires Bearer JWT."""
    return {
        "user_id": current_user["_id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "created_at": current_user.get("created_at"),
    }
