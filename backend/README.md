# ⚙️ ExportTrack API

Backend for **ExportTrack** — manage export catalogs and track shipments.  
Express server with the same routes as the legacy Spring Boot API.

---

## 🚀 Run

```bash
cp .env.example .env   # set DB_PASSWORD
npm install
npm run dev
```

| | |
|---|---|
| 🔗 **Base URL** | `http://localhost:8080/api` |
| 💚 **Health** | `http://localhost:8080/api/health` |
| 🌱 **Seed data** | `npm run seed` |

---

## 📡 Routes by tab

| Tab | Manage / list | Track & stats |
|-----|----------------|---------------|
| 📦 **Products** | `GET /api/products` | `GET /api/products/page`, `GET /api/products/stats` |
| 🤝 **Clients** | `GET /api/clients` | — |
| 🚚 **Shipments** | `GET /api/shipments/all` | `GET /api/shipments`, `GET /api/shipments/stats` |

---

## 📁 Legacy Spring Boot

The folder `src/main/java` (if still present) is **deprecated**. Use this Node server only.

---

<p align="center">
  Part of <strong>📦 ExportTrack</strong> — manage & track exports
</p>
