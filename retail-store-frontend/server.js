const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors()); // Allows Port 3000 to safely talk to Port 5000
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // Crucial for reading Next.js checkout payloads

// ==========================================
// 1. FETCH INVENTORY FROM DB-SERVER (PORT 5003)
// ==========================================
app.get('/api/products', async (req, res) => {
    try {
        // The gateway asks your Port 5003 database service for the live SQL data
        // NOTE: If your db-server route is just '/products', remove the '/api' from this URL
        const dbResponse = await axios.get('http://localhost:5003/products'); 
        res.json(dbResponse.data);
    } catch (error) {
        console.error("🚨 API Gateway failed to reach Port 5003:", error.message);
        res.status(500).json({ error: "Failed to load store inventory from database service." });
    }
});

// ==========================================
// 2. SEARCH INVENTORY
// ==========================================
app.get('/api/products/search', async (req, res) => {
    try {
        const searchQuery = req.query.q?.toLowerCase() || "";
        
        // Fetch the master catalog from your database microservice
        const dbResponse = await axios.get('http://localhost:5003/products');
        const allProducts = dbResponse.data;
        
        // Filter the items locally in the gateway before sending to Next.js
        const filteredProducts = allProducts.filter(product => 
            product.name.toLowerCase().includes(searchQuery)
        );
        
        res.json(filteredProducts);
    } catch (error) {
        console.error("🚨 Search routing error:", error.message);
        res.status(500).json({ error: "Failed to search procurement matrices." });
    }
});

// ==========================================
// 3. BUY ROUTINE & AUTOMATION WEBHOOK (PORT 5002)
// ==========================================
app.post('/buy', async (req, res) => {
    // UPGRADED: Intercepting the new 'quantity' parameter
    const { product_id, supplier_id, customer_name, shipping_address, quantity } = req.body;
    const storeOrderId = `STORE-${Math.floor(1000 + Math.random() * 9000)}`;
    
    try {
        // Fire the asynchronous request to the automation engine running on 5002
        await axios.post('http://localhost:5002/trigger-fulfillment', {
            orderId: storeOrderId,
            supplierId: supplier_id,
            customerName: customer_name,
            shippingAddress: shipping_address,
            quantity: quantity // <-- NEW: Bridging the gap so the bot gets the number!
        });

        // Send a JSON success signal back so Next.js shows the Green checkmark
        res.status(200).json({ 
            success: true, 
            message: "Order successfully routed to automation pipeline." 
        });

    } catch (err) {
        console.error("🚨 Storefront failed to alert the automation server on Port 5002:", err.message);
        res.status(500).json({ 
            success: false, 
            error: "Fulfillment pipeline connection failed." 
        });
    }
});

app.listen(PORT, () => {
    console.log(`🛒 Retail Storefront API Gateway running at http://localhost:${PORT}`);
});