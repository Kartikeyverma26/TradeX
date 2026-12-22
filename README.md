# TradeX – Export & Trade Management Platform

<p align="center">
  <strong>A Web-Based Export & Trade Management SaaS Platform</strong>
</p>

<p align="center">
  Simplifying product management, client management, shipment tracking, and business operations through a centralized platform.
</p>

---

## 1. Overview

**TradeX** is a web-based export and trade management platform designed to simplify and organize business operations through a centralized management system.

The platform provides an integrated environment for managing products, clients, shipments, and user accounts. It offers role-based access for administrators and regular users, enabling secure operations and better control over business activities.

Built using a lightweight HTML, CSS, and JavaScript frontend with a Java 25 and Spring Boot 3.5.16 backend, TradeX uses MySQL for persistent data storage and Maven for dependency and build management.

### Key Objectives

- Centralize export and trade management operations.
- Simplify product and client management.
- Provide shipment creation and tracking functionality.
- Implement secure authentication and role-based authorization.
- Enable administrators to monitor registered users.
- Maintain account activity records.
- Provide a structured and maintainable backend architecture.

---

## 2. Features

### Authentication & User Management
- User registration and login.
- Secure authentication.
- Role-based access control.
- User account management.
- Session-based authentication and access control.

### Product Management
- Add new products.
- View available products.
- Update existing product information.
- Delete product records.
- Maintain centralized product information.

### Client Management
- Register and manage clients.
- View client information.
- Update client records.
- Maintain organized client data.

### Shipment Management
- Create shipment records.
- Store shipment-related information.
- View shipment details.
- Track shipment status.
- Manage shipment information.

### Admin Dashboard
- Dedicated administrator interface.
- Monitor registered users.
- View user account information.
- Manage platform-related records.
- Monitor account activity.

### Account Activity Logging
- Maintain user activity records.
- Associate activities with user accounts.
- Store activity information in MySQL.
- Support administrative monitoring.

### Security & Validation
- Spring Security integration.
- Role-based authorization.
- Bean Validation for incoming data.
- CSRF protection.
- Secure database configuration.

---

## 3. Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Frontend | HTML5 | Web page structure |
| Frontend | CSS3 | Styling and responsive layouts |
| Frontend | JavaScript | Frontend functionality and API communication |
| Backend | Java 25 | Core backend development |
| Backend Framework | Spring Boot 3.5.16 | Backend application framework |
| API Development | Spring Web | REST API development |
| ORM | Hibernate | Object-relational mapping |
| Data Access | Spring Data JPA | Database operations |
| Security | Spring Security | Authentication and authorization |
| Validation | Bean Validation | Input validation |
| Database | MySQL | Persistent data storage |
| Build Tool | Apache Maven | Dependency and build management |
| Testing | JUnit / Spring Boot Test | Backend testing |
| Testing Database | H2 | Database testing |
| Version Control | Git | Source code management |
| Repository Hosting | GitHub | Project hosting |

---

## 4. Architecture

TradeX follows a layered backend architecture that separates application responsibilities into independent components.

### Architecture Layers

**1. Client Layer**

The frontend provides the user interface through HTML, CSS, and JavaScript. Users interact with the platform through a web browser.

**2. Presentation Layer**

Spring Boot controllers handle incoming HTTP requests, process API operations, and return appropriate responses.

**3. Security Layer**

Spring Security manages authentication, authorization, session handling, and role-based access control.

**4. Business Logic Layer**

The service layer contains the application's business logic, including user management, product operations, client management, shipment processing, and account activity.

**5. Data Access Layer**

Spring Data JPA and Hibernate handle database interactions through repository interfaces and ORM operations.

**6. Database Layer**

MySQL stores users, products, clients, shipments, and account activity records.

### System Architecture Diagram

<p align="center">
  <img src="docs/diagrams/architecture-diagram.png" alt="TradeX System Architecture Diagram" width="900"/>
</p>

