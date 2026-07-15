# 🌐 Automated Dropshipping & Fulfillment Ecosystem

A full-stack, multi-service e-commerce automation pipeline. This ecosystem features a modern retail storefront, a central API gateway, a mock B2B supplier portal, a Puppeteer-driven robotic fulfillment agent, and a live executive financial dashboard powered by PostgreSQL.

## 🏗️ Architecture & Microservices

This project is broken down into modular microservices, communicating across 5 distinct ports to simulate a real-world enterprise dropshipping pipeline.

| Service | Port | Description | Tech Stack |
| :--- | :--- | :--- | :--- |
| **Retail Storefront** | `:3000` | The customer-facing UI where users browse products and checkout. Features dynamic quantity pricing and URL state management. | Next.js, React, Tailwind CSS |
| **API Gateway** | `:5000` | The central router. Fetches live SQL inventory data for the frontend and intercepts incoming checkout payloads to trigger the automation pipeline. | Node.js, Express, CORS |
| **Mock Supplier Portal** | `:5001` | A simulated B2B supplier node. Features an authenticated partner login and an automated checkout form for bulk fulfillment. | Node.js, Express, EJS, CSS |
| **Automation Bot** | `:5002` | The robotic worker. Receives the gateway payload, launches a headless browser, logs into the B2B portal, and physically processes the wholesale order. | Node.js, Express, Puppeteer |
| **Executive Dashboard** | `:5003` | The database server and financial UI. Logs transactions, calculates net profit with dynamic quantity multipliers, and serves a live financial UI. | PostgreSQL, Node.js, HTML/JS |

## ✨ Key Features

*   **Robotic Process Automation (RPA):** Zero-touch order fulfillment. The Puppeteer bot automatically navigates the supplier portal, authenticates, and inputs dynamic customer data and quantities.
*   **Live Financial Ledger:** Real-time PostgreSQL transaction logging that calculates exact net profit (Retail Price - Wholesale Cost × Quantity).
*   **Executive Dashboard:** A responsive, dark-mode metrics dashboard displaying KPI cards, a live transaction feed, and a Top-Selling Products leaderboard.
*   **Decoupled Architecture:** Strict separation of concerns between the frontend UI, backend gateway, database layer, and third-party supplier simulation.

## 🚀 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16+ recommended)
*   [PostgreSQL](https://www.postgresql.org/) (Running on default port `5432`)

### 1. Database Setup
Create a PostgreSQL database named `dropship_ecosystem` and execute the following SQL to generate the required tables:

```sql
-- Products Catalog
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    supplier_item_id VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    retail_price DECIMAL(10, 2) NOT NULL,
    supplier_cost DECIMAL(10, 2) NOT NULL,
    image_url TEXT
);

-- Financial Ledger & Order History
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    store_order_id VARCHAR(255),
    supplier_reference VARCHAR(255),
    customer_name VARCHAR(255),
    retail_price DECIMAL(10, 2),
    wholesale_cost DECIMAL(10, 2),
    net_profit DECIMAL(10, 2),
    item_name VARCHAR(255),
    quantity INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

Install Dependencies
Navigate into each specific service directory and install the required packages.
# Gateway & Dashboards
npm install express pg cors axios ejs

# Automation Bot
npm install puppeteer express axios

# Next.js Storefront
npm install

Boot the Ecosystem
npm run dev          # Terminal 1 (Port 3000: Next.js Frontend)
node server.js       # Terminal 2 (Port 5000: API Gateway)
node supplier.js     # Terminal 3 (Port 5001: Mock B2B Supplier)
node automation.js   # Terminal 4 (Port 5002: Puppeteer Bot)
node db-server.js    # Terminal 5 (Port 5003: Postgres / Dashboard)

🎮 Usage Loop

1.Navigate to http://localhost:3000 and add an item to your cart.

2.Adjust the quantity and submit the checkout form.

3.Watch Terminal 4 (Port 5002) as the Puppeteer bot physically processes the order on the mock supplier site.

4.Navigate to http://localhost:5003 to view the live net profit on the Executive Dashboard.