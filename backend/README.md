# TradeX Backend

TradeX runs on Java 25, Spring Boot, Maven, and MySQL. No Node.js runtime is needed.

From this directory, configure `DB_URL`, `DB_USER`, `DB_PASSWORD`,
`TRADEX_ADMIN_EMAIL`, and `TRADEX_ADMIN_PASSWORD`, then run:

```powershell
mvn spring-boot:run
```

The API listens on `http://localhost:8080`. For database setup, frontend launch,
configuration details, and the API reference, see the root README.
