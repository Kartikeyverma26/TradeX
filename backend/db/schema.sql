-- TradeX MySQL schema (compatible with existing Hibernate-created tables)
CREATE DATABASE IF NOT EXISTS exportnest_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE exportnest_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'STAFF',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  account_active BOOLEAN NOT NULL DEFAULT TRUE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS products (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(255) NOT NULL,
  price DOUBLE NOT NULL,
  quantity INT NOT NULL,
  destination_country VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS clients (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  country VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS shipments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  client_id BIGINT NOT NULL,
  shipment_date DATE NOT NULL,
  status VARCHAR(64) NOT NULL,
  CONSTRAINT fk_shipment_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_shipment_client FOREIGN KEY (client_id) REFERENCES clients(id)
);

CREATE TABLE IF NOT EXISTS login_activity (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_email VARCHAR(255) NOT NULL,
  login_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  successful BOOLEAN NOT NULL,
  logout_at TIMESTAMP NULL,
  session_reference CHAR(36) NULL UNIQUE,
  INDEX idx_login_activity_time (login_at),
  INDEX idx_login_activity_email (user_email)
);

CREATE TABLE IF NOT EXISTS admin_audit (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_email VARCHAR(255) NOT NULL,
  action_name VARCHAR(80) NOT NULL,
  target_user_id BIGINT NULL,
  description VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_admin_audit_time (created_at)
);