---

## 5. System Flow Diagrams

This section illustrates the primary workflows within TradeX, including user authentication, shipment management, and overall business operations.

### 5.1 User Registration & Authentication Flow

The registration and authentication workflow allows users to create accounts, authenticate their credentials, and access the appropriate dashboard.

<p align="center">
  <img src="docs/diagrams/auth-sequence-flow.png" alt="User Registration and Authentication Sequence Diagram" width="900"/>
</p>

### 5.2 Shipment Creation & Tracking Flow

This workflow demonstrates how users create shipments, validate shipment information, store records, and retrieve shipment status.

<p align="center">
  <img src="docs/diagrams/shipment-sequence-flow.png" alt="Shipment Creation and Tracking Sequence Diagram" width="900"/>
</p>

### 5.3 Overall TradeX Business Workflow

The following flowchart provides a high-level overview of how administrators and regular users interact with different modules of the platform.

<p align="center">
  <img src="docs/diagrams/application-flow.png" alt="Overall TradeX Business Workflow" width="900"/>
</p>

---

## 6. Project Structure

TradeX is organized into separate frontend and backend directories to maintain a clear separation between presentation and business logic.

### Repository Structure

```text
TradeX/
│
├── .vscode/
│
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── ...
│   ├── js/
│   │   ├── config.local.example.js
│   │   └── ...
│   ├── assets/
│   │   └── ...
│   └── ...
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/tradex/
│   │   │   │       └── ...
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   │
│   │   └── test/
│   │       └── java/
│   │           └── ...
│   │
│   ├── db/
│   │   └── schema.sql
│   │
│   ├── pom.xml
│   └── README.md
│
├── docs/
│   └── diagrams/
│       ├── architecture-diagram.png
│       ├── application-flow.png
│       ├── auth-sequence-flow.png
│       └── shipment-sequence-flow.png
│
├── .gitignore
└── README.md
```

*Note: The tree above shows known repository paths and representative directories. Expand the `...` entries using the actual repository structure.*

### Backend Package Responsibilities

| Component | Responsibility |
|---|---|
| Controller | Handles incoming REST API requests |
| Service | Implements application business logic |
| Repository | Manages database access |
| Entity | Represents database records |
| Configuration | Contains application and security configuration |
| Resources | Stores application properties and resources |

---

## 7. Getting Started

Follow these instructions to configure and run TradeX locally.

### 7.1 Prerequisites

Install the following tools before starting:

| Requirement | Version |
|---|---|
| Java JDK | 25 |
| Apache Maven | Compatible with project |
| MySQL Server | <!-- TODO: specify tested version --> |
| Git | Latest stable version |
| Web Browser | Modern browser |
| Code Editor | VS Code / IntelliJ IDEA |

### 7.2 Clone the Repository

```bash
git clone https://github.com/Kartikeyverma26/TradeX.git
```

Navigate to the project directory:

```bash
cd TradeX
```

### 7.3 Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Verify Java and Maven installations:

```bash
java -version
mvn -version
```

Install project dependencies and compile the application:

```bash
mvn clean install
```

### 7.4 Database Configuration

Start your MySQL server and create the TradeX database:

```sql
CREATE DATABASE tradex;
```

The project includes a database schema file at:

```text
backend/db/schema.sql
```

Review the schema and initialize the database using the project's actual database setup instructions.

Configure the database connection through the environment variables described below.

### 7.5 Frontend Configuration

The frontend includes a configuration template:

```text
frontend/js/config.local.example.js
```

Create a local configuration file using the provided template:

```text
frontend/js/config.local.js
```

Configure the required frontend settings, including:

- Google Client ID.
- Administrator email configuration.
- Administrator password configuration.
- Backend API configuration, where applicable.

Do not commit local configuration files containing credentials.

### 7.6 Run the Backend

From the `backend` directory:

```bash
mvn spring-boot:run
```

Alternatively, package the application:

