document.addEventListener("DOMContentLoaded", () => {
    fetchOrders();
    setInterval(fetchOrders, 3000); // Polling ticks over every 3 seconds to auto update incoming menu requests
});

function fetchOrders() {
    fetch('/api/orders')
        .then(res => res.json())
        .then(orders => {
            const container = document.getElementById("kitchen-display-container");
            if (orders.length === 0) {
                container.innerHTML = `
                    <div class="col-12 text-center text-light my-5 py-5 animate-ui">
                        <i class="fa fa-circle-check text-warning fs-1 mb-2 opacity-75"></i>
                        <h5>No incoming tickets. All 45 tables cleared!</h5>
                    </div>`;
                return;
            }
            container.innerHTML = "";
            orders.forEach(order => {
                const card = document.createElement("div");
                card.className = "col-12 col-sm-6 col-md-4 col-xl-3 animate-ui";
                let itemsList = "";
                order.items.forEach(i => {
                    itemsList += `
                        <li class="list-group-item bg-light text-dark border-0 mb-1 rounded d-flex justify-content-between align-items-center">
                            <span class="fs-4"><strong>${i.name}</strong></span>
                            <span class="badge bg-danger rounded-pill fs-4 px-3">x${i.quantity}</span>
                        </li>`;
                });
                card.innerHTML = `
                    <div class="card border-0 shadow-lg bg-white rounded-4 overflow-hidden h-100">
                        <div class="card-header bg-warning py-3 px-3 d-flex justify-content-between align-items-center">
                            <h3 class="fw-black mb-0 text-dark">TABLE ${order.table}</h3>
                            <span class="badge bg-dark rounded-pill fw-normal">${order.time}</span>
                        </div>
                        <div class="card-body bg-light p-3">
                            <ul class="list-group list-group-flush mb-2">${itemsList}</ul>
                        </div>
                        <div class="card-footer bg-white border-0 p-3 pt-0">
                            <button class="btn btn-success btn-lg w-100 fw-bold btn-click py-3 fs-5 rounded-3 shadow" onclick="serveTicket('${order.id}')">Serve Ticket</button>
                        </div>
                    </div>`;
                container.appendChild(card);
            });
        });
}

function serveTicket(id) {
    fetch('/api/orders/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    }).then(() => fetchOrders());
}