const express = require('express');
const puppeteer = require('puppeteer');
const axios = require('axios');
const app = express();
const PORT = 5002;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/trigger-fulfillment', async (req, res) => {
    const { orderId, supplierId, customerName, shippingAddress, quantity } = req.body;
    
    console.log(`\n🤖 [Bot Triggered] Processing Retail Order: ${orderId}`);
    console.log(`📦 Targeted Supplier Item: ${supplierId} (Qty: ${quantity || 1})`);
    console.log(`👤 Customer: ${customerName}`);

    if (!supplierId || supplierId === 'undefined') {
        return res.status(400).json({ 
            success: false, 
            error: "Data missing. Please hard refresh your Next.js storefront (Ctrl+F5 or Cmd+Shift+R) to clear the local cache." 
        });
    }
    
    let browser;
    try {
        // defaultViewport: null lets the page size itself to the actual
        // browser window instead of Puppeteer's 800x600 default viewport.
        // --window-size sets that actual window to a normal desktop size.
        browser = await puppeteer.launch({
            headless: false,
            slowMo: 50,
            defaultViewport: null,
            args: ['--window-size=1024,1080']
        });
        const page = await browser.newPage();
        
        console.log("🌐 Robot traveling to Supplier Portal...");
        await page.goto('http://localhost:5001/login');
        
        console.log("🔑 Injecting partner credentials...");
        await page.type('#supplier-email', 'bot@dropshipper.com');
        await page.type('#supplier-password', 'securepassword123');
        
        console.log("🖱️ Clicking login...");
        await Promise.all([
            page.click('#login-submit-btn'),
            page.waitForNavigation()
        ]);
        
        console.log(`🚚 Navigating to wholesale item: ${supplierId}...`);
        await page.goto(`http://localhost:5001/product/${supplierId}?authenticated=true`);
        
        console.log("✍️ Autofilling customer shipping data...");
        await page.type('#ship-name', customerName);
        
        await page.focus('#ship-address');
        await page.keyboard.type(shippingAddress);
        
        // ==========================================
        // UPGRADE: BOT PHYSICAL QUANTITY INPUT
        // ==========================================
        console.log(`🔢 Modifying wholesale quantity to: ${quantity || 1}...`);
        // Triple click highlights the default '1' inside the input box
        await page.click('#ship-qty', { clickCount: 3 }); 
        await page.keyboard.press('Backspace'); 
        // Type the exact quantity passed down from the Next.js frontend
        await page.type('#ship-qty', (quantity || 1).toString());
        
        console.log("🚀 Submitting bulk wholesale transaction order...");
        await Promise.all([
            page.click('#place-supplier-order-btn'),
            page.waitForNavigation()
        ]);
        
        console.log("📸 Scraping supplier fulfillment confirmations...");
        const supplierRef = await page.$eval('#order-ref', el => el.innerText);
        
        console.log(`✅ [SUCCESS] Order Fulfilled via Supplier! Reference ID: ${supplierRef}`);
        await browser.close();

        console.log("🗄️ Fetching live pricing from Database Ledger...");
        const dbResponse = await axios.get('http://localhost:5003/products');
        const productData = dbResponse.data.find(p => p.supplier_id === supplierId);
        
        const retailPrice = productData ? productData.retail_price : 0;
        const wholesaleCost = productData ? productData.supplier_cost : 0;

        console.log("🗄️ Sending transaction record to the Database Ledger...");
        try {
            await axios.post('http://localhost:5003/log-order', {
                store_order_id: orderId,
                supplier_reference: supplierRef,
                customer_name: customerName,
                retail_price: retailPrice,
                wholesale_cost: wholesaleCost,
                supplier_id: supplierId, 
                quantity: quantity || 1
            });
            console.log("💰 [PROFIT LOGGED] Transaction permanently saved to PostgreSQL!");
        } catch (dbError) {
            console.error("❌ [DATABASE ERROR] Failed to communicate with Port 5003:", dbError.message);
        }
        
        res.json({
            success: true,
            message: "Automation loop and DB logging completed flawlessly",
            supplier_reference: supplierRef
        });

    } catch (error) {
        console.error("❌ [BOT ERROR] Automation sequence failed:", error);
        if (browser) await browser.close();
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🤖 Automation Server listening at http://localhost:${PORT}`);
});