```bash
mvn clean package
```

Run the generated JAR:

```bash
java -jar target/tradex-backend-0.0.1-SNAPSHOT.jar
```

The backend API is configured for:

```text
http://localhost:8080/api
```

### 7.7 Run the Frontend

Open the frontend directory in Visual Studio Code:

```bash
cd frontend
```

Use the Live Server extension or another static HTTP development server to serve the frontend.

Make sure the frontend API configuration points to the running backend.

Open the frontend URL in your browser.

---

## 8. Environment Variables

TradeX uses environment variables to manage database connectivity and administrative account configuration.

### Backend Environment Variables

| Variable | Description | Example |
|---|---|---|
| `DB_URL` | MySQL JDBC connection URL | `jdbc:mysql://localhost:3306/tradex` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `<your-password>` |
| `TRADEX_ADMIN_EMAIL` | Initial administrator email | `admin@example.com` |
| `TRADEX_ADMIN_PASSWORD` | Initial administrator password | `<secure-password>` |

The backend also supports the following legacy administrator configuration names:

| Variable | Description |
|---|---|
| `EXPORTNEST_ADMIN_EMAIL` | Legacy administrator email |
| `EXPORTNEST_ADMIN_PASSWORD` | Legacy administrator password |

Use the current `TRADEX_ADMIN_*` variables for new configurations.

### Frontend Configuration

The frontend configuration template is:

```text
frontend/js/config.local.example.js
```

| Configuration | Description |
|---|---|
| `GOOGLE_CLIENT_ID` | Google authentication client identifier |
| `ADMIN.email` | Administrator email configuration |
| `ADMIN.password` | Administrator password configuration |

*Refer to the actual frontend configuration template for the exact syntax and additional settings.*

### Windows CMD Configuration

```cmd
set DB_URL=jdbc:mysql://localhost:3306/tradex
set DB_USER=root
set DB_PASSWORD=your_password
set TRADEX_ADMIN_EMAIL=admin@example.com
set TRADEX_ADMIN_PASSWORD=your_secure_password
```

### Linux / macOS Configuration

```bash
export DB_URL=jdbc:mysql://localhost:3306/tradex
export DB_USER=root
export DB_PASSWORD=your_password
export TRADEX_ADMIN_EMAIL=admin@example.com
export TRADEX_ADMIN_PASSWORD=your_secure_password
```

**Security Notes:**

- Never commit database credentials to GitHub.
- Keep sensitive configuration in local environment variables.
- Do not expose administrator credentials in frontend JavaScript.
- Use strong passwords for production deployments.
- Ensure local configuration files are excluded through `.gitignore`.

---

## 9. API Reference

TradeX exposes backend functionality through REST APIs.

The backend API base URL is:

```text
http://localhost:8080/api
```

### API Modules

| Module | HTTP Method | Endpoint | Description |
|---|---|---|---|
| Authentication | POST | `<!-- TODO: actual registration route -->` | Register a new user |
| Authentication | POST | `<!-- TODO: actual login route -->` | Authenticate a user |
| Users | GET | `<!-- TODO: actual user route -->` | Retrieve user information |
| Products | GET | `<!-- TODO: actual product route -->` | Retrieve products |
| Products | POST | `<!-- TODO: actual product route -->` | Create a product |
| Products | PUT | `<!-- TODO: actual product update route -->` | Update product information |
| Products | DELETE | `<!-- TODO: actual product delete route -->` | Delete a product |
| Clients | GET | `<!-- TODO: actual client route -->` | Retrieve client information |
| Clients | POST | `<!-- TODO: actual client route -->` | Create a client |
| Shipments | GET | `<!-- TODO: actual shipment route -->` | Retrieve shipment records |
| Shipments | POST | `<!-- TODO: actual shipment route -->` | Create a shipment |
| Shipments | PUT | `<!-- TODO: actual shipment update route -->` | Update shipment information |
| Activity | GET | `<!-- TODO: actual activity route -->` | Retrieve account activity |

