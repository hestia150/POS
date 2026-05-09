if (sessionStorage.getItem("posRole") !== "admin") {
    window.location.href = "index.html";
}

const defaultProducts = [
    { id: 1, name: "Paracetamol", price: 500, category: "ဖျားနာ", stock: 120, expiryDate: "2027-02-18", image: "assets/tablets.svg" },
    { id: 2, name: "Decolgen", price: 1200, category: "ဖျားနာ", stock: 8, expiryDate: "2026-08-12", image: "assets/capsules.svg" },
    { id: 3, name: "Amoxicillin", price: 2500, category: "ပဋိဇီဝဆေး", stock: 24, expiryDate: "2026-05-21", image: "assets/capsules.svg" },
    { id: 4, name: "Vitamin C", price: 800, category: "ဗီတာမင်", stock: 76, expiryDate: "2027-01-08", image: "assets/vitamins.svg" },
    { id: 5, name: "Biogesic", price: 600, category: "ဖျားနာ", stock: 0, expiryDate: "2026-12-01", image: "assets/tablets.svg" },
    { id: 6, name: "Cough Syrup", price: 3500, category: "ဖျားနာ", stock: 15, expiryDate: "2026-06-03", image: "assets/syrup.svg" }
];

function getImageForCategory(category) {
    if (category === "ဗီတာမင်") return "assets/vitamins.svg";
    if (category === "ပဋိဇီဝဆေး") return "assets/capsules.svg";
    if (category === "ဖျားနာ") return "assets/tablets.svg";
    return "assets/syrup.svg";
}

function normalizeProduct(product) {
    return {
        ...product,
        price: Number(product.price) || 0,
        stock: Number(product.stock) || 0,
        expiryDate: product.expiryDate || "2027-12-31",
        image: product.image || getImageForCategory(product.category)
    };
}

function loadProducts() {
    const savedProducts = JSON.parse(localStorage.getItem("products")) || [];
    const sourceProducts = savedProducts.length > 0 ? savedProducts : defaultProducts;
    return sourceProducts.map(normalizeProduct);
}

let products = loadProducts();
let sales = JSON.parse(localStorage.getItem("salesHistory")) || [];

const productForm = document.getElementById("productForm");
const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productStock = document.getElementById("productStock");
const productExpiry = document.getElementById("productExpiry");
const productCategory = document.getElementById("productCategory");
const formTitle = document.getElementById("formTitle");
const saveProductBtn = document.getElementById("saveProductBtn");
const resetFormBtn = document.getElementById("resetFormBtn");
const inventoryTable = document.getElementById("inventoryTable");
const salesTable = document.getElementById("salesTable");
const totalProducts = document.getElementById("totalProducts");
const totalSales = document.getElementById("totalSales");
const lowStockProducts = document.getElementById("lowStockProducts");
const expiredProducts = document.getElementById("expiredProducts");

function formatMoney(value) {
    return `${Number(value).toLocaleString()} ကျပ်`;
}

function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("my-MM", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function isExpired(product) {
    const today = new Date();
    const expiry = new Date(`${product.expiryDate}T00:00:00`);
    return expiry < today;
}

function isLowStock(product) {
    return product.stock <= 10;
}

function getStatus(product) {
    if (isExpired(product)) {
        return { label: "Expired", className: "status-danger" };
    }

    if (isLowStock(product)) {
        return { label: "Low Stock", className: "status-warning" };
    }

    return { label: "Good", className: "status-good" };
}

function saveProducts() {
    products = products.map(normalizeProduct);
    localStorage.setItem("products", JSON.stringify(products));
}

function updateDashboard() {
    const salesTotal = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);

    totalProducts.textContent = products.length;
    totalSales.textContent = formatMoney(salesTotal);
    lowStockProducts.textContent = products.filter(isLowStock).length;
    expiredProducts.textContent = products.filter(isExpired).length;
}

function renderInventory() {
    inventoryTable.innerHTML = "";

    if (products.length === 0) {
        inventoryTable.innerHTML = `<tr><td class="empty-row" colspan="6">No products yet.</td></tr>`;
        return;
    }

    products.forEach((product) => {
        const status = getStatus(product);
        const row = document.createElement("tr");

        if (isExpired(product)) row.classList.add("expired");
        if (isLowStock(product)) row.classList.add("low-stock");

        row.innerHTML = `
            <td><strong>${product.name}</strong><br><small>${product.category}</small></td>
            <td>${formatMoney(product.price)}</td>
            <td>${product.stock}</td>
            <td>${formatDate(product.expiryDate)}</td>
            <td><span class="status-pill ${status.className}">${status.label}</span></td>
            <td>
                <div class="action-group">
                    <button class="edit-btn" type="button" data-id="${product.id}">Edit</button>
                    <button class="delete-btn" type="button" data-id="${product.id}">Delete</button>
                </div>
            </td>
        `;

        inventoryTable.appendChild(row);
    });
}

function renderSalesHistory() {
    salesTable.innerHTML = "";

    if (sales.length === 0) {
        salesTable.innerHTML = `<tr><td class="empty-row" colspan="4">No sales history yet.</td></tr>`;
        return;
    }

    sales.slice().reverse().forEach((sale) => {
        const row = document.createElement("tr");
        const items = sale.items.map((item) => `${item.name} x${item.qty}`).join(", ");

        row.innerHTML = `
            <td>${sale.receiptNo}</td>
            <td>${new Date(sale.date).toLocaleString("my-MM", { dateStyle: "medium", timeStyle: "short" })}</td>
            <td>${items}</td>
            <td>${formatMoney(sale.total)}</td>
        `;

        salesTable.appendChild(row);
    });
}

function renderAdmin() {
    updateDashboard();
    renderInventory();
    renderSalesHistory();
}

function resetForm() {
    productForm.reset();
    productId.value = "";
    formTitle.textContent = "Add Product";
    saveProductBtn.textContent = "Add Product";
}

function fillForm(product) {
    productId.value = product.id;
    productName.value = product.name;
    productPrice.value = product.price;
    productStock.value = product.stock;
    productExpiry.value = product.expiryDate;
    productCategory.value = product.category;
    formTitle.textContent = "Edit Product";
    saveProductBtn.textContent = "Save Changes";
    document.getElementById("products").scrollIntoView({ behavior: "smooth", block: "start" });
}

productForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = {
        id: productId.value ? Number(productId.value) : Date.now(),
        name: productName.value.trim(),
        category: productCategory.value,
        price: Number(productPrice.value),
        stock: Number(productStock.value),
        expiryDate: productExpiry.value,
        image: getImageForCategory(productCategory.value)
    };

    if (productId.value) {
        products = products.map((product) => product.id === data.id ? data : product);
    } else {
        products.push(data);
    }

    saveProducts();
    resetForm();
    renderAdmin();
});

resetFormBtn.addEventListener("click", resetForm);

inventoryTable.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-btn");
    const deleteButton = event.target.closest(".delete-btn");

    if (editButton) {
        const product = products.find((item) => item.id === Number(editButton.dataset.id));
        if (product) fillForm(product);
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.id);
        const product = products.find((item) => item.id === id);

        if (product && confirm(`Delete ${product.name}?`)) {
            products = products.filter((item) => item.id !== id);
            saveProducts();
            renderAdmin();
        }
    }
});

saveProducts();
renderAdmin();
