// web-storefront: a stand-in for an unrelated third-party website.
// No OpenTelemetry code lives in this file at all — it is onboarded onto
// ObserverAI purely by how it's launched (see instrumentation/node-wrapper),
// proving the platform can absorb traffic from any service without touching
// that service's source.
const express = require('express');
const axios = require('axios');
const app = express();

const QUOTE_SERVICE_URL = process.env.QUOTE_SERVICE_URL || 'http://localhost:5000';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const PRODUCTS = [
    { id: 1, name: 'Wireless Mouse', price: 24.99 },
    { id: 2, name: 'Mechanical Keyboard', price: 89.99 },
    { id: 3, name: '4K Monitor', price: 349.99 },
    { id: 4, name: 'USB-C Hub', price: 39.99 },
];

app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', service: 'web-storefront' });
});

app.get('/', async (req, res) => {
    await sleep(30 + Math.random() * 50);
    res.json({ page: 'home', message: 'Welcome to the storefront' });
});

app.get('/products', async (req, res) => {
    await sleep(80 + Math.random() * 150);
    res.json({ products: PRODUCTS });
});

app.get('/products/:id', async (req, res) => {
    await sleep(50 + Math.random() * 100);
    const product = PRODUCTS.find((p) => p.id === Number(req.params.id));
    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
});

// Cross-service call into the existing quote-service, to demonstrate a
// distributed trace stitched across a brand-new service and an existing one.
app.get('/checkout', async (req, res) => {
    console.log('Checkout requested. Fetching quote from Quote Service...');
    try {
        const response = await axios.get(`${QUOTE_SERVICE_URL}/api/quote`);
        res.json({
            checkout_timestamp: new Date().toISOString(),
            order_total: 114.98,
            promo: response.data,
        });
    } catch (error) {
        console.error('Checkout failed:', error.message);
        res.status(502).json({ error: 'Checkout failed', details: error.message });
    }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`web-storefront listening on port ${PORT}`);
});
