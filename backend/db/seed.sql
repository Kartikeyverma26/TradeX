-- TradeX sample data (run with a MySQL client after creating the database)
USE exportnest_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE shipments;
TRUNCATE TABLE products;
TRUNCATE TABLE clients;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO products (name, category, price, quantity, destination_country) VALUES
('Basmati Rice Premium', 'Grains', 520.00, 800, 'United States'),
('Organic Turmeric Powder', 'Spices', 18.50, 2500, 'United Kingdom'),
('Handloom Cotton Fabric', 'Textiles', 12.75, 3200, 'Germany'),
('Leather Travel Bags', 'Accessories', 95.00, 450, 'France'),
('Assam Black Tea', 'Beverages', 8.25, 5000, 'Canada'),
('Brass Home Decor Set', 'Handicrafts', 42.00, 600, 'Australia'),
('Pharmaceutical APIs', 'Chemicals', 125.00, 1200, 'Japan'),
('Frozen Mango Pulp', 'Food', 6.50, 8000, 'UAE');

INSERT INTO clients (name, company_name, email, country) VALUES
('Tim Cook', 'Apple Inc.', 'procurement@apple.com', 'United States'),
('Satya Nadella', 'Microsoft Corporation', 'global.trade@microsoft.com', 'United States'),
('Andy Jassy', 'Amazon.com Inc.', 'vendor.relations@amazon.com', 'United States'),
('Sundar Pichai', 'Alphabet Inc. (Google)', 'partners@google.com', 'United States'),
('Han Jong-hee', 'Samsung Electronics', 'export@samsung.com', 'South Korea'),
('Koji Sato', 'Toyota Motor Corporation', 'supply.chain@toyota.jp', 'Japan'),
('Oliver Blume', 'Volkswagen Group', 'procurement@volkswagen.de', 'Germany'),
('Warren Buffett', 'Berkshire Hathaway Inc.', 'trade@berkshirehathaway.com', 'United States'),
('Jamie Dimon', 'JPMorgan Chase & Co.', 'institutional.trade@jpmorgan.com', 'United States'),
('Doug McMillon', 'Walmart Inc.', 'global.sourcing@walmart.com', 'United States'),
('Mark Zuckerberg', 'Meta Platforms Inc.', 'business@meta.com', 'United States'),
('Jensen Huang', 'NVIDIA Corporation', 'supply@nvidia.com', 'United States'),
('Wael Sawan', 'Shell plc', 'trading@shell.com', 'United Kingdom'),
('Mark Schneider', 'Nestlé S.A.', 'export@nestle.com', 'Switzerland'),
('Hein Schumacher', 'Unilever PLC', 'procurement@unilever.com', 'United Kingdom'),
('Roland Busch', 'Siemens AG', 'global.procurement@siemens.com', 'Germany'),
('Natarajan Chandrasekaran', 'Tata Group', 'exports@tata.com', 'India'),
('Mukesh Ambani', 'Reliance Industries Limited', 'trade@ril.com', 'India'),
('Kenichiro Yoshida', 'Sony Group Corporation', 'b2b.trade@sony.com', 'Japan'),
('James Quincey', 'The Coca-Cola Company', 'global.trade@coca-cola.com', 'United States');

INSERT INTO shipments (product_id, client_id, shipment_date, status) VALUES
(1, 1, '2026-05-28', 'Delivered'),
(2, 2, '2026-05-30', 'In Transit'),
(3, 3, '2026-06-01', 'In Transit'),
(4, 4, '2026-06-02', 'Pending'),
(5, 5, '2026-05-25', 'Delivered'),
(6, 6, '2026-06-03', 'Pending'),
(7, 7, '2026-05-29', 'Delivered'),
(8, 8, '2026-06-01', 'In Transit'),
(1, 9, '2026-06-04', 'Pending'),
(5, 10, '2026-05-20', 'Delivered'),
(3, 11, '2026-05-15', 'Delivered'),
(2, 12, '2026-06-05', 'Pending'),
(4, 13, '2026-06-06', 'In Transit'),
(6, 14, '2026-06-07', 'Pending'),
(7, 15, '2026-05-22', 'Delivered'),
(8, 16, '2026-06-08', 'In Transit'),
(1, 17, '2026-06-09', 'Pending'),
(2, 18, '2026-06-10', 'Delivered'),
(3, 19, '2026-06-11', 'In Transit'),
(5, 20, '2026-06-12', 'Pending');
