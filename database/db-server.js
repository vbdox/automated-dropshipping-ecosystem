const express = require('express');
const { Pool } = require('pg');
const path = require('path');
const app = express();
const PORT = 5003; 

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'dropship_ecosystem',
    password: 'Super]user',
    port: 5432,
});

app.get('/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT *, retail_price AS price, supplier_item_id AS supplier_id FROM products');
        res.json(result.rows); 
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch inventory" });
    }
});

app.get('/products/search', async (req, res) => {
    try {
        const searchWildcard = `%${req.query.q || ""}%`;
        const result = await pool.query('SELECT *, retail_price AS price, supplier_item_id AS supplier_id FROM products WHERE name ILIKE $1', [searchWildcard]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: "Failed to search inventory" });
    }
});

app.post('/log-order', async (req, res) => {
    const { store_order_id, supplier_reference, customer_name, retail_price, wholesale_cost, supplier_id, quantity } = req.body;
    
    try {
        const productQuery = await pool.query('SELECT name FROM products WHERE supplier_item_id = $1', [supplier_id]);
        const final_item = productQuery.rows.length > 0 ? productQuery.rows[0].name : 'Unknown Product';
        
        const final_quantity = parseInt(quantity) || 1; 
        const total_retail = parseFloat(retail_price) * final_quantity;
        const total_wholesale = parseFloat(wholesale_cost) * final_quantity;
        const net_profit = (total_retail - total_wholesale).toFixed(2);

        const queryText = `
            INSERT INTO orders (store_order_id, supplier_reference, customer_name, retail_price, wholesale_cost, net_profit, item_name, quantity)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *;
        `;
        
        const result = await pool.query(queryText, [store_order_id, supplier_reference, customer_name, retail_price, wholesale_cost, net_profit, final_item, final_quantity]);
        
        console.log(`\n💾 [Database Saved] Record created for ${final_quantity}x ${final_item}. Net Profit: +$${net_profit}`);
        res.json({ success: true, record: result.rows[0] });
    } catch (err) {
        console.error("❌ [Database Error]", err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/financial-summary', async (req, res) => {
    try {
        const totalProfitQuery = await pool.query('SELECT SUM(net_profit) as total_net, COUNT(*) as total_orders FROM orders;');
        res.json(totalProfitQuery.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/dashboard-feed', async (req, res) => {
    try {
        const ordersQuery = await pool.query('SELECT * FROM orders ORDER BY id DESC LIMIT 50;');
        res.json({ orders: ordersQuery.rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// NEW: Top Selling Products Leaderboard
// ==========================================
app.get('/api/top-products', async (req, res) => {
    try {
        // Groups identical items, adds up their quantities, and sorts largest to smallest
        const query = `
            SELECT item_name, SUM(quantity) as total_sold 
            FROM orders 
            GROUP BY item_name 
            ORDER BY total_sold DESC 
            LIMIT 10;
        `;
        const result = await pool.query(query);
        res.json({ top_products: result.rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`🗄️ Database Server & Dashboard listening at http://localhost:${PORT}`);
});