-- ExportNest MySQL schema (compatible with existing Hibernate-created tables)
CREATE DATABASE IF NOT EXISTS exportnest_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE exportnest_db;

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
  status VARCHAR(64) NOT NULL
);
