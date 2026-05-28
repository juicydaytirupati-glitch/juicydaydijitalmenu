const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

let menuItems = [
    { id: "1", name: "Special Mango Juice", price: 80, category: "Juices", available: true },
    { id: "2", name: "Classic Cold Coffee", price: 100, category: "Milkshakes", available: true },
    { id: "3", name: "Watermelon Cooler", price: 70, category: "Juices", available: true }
];
let activeOrders = [];

// APIs
app.get('/api/menu', (req, res) => res.json(menuItems));
app.get('/api/orders', (req, res) => res.json(activeOrders));

app.post('/api/orders', (req, res) => {
    const order = {
        id: Date.now().toString(),
        table: req.body.table,
        items: req.body.items || [],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    activeOrders.push(order);
    res.status(201).json({ success: true });
});

app.post('/api/orders/complete', (req, res) => {
    activeOrders = activeOrders.filter(order => order.id !== req.body.id);
    res.json({ success: true });
});

app.post('/api/menu/add', (req, res) => {
    menuItems.push({
        id: Date.now().toString(),
        name: req.body.name,
        price: parseFloat(req.body.price) || 0,
        category: req.body.category,
        available: true
    });
    res.status(201).json({ success: true });
});

app.post('/api/menu/toggle', (req, res) => {
    const item = menuItems.find(i => i.id === req.body.id);
    if (item) { item.available = !item.available; res.json({ success: true }); }
    else res.status(404).json({ error: "Item missing" });
});

app.post('/api/menu/delete', (req, res) => {
    menuItems = menuItems.filter(i => i.id !== req.body.id);
    res.json({ success: true });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🔥 Juicy Day 45-Table Animated System Active!`);
    console.log(`🚪 1. Table Selector Entry Page: http://localhost:${PORT}/select-table.html`);
    console.log(`🛠️ 2. Owner Product Manager:    http://localhost:${PORT}/manage.html`);
    console.log(`🍳 3. Kitchen Live Order Feed:   http://localhost:${PORT}/orders.html\n`);
});