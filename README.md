# ShopEase

ShopEase is a beginner-friendly full-stack e-commerce project. Customers can browse products, manage a database-backed cart, and place orders. Store administrators sign in through a separate admin page to manage products and orders.

## Technologies

- Frontend: React, Vite, JavaScript, CSS, React Router DOM, Axios, Lucide React
- Backend: Node.js, Express, Mongoose, MongoDB Atlas, bcrypt, JWT

## Features

- Customer registration and login with hashed passwords
- Separate administrator login and role-protected admin APIs
- Product listing, search, category and price filters
- Persistent customer carts and server-calculated totals
- Transactional checkout with stock verification and reduction
- Customer order history and admin order-status updates
- Admin product CRUD, dashboard metrics, and customer listing
- Responsive storefront and admin pages

## Requirements

- Node.js and npm
- A MongoDB Atlas cluster

## MongoDB Atlas and server setup

1. In Atlas, create a database user and allow your development IP under **Network Access**.
2. Select **Connect → Drivers** and copy the connection string.
3. Open PowerShell in the project root and create the local environment file:

   ```powershell
   Copy-Item .\server\.env.example .\server\.env
   ```

4. Edit `server/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`. For Atlas, use a URI like:

   ```text
   mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/shopease
   ```

   Replace the placeholders with your Atlas database username, password, and cluster host. If your network's default DNS cannot resolve Atlas SRV records, set `DNS_SERVERS` to working resolver IP addresses in `server/.env`.
5. Install backend packages and create an administrator account:

   ```powershell
   cd .\server
   npm install
   ```

   Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env`. Use a password of at least eight characters. Then run:

   ```powershell
   npm run create-admin
   ```

   The password is hashed before it is saved. Customer registration cannot create administrator accounts. After the admin account is created, remove `ADMIN_PASSWORD` from `.env` and keep that file private.

## Run the application

Open two PowerShell terminals.

Backend terminal:

```powershell
cd D:\E-Commerce\server
npm start
```

Frontend terminal:

```powershell
cd D:\E-Commerce\client
npm install
npm run dev
```

Open the frontend URL printed by Vite, usually `http://localhost:5173`.

- Customer registration/login: `/register` and `/login`
- Administrator login: `/admin/login`
- Admin dashboard: `/admin` (requires an administrator account)

The frontend uses `http://localhost:5000/api` by default. To change it, set `VITE_API_URL` in a `client/.env` file.

## API endpoints

Authentication:

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public; always creates a customer |
| POST | `/api/auth/login` | Customer login |
| POST | `/api/auth/admin/login` | Administrator login |
| GET | `/api/auth/profile` | Signed-in user |

Products:

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/products` | Public; supports `search`, `category`, `minPrice`, `maxPrice` |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Administrator |
| PUT | `/api/products/:id` | Administrator |
| DELETE | `/api/products/:id` | Administrator |

Cart and orders:

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/cart` | Signed-in customer |
| POST | `/api/cart` | Signed-in customer |
| PUT | `/api/cart/:productId` | Signed-in customer |
| DELETE | `/api/cart/:productId` | Signed-in customer |
| POST | `/api/orders` | Signed-in customer |
| GET | `/api/orders/my-orders` | Signed-in customer; returns only their orders |
| GET | `/api/orders` | Administrator |
| PATCH | `/api/orders/:id/status` | Administrator |
| GET | `/api/admin/customers` | Administrator |

Protected API requests use this header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Tests

Run backend tests:

```powershell
cd D:\E-Commerce\server
npm test
```

Build and lint the frontend:

```powershell
cd D:\E-Commerce\client
npm run lint
npm run build
```
