# QuickBlink - Kubernetes Deployment

This directory contains the full Kubernetes manifests for the QuickBlink Quick-Commerce microservices ecosystem.

## 📁 Directory Structure

- `*-deployment.yaml`: Workload definitions for microservices.
- `*-service.yaml`: Networking and load balancing.
- `configmap.yaml`: Centralized environment variables.
- `secrets.yaml`: Encrypted credentials (JWT, MongoDB).
- `mongodb-statefulset.yaml`: Persistent database orchestrated for scale.
- `mongodb-pvc.yaml`: Persistent storage volume for database safety.

## 🚀 How to Apply

1. **Build Local Images** (if not already built):
   Make sure weights for `user-service`, `product-service`, `cart-order-service`, `delivery-service`, and `frontend` are available in your local Docker registry.
   ```bash
   # Example for one service
   docker build -t user-service:latest ./services/user-service
   ```

2. **Apply Manifests**:
   Apply everything in the `k8s/` directory:
   ```bash
   kubectl apply -f k8s/
   ```

## 🌐 Accessing the Application

- **Frontend**: Accessible at `http://localhost:30000` (NodePort).
- **Backend APIs**: Internally accessible via service names (e.g., `http://product-service:8002`).

## 🛠️ Maintenance Commands

- **Check Status**:
  ```bash
  kubectl get all -n default
  ```

- **View Logs**:
  ```bash
  kubectl logs -f deployment/user-service
  ```

- **Check Storage**:
  ```bash
  kubectl get pvc
  ```

- **Restart a Service**:
  ```bash
  kubectl rollout restart deployment/frontend
  ```

## 🧪 Seeding Data in K8s

Once the pods are running, you can seed the database inside the cluster:
```bash
kubectl exec -it deployment/product-service -- python seed_data.py
```
