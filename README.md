# TradeX — One Platform. Complete Trade Management.

TradeX is a full-stack export management application built with Java 25, Spring Boot 3, MySQL, Maven, HTML, CSS, and JavaScript. It provides authenticated CRUD APIs for products, clients, and shipments, plus server-generated CSV exports.

## Architecture

The backend follows Controller → Service → Repository layering:

- **Controller**: HTTP routing, request DTOs, response status, CSV download headers.
- **Service**: business rules, authentication, password hashing, statistics.
- **Repository**: Spring Data JPA persistence.
- **Entity**: Hibernate/JPA mappings.
- **DTO**: validation and API request/response contracts.
- **Configuration**: Spring Security, CORS, environment-backed settings, initial administrator.
- **Exception handling**: centralized JSON error responses.

The frontend is a responsive plain HTML/CSS/JavaScript application. It uses session cookies (`credentials: "include"`) to communicate with the Spring backend.

## Technology and dependencies

- Java 25
- Spring Boot 3.5.16
- Spring Web
- Spring Data JPA / Hibernate
- Spring Security with BCrypt
- Bean Validation
- MySQL Connector/J
- Maven 3.9+
- Plain HTML5, CSS3, and JavaScript

## Database schema

The schema is in [`backend/db/schema.sql`](backend/db/schema.sql). It creates:

- `users`: account name, unique email, BCrypt password hash, role, account status, verification state, registration and last-login timestamps.
- `products`: name, category, price, quantity, destination country.
- `clients`: name, company, email, country.
- `shipments`: product/client foreign keys, shipment date, status.
- `login_activity`: email, login result, login/logout timestamps, and session state.
- `admin_audit`: administrator role and account-status changes.

Hibernate can create/update tables with `spring.jpa.hibernate.ddl-auto=update`. The SQL file is provided for explicit database setup.

## Project structure

```text
TradeX/
├── backend/
│   ├── pom.xml
│   ├── db/
│   ├── .env.example
│   └── src/main/
│       ├── java/com/tradex/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   └── service/
│       └── resources/
└── frontend/
    ├── index.html
    ├── html/
    ├── css/
    └── js/
```

## Setup

### Prerequisites

- JDK 25
- Maven 3.9+
- MySQL 8+
- A static HTTP server for the frontend

### 1. Create the database

```bash
mysql -u root -p < backend/db/schema.sql
```

### 2. Configure environment variables

Spring Boot reads these values from the process environment. `.env.example` is a reference file; Spring does not load `.env` automatically. On Windows PowerShell:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/exportnest_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USER="root"
$env:DB_PASSWORD="your_mysql_password"
$env:TRADEX_ADMIN_EMAIL="admin@exportnest.com"
$env:TRADEX_ADMIN_PASSWORD="a-long-random-password"
$env:CORS_ALLOWED_ORIGIN_PATTERNS="http://localhost:*"
$env:GOOGLE_CLIENT_ID="your-google-web-client-id.apps.googleusercontent.com"
```

The application also supports `PORT` and `JPA_SHOW_SQL`.

You can also run `.\backend\setup.ps1` from the project root to set database and administrator values in the current PowerShell session.

### 3. Build and run the backend

```bash
cd backend
mvn clean package
mvn spring-boot:run
```

The API runs at `http://localhost:8080`.

### 4. Run the frontend

```bash
cd frontend
python -m http.server 5500
```

Open `http://localhost:5500/index.html`.

## Authentication

- `POST /api/auth/register`: create a USER account and start a session.
- `POST /api/auth/login`: authenticate an account and start a session.
- `POST /api/auth/google`: verify a Google ID token and start a session.
- `GET /api/auth/me`: return the current authenticated user.
- `POST /api/auth/logout`: end the session.

Passwords are BCrypt hashes. `/api/**` endpoints require authentication. An initial administrator is created from `TRADEX_ADMIN_EMAIL` and `TRADEX_ADMIN_PASSWORD`. Existing `EXPORTNEST_ADMIN_EMAIL` and `EXPORTNEST_ADMIN_PASSWORD` variables remain supported.

## API reference

All protected endpoints require the session cookie.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/products` | List products |
| GET | `/api/products/page?page=0&size=10&sort=id,asc` | Paginated products |
| GET | `/api/products/search?name=...` | Search products |
| GET | `/api/products/stats` | Product statistics |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| GET | `/api/clients` | List clients |
| POST | `/api/clients` | Create client |
| PUT | `/api/clients/{id}` | Update client |
| DELETE | `/api/clients/{id}` | Delete client |
| GET | `/api/shipments` | Paginated shipments |
| GET | `/api/shipments/all` | All shipments |
| GET | `/api/shipments/stats` | Shipment statistics |
| POST | `/api/shipments` | Create shipment |
| PUT | `/api/shipments/{id}` | Update shipment |
| DELETE | `/api/shipments/{id}` | Delete shipment |
| GET | `/api/exports/products.csv` | Download product CSV |
| GET | `/api/exports/clients.csv` | Download client CSV |
| GET | `/api/exports/shipments.csv` | Download shipment CSV |
| GET | `/api/admin/stats` | Admin-only user statistics |
| GET | `/api/admin/users` | Admin-only paginated, searchable user list |
| PUT | `/api/admin/users/{id}/role` | Admin-only role update |
| PUT | `/api/admin/users/{id}/status` | Admin-only account activation update |
| GET | `/api/admin/activity` | Admin-only searchable login history |
| GET | `/api/admin/audit` | Admin-only administrative audit history |
| GET | `/api/admin/export/users.csv` | Admin-only user CSV export |
| GET | `/api/admin/export/users.xlsx` | Admin-only user Excel export |

The admin interface is available at `/admin/` from the frontend host. Admin APIs accept only ADMIN sessions; other authenticated roles receive a forbidden response.

Validation errors and application errors are returned as JSON: `{ "error": "..." }`.

## Verification

```bash
cd backend
mvn clean test-compile
mvn test
mvn clean package
```

The application uses Java for the backend and does not require Node.js. The frontend is served as static HTML, CSS, and browser JavaScript.

## Production notes

- Set strong database/admin credentials through environment variables or a secret manager.
- Restrict `CORS_ALLOWED_ORIGIN_PATTERNS` to the deployed frontend origin.
- Serve the frontend and API over HTTPS.
- Use a managed MySQL database and scheduled backups.
- Configure reverse proxy/session affinity if multiple application instances are used.
