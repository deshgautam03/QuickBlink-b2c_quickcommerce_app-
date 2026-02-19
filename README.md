# QuickBlink - B2C Quick Commerce Ecosystem 🍎🚀

QuickBlink is a high-performance, full-stack microservices application designed for the modern "Instant Grocery" market. It simulates a premium shopping experience with sub-15 minute delivery tracking, secure authentication, and a sleek, responsive UI.

## 🏗️ Architecture Overview

The system follows a **Microservices Architecture** where each service is decoupled, containerized, and communicates via RESTful APIs.

```mermaid
graph TD
    A[React Frontend] --> B[User Service :8001]
    A --> C[Product Service :8002]
    A --> D[Cart & Order Service :8003]
    A --> E[Delivery Service :8004]
    
    C -.-> D
    D -.-> E
    
    B[(MongoDB)]
    C[(MongoDB)]
    D[(MongoDB)]
    E[(MongoDB)]
```

### Core Services:
1.  **User Service**: Handles JWT-based authentication, registration, and profile management.
2.  **Product Catalog**: Manages a searchable inventory of 30+ products across 5 categories with pagination.
3.  **Cart & Order Service**: Manages temporary shopping carts and processes permanent order records.
4.  **Delivery Service**: A state-machine-driven service that simulates live order status progression (Packed -> Out for Delivery -> Delivered).

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS v4, Lucide React icons, Axios.
- **Backend**: Python 3.11, FastAPI (Asynchronous Framework).
- **Database**: MongoDB (NoSQL) with 1:1 service mapping.
- **Infrastructure**: Docker, Docker Compose, Kubernetes (Deployments, StatefulSets, PVCs, NodePort).

---

## 📡 API Documentation

### 1. User Service (Port 8001)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/register` | Create a new account (OTP: 1234) |
| `POST` | `/login` | High-speed authentication; returns JWT |
| `GET` | `/profile` | Retrieve user details (Requires Bearer Token) |

### 2. Product Service (Port 8002)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/categories` | List all unique product categories |
| `GET` | `/products` | List all products (supports `limit`, `offset`, and `category` filters) |
| `GET` | `/products/{id}` | Get specific product details |

### 3. Cart & Order Service (Port 8003)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/cart/add` | Add an item to the user's persistent cart |
| `POST` | `/cart/remove` | Remove an item |
| `GET` | `/cart` | View current cart items and total |
| `POST` | `/order/create` | **Checkout**: Converts cart to order, clears cart |
| `GET` | `/orders` | View user's personal order history |

### 4. Delivery Service (Port 8004)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/order/{id}/status` | Live tracking status and history timeline |
| `POST` | `/order/{id}/update-status` | Manual status update (Admin simulation) |

---

## 🚀 Setup & Execution

### Prerequisites
- Docker Desktop
- Node.js (Optional for local dev)
- Python 3.8+ (For database seeding)

### Option 1: Docker Compose (Recommended)
This starts all 4 microservices, the database, and the frontend in one command.
```bash
docker-compose up --build
```
- **Frontend**: `http://localhost:5173`
- **Seeding Data**: (Run in root)
  ```bash
  docker exec -it product-service python seed_data.py
  ```

### Option 2: Kubernetes (Production-Ready)
Deploy to your local k8s cluster (Minikube/Docker Desktop):
```bash
kubectl apply -f k8s/
```
- **Frontend**: `http://localhost:30000` (NodePort)

---

## 📝 Assumptions & Limitations

- **Authentication**: Simulated OTP "1234" used for rapid testing.
- **Payments**: Payment flow is successful by default (simulation).
- **Logistics**: Order "Auto-progression" is enabled to demonstrate the animated tracking UI.
- **Placeholder Images**: Used for products to focus on core functionality and state-machine logic over visual assets within the 3-day development timeline.
- **Search Scope**: The current implementation supports robust category-based filtering; full-text search is prioritized as a future enhancement.

## 🛠️ Known Issues & Future Enhancements

- **Search Functionality**: The search bar UI is fully integrated, but full backend text filtering is not yet implemented. Products currently filter dynamically based on categories.
- **Dynamic Images**: Currently using high-performance placeholders (`placehold.co`). Real product images can be integrated by simply updating the `image_url` field in the MongoDB `products` collection.
- **API Gateway**: Adding a centralized gateway (e.g., Kong or Nginx) for unified request routing.


## 🤖 AI Tools Transparency

This project was built with the assistance of advanced AI orchestration:
- **Google Antigravity**: Orchestrated the entire development lifecycle, from system architecture and multi-repo scaffolding to frontend implementation and k8s configuration.
- **Google Stitch**: Provided the core design tokens and UI references for the premium Look & Feel.
- **What was AI-implemented**: 100% of the microservice logic, database schemas, Docker/k8s manifests, and React context management.
- **Manual Adjustments**: Final verification of service-to-service communication, CORS security headers, and image fallback logic.

---

## 👨‍💻 Submission Info
- **Developer**: Desh Deepak Gautam
- **Submission Date**: 2026-02-19
- **Completion Time**: ~12 hours total development cycle
