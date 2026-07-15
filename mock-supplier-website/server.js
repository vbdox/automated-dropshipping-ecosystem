const express = require('express');
const { Pool } = require('pg');
const app = express();
const PORT = 5001; 

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

// Connect directly to your PostgreSQL database
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'dropship_ecosystem',
    password: 'Super]user',
    port: 5432,
});

app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (email === 'bot@dropshipper.com' && password === 'securepassword123') {
        // Redirect the bot to a safe landing page
        res.redirect('/supplier-dashboard?authenticated=true');
    } else {
        res.render('login', { error: 'Invalid supplier credentials' });
    }
});

// Safe landing page for the bot after a successful login
app.get('/supplier-dashboard', (req, res) => {
    res.send('Supplier Bot Authenticated. Awaiting product navigation.');
});

app.get('/product/:id', async (req, res) => {
    const isAuthenticated = req.query.authenticated === 'true';
    
    try {
        // EXACT MATCH FIX: Using supplier_cost and supplier_item_id from your pgAdmin schema
        const result = await pool.query(
            'SELECT *, supplier_cost AS price FROM products WHERE supplier_item_id = $1', 
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).send('Product not found on supplier site.');
        }

        const product = result.rows[0];
        res.render('product', { product, id: req.params.id, isAuthenticated });
    } catch (err) {
        console.error("❌ Supplier DB Error:", err);
        res.status(500).send('Internal database error on supplier end.');
    }
});

app.post('/checkout', (req, res) => {
    const { customer_name, shipping_address } = req.body;
    const supplierOrderReference = `SUP-${Math.floor(100000 + Math.random() * 900000)}`;
    
    res.send(`
        <h1>Order Confirmed!</h1>
        <p>Thank you, your bulk automation request processed successfully.</p>
        <div id="receipt-summary">
            Order Reference: <span id="order-ref">${supplierOrderReference}</span><br>
            Shipped To: <span id="shipped-to">${customer_name}</span>
        </div>
    `);
});

app.listen(PORT, () => {
    console.log(`🚀 Mock Supplier running at http://localhost:${PORT}`);
});