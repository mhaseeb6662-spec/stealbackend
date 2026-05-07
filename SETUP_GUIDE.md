# 🔩 SteelPOS Backend — Setup Guide

## 📁 Folder Structure
```
steelpos-backend/
├── server.js           ← Main entry point
├── .env                ← Environment variables (secret)
├── package.json        ← Dependencies
├── middleware/
│   └── auth.js         ← JWT token verify karta hai
├── models/
│   ├── User.js         ← Admin + Staff schema
│   ├── Product.js      ← Products schema
│   ├── Purchase.js     ← Purchases schema
│   └── Sale.js         ← Sales schema
└── routes/
    ├── auth.js         ← /api/auth/*
    ├── products.js     ← /api/products/*
    ├── purchases.js    ← /api/purchases/*
    ├── sales.js        ← /api/sales/*
    ├── staff.js        ← /api/staff/*
    └── dashboard.js    ← /api/dashboard
```

---

## 🛠️ Step 1: Prerequisites Install Karein

Yeh teen cheezein PC pe zaroor honi chahiye:

### 1. Node.js Install
- https://nodejs.org se download karein (LTS version)
- Install ke baad: `node --version` likho terminal mein

### 2. MongoDB Install (Community Edition - Free)
- https://www.mongodb.com/try/download/community
- Windows: .msi file download karein aur install karein
- MongoDB Compass bhi install karna (GUI tool)

### 3. MongoDB Service Start Karein
```bash
# Windows Command Prompt (as Administrator):
net start MongoDB

# Ya MongoDB Compass open karo, woh automatically start ho jata hai
```

---

## 🚀 Step 2: Backend Setup

### Terminal mein yeh commands chalao:

```bash
# 1. Folder mein jao
cd steelpos-backend

# 2. Dependencies install karo
npm install

# 3. .env file check karo (pehle se bani hui hai)
# MONGO_URI=mongodb://localhost:27017/steelpos
# JWT_SECRET=steelpos_super_secret_key_2024
# PORT=5000

# 4. Server start karo
npm run dev
```

### Agar sab theek gaya, yeh dikhe ga:
```
✅ MongoDB connected: steelpos database
🚀 SteelPOS Server running on http://localhost:5000
```

---

## 👤 Step 3: Admin Account Banao

Pehli baar backend chalane ke baad, admin account banao:

```bash
# Browser mein ya Postman mein yeh URL open karo:
POST http://localhost:5000/api/auth/setup-admin
```

Isse admin@steelpos.com / admin123 account ban jayega.

---

## 🔗 Step 4: React Frontend Connect Karein

### apiService.js file banao frontend mein:

```javascript
// src/services/api.js
const BASE_URL = 'http://localhost:5000/api';

// Token localStorage mein save karo login ke baad
const getToken = () => localStorage.getItem('steelpos_token');

const headers = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
});

// ─── Auth ───────────────────────────────────────────────────────
export const loginAPI = async (email, password) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (data.success) localStorage.setItem('steelpos_token', data.token);
  return data;
};

// ─── Products ───────────────────────────────────────────────────
export const getProducts  = () => fetch(`${BASE_URL}/products`, { headers: headers() }).then(r => r.json());
export const addProduct   = (d) => fetch(`${BASE_URL}/products`, { method: 'POST', headers: headers(), body: JSON.stringify(d) }).then(r => r.json());
export const updateProduct= (id,d) => fetch(`${BASE_URL}/products/${id}`, { method: 'PUT', headers: headers(), body: JSON.stringify(d) }).then(r => r.json());
export const deleteProduct= (id) => fetch(`${BASE_URL}/products/${id}`, { method: 'DELETE', headers: headers() }).then(r => r.json());

// ─── Sales ──────────────────────────────────────────────────────
export const getSales  = () => fetch(`${BASE_URL}/sales`, { headers: headers() }).then(r => r.json());
export const addSale   = (d) => fetch(`${BASE_URL}/sales`, { method: 'POST', headers: headers(), body: JSON.stringify(d) }).then(r => r.json());
export const deleteSale= (id) => fetch(`${BASE_URL}/sales/${id}`, { method: 'DELETE', headers: headers() }).then(r => r.json());

// ─── Purchases ──────────────────────────────────────────────────
export const getPurchases  = () => fetch(`${BASE_URL}/purchases`, { headers: headers() }).then(r => r.json());
export const addPurchase   = (d) => fetch(`${BASE_URL}/purchases`, { method: 'POST', headers: headers(), body: JSON.stringify(d) }).then(r => r.json());
export const deletePurchase= (id) => fetch(`${BASE_URL}/purchases/${id}`, { method: 'DELETE', headers: headers() }).then(r => r.json());

// ─── Staff ──────────────────────────────────────────────────────
export const getStaff  = () => fetch(`${BASE_URL}/staff`, { headers: headers() }).then(r => r.json());
export const addStaff  = (d) => fetch(`${BASE_URL}/staff`, { method: 'POST', headers: headers(), body: JSON.stringify(d) }).then(r => r.json());
export const deleteStaff=(id) => fetch(`${BASE_URL}/staff/${id}`, { method: 'DELETE', headers: headers() }).then(r => r.json());

// ─── Dashboard ──────────────────────────────────────────────────
export const getDashboard = () => fetch(`${BASE_URL}/dashboard`, { headers: headers() }).then(r => r.json());
```

---

## 📡 API Endpoints Summary

| Method | URL | Description | Access |
|--------|-----|-------------|--------|
| POST | /api/auth/login | Login | Public |
| POST | /api/auth/setup-admin | Admin setup | Once |
| GET  | /api/auth/me | Profile | Logged in |
| GET  | /api/products | Saare products | All |
| POST | /api/products | Add product | Admin |
| PUT  | /api/products/:id | Update | Admin |
| DELETE | /api/products/:id | Delete | Admin |
| GET  | /api/purchases | Purchases list | Admin |
| POST | /api/purchases | Add purchase + stock | Admin |
| GET  | /api/sales | Sales list | All |
| POST | /api/sales | New sale - stock | All |
| GET  | /api/staff | Staff list | Admin |
| POST | /api/staff | Add staff | Admin |
| GET  | /api/dashboard | Summary stats | Admin |

---

## ⚠️ Common Errors & Solutions

### MongoDB connect nahi ho raha
```bash
# Windows mein MongoDB service start karo:
net start MongoDB
```

### Port already in use
```bash
# .env mein PORT=5001 kar do
```

### npm install error
```bash
# Node.js version check karo: node --version (v18+ chahiye)
```

---

## 🔐 Security Notes

- `.env` file kabhi GitHub pe push mat karna
- JWT_SECRET strong rakho production mein
- MongoDB ke liye username/password lagao production pe

---

## 📞 Test Karein

Browser mein kholein: **http://localhost:5000**

Agar yeh aaye to sab theek hai:
```json
{
  "message": "🔩 SteelPOS Backend is running!",
  "database": "Connected"
}
```
