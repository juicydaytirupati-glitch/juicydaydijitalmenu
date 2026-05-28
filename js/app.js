const urlParams = new URLSearchParams(window.location.search);
const selectedTable = urlParams.get('table') || "Counter";
let basket = [];
let fullMenu = [];
let currentFilter = "All";

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("table-label").innerText = `📍 Table: ${selectedTable}`;
    downloadMenu();
});

function downloadMenu() {
    fetch('/api/menu')
        .then(res => res.json())
        .then(data => { 
            fullMenu = data; 
            renderCategoryFilterButtons(); 
            renderMenu(); 
        })
        .catch(err => console.error("Error fetching menu:", err));
}

// Automatically creates category buttons based on what exists in the database
function renderCategoryFilterButtons() {
    const container = document.querySelector(".overflow-x-auto");
    if (!container) return;
    
    const categories = new Set(["All"]);
    fullMenu.forEach(item => { if(item.category) categories.add(item.category); });
    
    container.innerHTML = "";
    categories.forEach(cat => {
        const btn = document.createElement("button");
        const isActive = currentFilter === cat;
        btn.className = `btn btn-sm ${isActive ? 'btn-danger' : 'btn-outline-danger'} rounded-pill px-3 me-2`;
        btn.innerText = cat === "All" ? "All Items" : cat;
        btn.onclick = () => {
            currentFilter = cat;
            renderCategoryFilterButtons();
            renderMenu();
        };
        container.appendChild(btn);
    });
}

// Renders the products beautifully based on the selected category filter
function renderMenu() {
    const grid = document.getElementById("client-menu-grid");
    if (!grid) return;
    grid.innerHTML = "";
    
    // Filter items based on availability and chosen category
    const itemsToDisplay = fullMenu.filter(item => {
        if (!item.available) return false;
        if (currentFilter !== "All" && item.category !== currentFilter) return false;
        return true;
    });

    // If no items match, show a friendly message
    if (itemsToDisplay.length === 0) {
        grid.innerHTML = `
            <div class="col-12 text-center py-5 text-muted animate-ui">
                <i class="fa fa-bowl-food fs-2 mb-2 opacity-50"></i>
                <p>No items found in this section yet!</p>
            </div>`;
        return;
    }

    itemsToDisplay.forEach(item => {
        const card = document.createElement("div");
        card.className = "col-12 col-md-6 animate-ui";
        card.innerHTML = `
            <div class="card bg-white border-0 p-3 shadow-sm interactive-card d-flex flex-row align-items-center justify-content-between mb-2">
                <div>
                    <h5 class="fw-bold text-dark mb-1">${item.name}</h5>
                    <span class="fw-bold text-danger fs-5">₹${item.price}</span>
                </div>
                <button class="btn btn-warning fw-bold px-4 py-2 rounded-pill text-dark border-0 btn-click shadow-sm" onclick="addItem('${item.id}', '${item.name}', ${item.price})">
                    ADD <i class="fa fa-plus ms-1 small"></i>
                </button>
            </div>`;
        grid.appendChild(card);
    });
}

function addItem(id, name, price) {
    const matched = basket.find(i => i.id === id);
    if (matched) matched.quantity += 1;
    else basket.push({ id, name, price, quantity: 1 });
    renderBasketCalculations();
}

function changeQty(id, delta) {
    const matched = basket.find(i => i.id === id);
    if (!matched) return;
    matched.quantity += delta;
    if (matched.quantity <= 0) basket = basket.filter(i => i.id !== id);
    renderBasketCalculations();
}

function renderBasketCalculations() {
    document.getElementById("basket-count").innerText = basket.reduce((total, i) => total + i.quantity, 0);
    const box = document.getElementById("basket-items-box");
    if (!box) return;
    box.innerHTML = "";
    
    let totalBill = 0;
    basket.forEach(item => {
        totalBill += item.price * item.quantity;
        box.innerHTML += `
            <div class="d-flex justify-content-between align-items-center mb-2 p-2 bg-light rounded-3 animate-ui">
                <div><h6 class="mb-0 fw-bold">${item.name}</h6><small class="text-muted">₹${item.price}</small></div>
                <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-sm btn-white border rounded-circle" onclick="changeQty('${item.id}', -1)">-</button>
                    <span class="fw-bold px-1">${item.quantity}</span>
                    <button class="btn btn-sm btn-white border rounded-circle" onclick="changeQty('${item.id}', 1)">+</button>
                    <span class="fw-bold text-dark ms-3" style="min-width:60px; text-align:right">₹${item.price * item.quantity}</span>
                </div>
            </div>`;
    });
    document.getElementById("basket-total").innerText = `₹${totalBill}`;
}

function sendOrderToKitchen() {
    if (basket.length === 0) return;
    fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: selectedTable, items: basket })
    }).then(() => {
        basket = []; renderBasketCalculations();
        bootstrap.Modal.getInstance(document.getElementById('basketModal')).hide();
        alert(`🚀 Placed! Order sent to kitchen live screen for Table ${selectedTable}.`);
    });
}