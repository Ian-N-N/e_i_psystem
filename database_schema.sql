-- Drop existing tables to allow clean re-seeding
DROP TABLE IF EXISTS order_items, inventory_logs, orders, products, customers, categories, users, advertisements, password_reset_requests, shifts CASCADE;

-- Users Table (Admin & Cashier)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'admin', 'cashier', 'customer'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    retail_price INTEGER NOT NULL, -- Stored in cents
    wholesale_price INTEGER NOT NULL, -- Stored in cents
    stock_quantity INTEGER DEFAULT 0 NOT NULL,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers Table
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(150) UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    password_hash VARCHAR(255),
    requires_password_change BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Password Reset Requests
CREATE TABLE password_reset_requests (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'resolved'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Advertisements
CREATE TABLE advertisements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    link_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shifts Table
CREATE TABLE shifts (
    id SERIAL PRIMARY KEY,
    cashier_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    starting_balance INTEGER DEFAULT 0 NOT NULL, -- Stored in cents
    expected_cash INTEGER DEFAULT 0 NOT NULL,
    actual_cash INTEGER,
    status VARCHAR(20) DEFAULT 'open' -- 'open', 'closed'
);

-- Orders Table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Cashier who processed it (if POS)
    order_type VARCHAR(20) NOT NULL, -- 'pos', 'online'
    status VARCHAR(20) DEFAULT 'completed', -- 'pending', 'completed', 'cancelled', 'refunded'
    payment_status VARCHAR(20) DEFAULT 'paid', -- 'unpaid', 'paid', 'refunded'
    payment_method VARCHAR(50) DEFAULT 'cash', -- 'cash', 'card', 'mpesa'
    total_amount INTEGER NOT NULL, -- Stored in cents
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items Table
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    unit_price INTEGER NOT NULL, -- Stored in cents
    subtotal INTEGER NOT NULL -- Stored in cents
);

-- Inventory Logs (For tracking stock changes over time)
CREATE TABLE inventory_logs (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Who changed the inventory
    change_amount INTEGER NOT NULL, -- Positive for stock in, negative for sale
    reason VARCHAR(100) NOT NULL, -- e.g., 'SALE', 'RESTOCK', 'ADJUSTMENT'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Setup Sample Data
INSERT INTO categories (id, name, description) VALUES 
(1, 'Phone Accessories', 'Chargers, cases, screen protectors'),
(2, 'Computer Accessories', 'Mice, keyboards, hubs'),
(3, 'Electronics', 'Torches, trimmers, speakers')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;

SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));

INSERT INTO products (category_id, sku, name, description, retail_price, wholesale_price, stock_quantity) VALUES 
(1, 'PH-CHG-001', 'Fast Charge USB-C Adapter', '20W PD Fast Charger', 1999, 800, 50),
(1, 'PH-CBL-002', 'Braided Lightning Cable', '6ft durable lightning cable', 1499, 500, 100),
(2, 'PC-HUB-001', '7-in-1 USB-C Hub', 'HDMI, SD, USB 3.0', 4999, 2500, 30),
(2, 'PC-MSE-002', 'Wireless Ergonomic Mouse', 'Bluetooth quiet click', 2999, 1200, 45),
(3, 'EL-TRC-001', 'Tactical LED Torch', '1000 Lumens waterproof', 3499, 1500, 25),
(3, 'EL-TRM-002', 'Pro Hair Trimmer', 'Rechargeable cordless', 4500, 2000, 15),
(3, 'EL-SPK-003', 'Portable Bluetooth Speaker', 'Deep bass, 12h playtime', 5999, 3000, 40)
ON CONFLICT (sku) DO NOTHING;
