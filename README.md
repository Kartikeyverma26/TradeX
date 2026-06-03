<div align="center">

# 📦 ExportNest

### **Simplifying Global Trade, One Shipment at a Time**

<br/>

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![MySQL](https://img.shields.io/badge/MySQL-8%2B-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://mysql.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

<br/>

> A full-stack export management platform — products, clients, and shipments  
> tracked from creation to delivery, from a single unified dashboard.

<br/>

[Get Started](#-getting-started) · [API Docs](#-api-reference) · [Screenshots](#-screenshots) · [Contributing](#-contributing)

<br/>

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Authentication](#-authentication)
- [API Reference](#-api-reference)
- [Environment Variables](#-environment-variables)
- [Production Checklist](#-production-checklist)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌍 Overview

**ExportNest** is a full-stack export management platform built for businesses that move goods across borders. Whether you're a small exporter managing a handful of clients or scaling across multiple markets, ExportNest gives you everything you need in one place — no spreadsheets, no chaos.

**What can you do with ExportNest?**

- 📦 **Manage your product catalog** — add, update, search, and organize everything you export
- 🤝 **Maintain a client directory** — keep all your international buyer details structured and accessible
- 🚚 **Track shipments end-to-end** — from `Pending` all the way to `Delivered`
- 📊 **See the big picture** — a live analytics dashboard with real-time stats and summaries
- ⚡ **Move fast** — paginated APIs with search and filter so nothing slows you down

---

## ✨ Features

| # | Feature | Description |
|---|---------|-------------|
| 1 | 📦 **Product Catalog** | Full CRUD for export products with search and pagination |
| 2 | 🤝 **Client Directory** | Manage international buyers with structured contact data |
| 3 | 🚚 **Shipment Tracking** | Lifecycle tracking: Pending → In Transit → Delivered |
| 4 | 📊 **Dashboard Analytics** | Real-time stats, charts, and shipment summaries |
| 5 | 🔐 **Authentication** | User signup/login + separate admin portal |
| 6 | ⚡ **Search & Pagination** | Fast, filterable APIs with sort controls |
| 7 | 📱 **Responsive UI** | Mobile-friendly dashboard that works on any device |

---

## 🛠 Tech Stack

**Backend**

| Technology | Purpose |
|------------|---------|
| [Node.js 18+](https://nodejs.org) | JavaScript runtime |
| [Express.js 4.x](https://expressjs.com) | Web framework & routing |
| [MySQL 8+](https://mysql.com) | Relational database |
| [mysql2](https://github.com/sidorares/node-mysql2) | MySQL client for Node.js |
| [express-validator](https://express-validator.github.io) | Request validation |

**Frontend**

| Technology | Purpose |
|------------|---------|
| HTML5 / CSS3 | Markup and base styling |
| JavaScript (ES6+) | Client-side logic |
| [Tailwind CSS](https://tailwindcss.com) | Utility-first styling via CDN |

---

## 📂 Project Structure

```
ExportNest/
│
├── backend/
│   ├── package.json              # Dependencies & scripts
│   ├── .env.example              # Environment variable template
│   │
│   ├── db/
│   │   └── schema.sql            # Database schema
│   │
│   └── src/
│       ├── server.js             # Entry point — starts HTTP server
│       ├── app.js                # Express app setup, middleware, routes
│       │
│       ├── config/               # DB connection, environment config
│       ├── routes/               # Route definitions (products, clients, shipments)
│       ├── controllers/          # Request handlers
│       ├── services/             # Business logic layer
│       ├── repositories/         # Data access layer (DB queries)
│       ├── validators/           # Input validation schemas
│       ├── middleware/           # Auth, error handling, logging
│       └── utils/                # Shared helpers and utilities
│
└── frontend/
    ├── index.html                # Entry point (redirects to login)
    ├── html/                     # Page templates
    ├── css/                      # Custom stylesheets
    └── js/                       # Client-side scripts & config
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

| Tool | Version | Check |
|------|---------|-------|
| [Node.js](https://nodejs.org) | 18+ | `node -v` |
| [npm](https://npmjs.com) | 8+ | `npm -v` |
| [MySQL](https://mysql.com) | 8+ | `mysql --version` |
| [Git](https://git-scm.com) | Any | `git --version` |

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/yourusername/exportnest.git
cd exportnest
```

---

### Step 2 — Set Up the Database

Connect to your MySQL instance and create the database:

```sql
CREATE DATABASE exportnest_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Then run the schema file to create all tables:

```bash
mysql -u root -p exportnest_db < backend/db/schema.sql
```

> **Optional — Seed Demo Data**
> ```bash
> cd backend
> npm run seed
> ```
> ⚠️ The seed script **replaces** all existing records in the `products`, `clients`, and `shipments` tables.

---

### Step 3 — Configure the Backend

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Run the interactive setup (creates `.env` automatically):

```bash
npm run setup
```

**Or** create the `.env` file manually:

```bash
cp .env.example .env
```

Then fill in your values:

```env
# Server
PORT=8080
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=exportnest_db

# CORS
CORS_ORIGINS=http://localhost:5500
```

Start the development server:

```bash
npm run dev
```

The backend is now running at:

```
http://localhost:8080
```

Verify with the health check endpoint:

```
GET http://localhost:8080/api/health
```

---

### Step 4 — Launch the Frontend

Open a new terminal and serve the frontend:

```bash
cd frontend
python -m http.server 5500
```

Open in your browser:

```
http://localhost:5500
```

Or go directly to the login page:

```
http://localhost:5500/html/login.html
```

---

## 🔐 Authentication

ExportNest has two separate auth layers:

| Layer | Mechanism | Storage |
|-------|-----------|---------|
| **User Auth** | Frontend-only sign up / log in | `localStorage` |
| **Admin Auth** | Credential-based portal | Configured in `frontend/js/config.js` |
| **API Auth** | Currently open (development) | — |

> **🔒 Before going to production**, implement the following on the API layer:
> - JWT access tokens with refresh token rotation
> - Role-Based Access Control (RBAC)
> - Rate limiting on auth endpoints

---

## 📡 API Reference

### Base URL

```
http://localhost:8080/api
```

---

### 📦 Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/products` | Fetch all products |
| `GET` | `/products/page?page=0&size=10&sort=price,asc` | Paginated + sorted products |
| `GET` | `/products/search?name=widget&page=0&size=10` | Search by product name |
| `GET` | `/products/stats` | Aggregate product statistics |
| `POST` | `/products` | Create a new product |
| `PUT` | `/products/:id` | Update a product by ID |
| `DELETE` | `/products/:id` | Delete a product by ID |

---

### 🤝 Clients

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/clients` | Fetch all clients |
| `POST` | `/clients` | Add a new client |
| `PUT` | `/clients/:id` | Update a client by ID |
| `DELETE` | `/clients/:id` | Delete a client by ID |

---

### 🚚 Shipments

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/shipments?page=0&size=10&sort=shipmentDate,desc` | Paginated + sorted shipments |
| `GET` | `/shipments/all` | Fetch all shipments (no pagination) |
| `GET` | `/shipments/stats` | Aggregate shipment statistics |
| `POST` | `/shipments` | Create a new shipment |
| `PUT` | `/shipments/:id` | Update a shipment by ID |
| `DELETE` | `/shipments/:id` | Delete a shipment by ID |

---

### ⚙️ Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health check |

---

## 🔧 Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PORT` | ✅ | Port the server listens on | `8080` |
| `NODE_ENV` | ✅ | Runtime mode | `development` / `production` |
| `DB_HOST` | ✅ | MySQL host | `localhost` |
| `DB_PORT` | ✅ | MySQL port | `3306` |
| `DB_USER` | ✅ | MySQL username | `root` |
| `DB_PASSWORD` | ✅ | MySQL password | `strongpassword` |
| `DB_NAME` | ✅ | Database name | `exportnest_db` |
| `CORS_ORIGINS` | ✅ | Allowed frontend origins | `http://localhost:5500` |

---

## 🛡 Production Checklist

Before deploying to production, work through this checklist:

**Security**
- [ ] Enable HTTPS (SSL/TLS certificate)
- [ ] Implement JWT Authentication with refresh tokens
- [ ] Add Role-Based Access Control (RBAC)
- [ ] Restrict `CORS_ORIGINS` to your actual frontend domain
- [ ] Add rate limiting (e.g., `express-rate-limit`)
- [ ] Use strong, randomly generated database credentials
- [ ] Store secrets in a secret manager (not `.env` files)

**Infrastructure**
- [ ] Configure Nginx as a reverse proxy
- [ ] Run Node.js via PM2 or inside a Docker container
- [ ] Set up automated database backups

**Observability**
- [ ] Set up structured logging (e.g., `winston`, `pino`)
- [ ] Configure error monitoring (e.g., Sentry)
- [ ] Add uptime and performance monitoring

---

## 📸 Screenshots

> Add screenshots to the `screenshots/` folder at the root of the repo.

| Dashboard | Products | Shipments |
|-----------|----------|-----------|
| ![Dashboard](screenshots/dashboard.png) | ![Products](screenshots/products.png) | ![Shipments](screenshots/shipments.png) |

---

## 🤝 Contributing

Contributions are welcome and appreciated! Here's how to get involved:

1. **Fork** the repository
2. **Create** a feature branch
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make** your changes and write clear, atomic commits
   ```bash
   git commit -m "feat: add shipment export to CSV"
   ```
4. **Push** to your fork
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Open** a Pull Request with a clear description of what you changed and why

> Please follow the existing code style and make sure all changes are tested before submitting.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

<br/>

**📦 ExportNest**

*Manage Exports · Track Shipments · Grow Globally*

<br/>

Built with ❤️ by [**Kartikey**](https://github.com/yourusername)

<br/>

⭐ **If ExportNest saved you time, give it a star — it helps others find it!**

<br/>

</div>