*The endpoint paths and HTTP methods must be filled in from the actual Spring Boot controller mappings. The table describes the API modules, not a claim that every listed route is already implemented.*

### API Communication

The frontend communicates with the backend using HTTP requests and JSON data.

The backend processes requests through controllers, applies security and validation rules, executes business logic, and interacts with MySQL through the repository layer.

---

## 10. Database Schema

TradeX uses MySQL as its relational database management system.

The database stores the application's operational and account-related information.

### Main Database Entities

| Entity | Description | Representative Information |
|---|---|---|
| Users | Registered platform accounts | User ID, name, email, password, role |
| Products | Product information | Product ID, name, description, price |
| Clients | Client information | Client ID, name, email, contact details |
| Shipments | Shipment records | Shipment ID, product, client, status |
| Account Activity | User activity records | Activity ID, user ID, action, timestamp |

### Logical Entity Relationship Diagram

> No rendered image was provided for this diagram, so it's kept as Mermaid source below — GitHub renders `mermaid` code blocks natively, so it will still display as a diagram once pushed. If you'd rather have a PNG like the others, generate one the same way you made the other four and drop it into `docs/diagrams/` as `er-diagram.png`, then swap this block for an `<img>` tag the same way the diagrams above were swapped.

```mermaid
erDiagram

    USERS ||--o{ ACCOUNT_ACTIVITY : generates
    USERS ||--o{ SHIPMENTS : manages
    CLIENTS ||--o{ SHIPMENTS : receives
    PRODUCTS ||--o{ SHIPMENTS : included_in

    USERS {
        bigint id PK
        string name
        string email
        string password
        string role
    }

    PRODUCTS {
        bigint id PK
        string name
        string description
        decimal price
    }

    CLIENTS {
        bigint id PK
        string name
        string email
        string contact
    }

    SHIPMENTS {
        bigint id PK
        bigint product_id FK
        bigint client_id FK
        bigint user_id FK
        string status
    }

    ACCOUNT_ACTIVITY {
        bigint id PK
        bigint user_id FK
        string action
        datetime created_at
    }
```

*Note: This is a conceptual database model based on the project's stated entities. Actual table names, column types, foreign keys, and relationships should be verified against `backend/db/schema.sql` and the JPA entity classes.*

---

## 11. Testing

Testing helps verify the reliability and correctness of the TradeX backend and its core functionality.

### Backend Testing

The backend uses Maven and the Spring Boot testing ecosystem.

Run the test suite:

```bash
cd backend
mvn test
```

Run the complete verification lifecycle:

```bash
mvn clean verify
```

The project also includes H2 as a testing database dependency.

### Recommended Testing Areas

| Module | Testing Focus |
|---|---|
| Authentication | Registration, login, invalid credentials |
| Authorization | Role-based access and restricted endpoints |
| Products | Product creation, retrieval, updates, deletion |
| Clients | Client creation and information management |
| Shipments | Shipment creation and status retrieval |
| Database | Data persistence and entity relationships |
| Validation | Missing fields and invalid input |
| Admin Panel | Administrative access and user monitoring |
| Account Activity | Activity recording and retrieval |

### Frontend Testing

Verify the following functionality through a modern web browser:

- Registration and login.
- Dashboard navigation.
- Role-based interface access.
- Product management.
- Client management.
- Shipment creation and tracking.
- Admin dashboard functionality.
- Frontend and backend API communication.

---

## 12. License

<!-- TODO: Add the actual LICENSE type and LICENSE file. -->

No open-source license has been specified for this project yet.

Until a license is added, all rights remain reserved by the project owner.

---

## Repository

**GitHub:** [Kartikeyverma26/TradeX](https://github.com/Kartikeyverma26/TradeX)

---

<p align="center">
  <strong>TradeX</strong>
  <br/>
  Simplifying Export & Trade Management.
</p>
