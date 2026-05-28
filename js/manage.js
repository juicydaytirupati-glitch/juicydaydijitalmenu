let isCustomCategoryMode = false;

document.addEventListener("DOMContentLoaded", () => {
    refreshInventory();
    document.getElementById("add-product-form").addEventListener("submit", uploadItem);
});

// Toggles the UI input method between Dropdown Select or Fresh Text Input
function toggleCategoryMode() {
    const selectWrapper = document.getElementById("category-select-wrapper");
    const inputWrapper = document.getElementById("category-input-wrapper");
    const toggleBtn = document.getElementById("toggle-category-btn");
    
    isCustomCategoryMode = !isCustomCategoryMode;

    if (isCustomCategoryMode) {
        selectWrapper.classList.add("d-none");
        inputWrapper.classList.remove("d-none");
        toggleBtn.innerHTML = `<i class="fa fa-list me-1"></i>Choose Existing`;
        document.getElementById("m-category-custom").focus();
    } else {
        selectWrapper.classList.remove("d-none");
        inputWrapper.classList.add("d-none");
        toggleBtn.innerHTML = `<i class="fa fa-plus me-1"></i>Add New Type`;
    }
}

function refreshInventory() {
    fetch('/api/menu')
        .then(res => res.json())
        .then(items => {
            // 1. Re-render the Dashboard Table
            const tbody = document.getElementById("inventory-table-body");
            tbody.innerHTML = "";
            
            // Collect all unique categories currently saved in the backend database
            const uniqueCategories = new Set();

            items.forEach(item => {
                if(item.category) uniqueCategories.add(item.category);

                const tr = document.createElement("tr");
                tr.className = "animate-ui";
                const btnStyle = item.available ? "btn-success" : "btn-secondary";
                const btnIcon = item.available ? "fa-toggle-on" : "fa-toggle-off";
                const btnText = item.available ? "In Stock" : "Out of Stock";

                tr.innerHTML = `
                    <td class="fw-bold fs-5">${item.name} <span class="badge bg-light text-danger fw-normal border border-danger-subtle ms-1">${item.category}</span></td>
                    <td class="fw-bold text-danger fs-5">₹${item.price}</td>
                    <td class="text-center" style="width:180px;">
                        <button class="btn ${btnStyle} btn-sm btn-click w-100 fw-bold rounded-pill shadow-sm d-flex justify-content-center align-items-center gap-2" onclick="toggleStock('${item.id}')">
                            <i class="fa ${btnIcon} fs-5"></i> ${btnText}
                        </button>
                    </td>
                    <td class="text-center" style="width:80px;">
                        <button class="btn btn-outline-danger btn-sm btn-click rounded-circle p-2" onclick="deleteItem('${item.id}')">
                            <i class="fa fa-trash px-1"></i>
                        </button>
                    </td>`;
                tbody.appendChild(tr);
            });

            // 2. Dynamically Update the Dropdown Selection Box options
            const selectBox = document.getElementById("m-category-select");
            selectBox.innerHTML = "";
            
            if(uniqueCategories.size === 0) {
                // Default placeholders if database starts empty
                uniqueCategories.add("Juices");
                uniqueCategories.add("Milkshakes");
            }

            uniqueCategories.forEach(cat => {
                const opt = document.createElement("option");
                opt.value = cat;
                opt.innerText = cat;
                selectBox.appendChild(opt);
            });
        });
}

function uploadItem(e) {
    e.preventDefault();

    // Determine the finalized type string based on active mode configuration
    let finalCategory = "";
    if (isCustomCategoryMode) {
        finalCategory = document.getElementById("m-category-custom").value.trim();
        if (!finalCategory) {
            alert("Please input a valid custom type name!");
            return;
        }
    } else {
        finalCategory = document.getElementById("m-category-select").value;
    }

    fetch('/api/menu/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: document.getElementById("m-name").value,
            price: document.getElementById("m-price").value,
            category: finalCategory
        })
    }).then(() => { 
        // Reset state & clean input UI fields
        document.getElementById("add-product-form").reset();
        if(isCustomCategoryMode) {
            toggleCategoryMode(); // Switch back safely to select view dropdown
        }
        refreshInventory(); 
    });
}

function toggleStock(id) {
    fetch('/api/menu/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    }).then(() => refreshInventory());
}

function deleteItem(id) {
    if(confirm("Remove this item permanently?")) {
        fetch('/api/menu/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        }).then(() => refreshInventory());
    }
}