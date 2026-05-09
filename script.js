const TAX_RATE = 0;
const CATEGORY_ALL = "အားလုံး";

const defaultProducts = [
    { id: 1, name: "Paracetamol", price: 500, category: "ဖျားနာ", stock: 120, expiryDate: "2027-02-18", image: "assets/tablets.svg" },
    { id: 2, name: "Decolgen", price: 1200, category: "ဖျားနာ", stock: 8, expiryDate: "2026-08-12", image: "assets/capsules.svg" },
    { id: 3, name: "Amoxicillin", price: 2500, category: "ပဋိဇီဝဆေး", stock: 24, expiryDate: "2026-05-21", image: "assets/capsules.svg" },
    { id: 4, name: "Vitamin C", price: 800, category: "ဗီတာမင်", stock: 76, expiryDate: "2027-01-08", image: "assets/vitamins.svg" },
    { id: 5, name: "Biogesic", price: 600, category: "ဖျားနာ", stock: 0, expiryDate: "2026-12-01", image: "assets/tablets.svg" },
    { id: 6, name: "Cough Syrup", price: 3500, category: "ဖျားနာ", stock: 15, expiryDate: "2026-06-03", image: "assets/syrup.svg" },
    { id: 7, name: "Cetirizine", price: 500, category: "ဖျားနာ", stock: 32, expiryDate: "2026-11-22", image: "assets/tablets.svg" },
    { id: 8, name: "ORS", price: 1200, category: "ဖျားနာ", stock: 6, expiryDate: "2026-09-16", image: "assets/tablets.svg" },
    { id: 9, name: "Antacid", price: 2500, category: "အထွေထွေ", stock: 41, expiryDate: "2026-04-28", image: "assets/tablets.svg" },
    { id: 10, name: "Vitamin D", price: 800, category: "ဗီတာမင်", stock: 90, expiryDate: "2027-03-14", image: "assets/vitamins.svg" },
    { id: 11, name: "Babygesic", price: 600, category: "ဖျားနာ", stock: 13, expiryDate: "2026-07-05", image: "assets/syrup.svg" },
    { id: 12, name: "Azithromycin", price: 3500, category: "ပဋိဇီဝဆေး", stock: 5, expiryDate: "2026-10-18", image: "assets/capsules.svg" }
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
    const normalizedProducts = sourceProducts.map(normalizeProduct);

    localStorage.setItem("products", JSON.stringify(normalizedProducts));
    return normalizedProducts;
}

let products = loadProducts();

const state = {
    cart: JSON.parse(localStorage.getItem("cart")) || [],
    category: CATEGORY_ALL,
    condition: "all",
    role: "user",
    search: ""
};

const productGrid = document.getElementById("productGrid");
const searchBox = document.getElementById("searchBox");
const cartItems = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const subtotalAmount = document.getElementById("subtotalAmount");
const taxAmount = document.getElementById("taxAmount");
const totalAmount = document.getElementById("totalAmount");
const receiptNo = document.getElementById("receiptNo");
const dateTime = document.getElementById("dateTime");
const clearCartBtn = document.getElementById("clearCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");
const adminBtn = document.getElementById("adminBtn");
const adminModal = document.getElementById("adminModal");
const closeAdminModal = document.getElementById("closeAdminModal");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminUsername = document.getElementById("adminUsername");
const adminPassword = document.getElementById("adminPassword");
const adminLoginMessage = document.getElementById("adminLoginMessage");
const roleBadge = document.getElementById("roleBadge");
const lowStockCount = document.getElementById("lowStockCount");
const expiryAlertCount = document.getElementById("expiryAlertCount");
const healthyStockCount = document.getElementById("healthyStockCount");
const categoryButtons = document.querySelectorAll(".pill");
const inventoryButtons = document.querySelectorAll(".inventory-alert");

state.cart = state.cart
    .map((item) => {
        const product = products.find((productItem) => productItem.id === item.id);
        if (!product || product.stock <= 0) return null;
        return { ...product, qty: Math.min(item.qty, product.stock) };
    })
    .filter(Boolean);

function formatMoney(value) {
    return `${value.toLocaleString()} ကျပ်`;
}

function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("my-MM", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function getStockInfo(stock) {
    if (stock <= 0) {
        return { className: "stock-out", icon: "⚠", label: "စတော့ကုန်" };
    }

    if (stock <= 10) {
        return { className: "stock-low", icon: "⚠", label: `စတော့နည်း ${stock}` };
    }

    return { className: "stock-ok", icon: "✓", label: `စတော့ ${stock}` };
}

function getExpiryInfo(expiryDate) {
    const today = new Date();
    const expiry = new Date(`${expiryDate}T00:00:00`);
    const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
        return { className: "expiry-expired", icon: "⚠", label: "သက်တမ်းကုန်" };
    }

    if (daysLeft <= 30) {
        return { className: "expiry-soon", icon: "⚠", label: "သက်တမ်းနီး" };
    }

    return { className: "expiry-ok", icon: "✓", label: "သက်တမ်းကောင်း" };
}

function hasExpiryAlert(product) {
    const expiryInfo = getExpiryInfo(product.expiryDate);
    return expiryInfo.className === "expiry-expired" || expiryInfo.className === "expiry-soon";
}

function isHealthyProduct(product) {
    return product.stock > 10 && !hasExpiryAlert(product);
}

function matchesCondition(product) {
    if (state.condition === "low") {
        return product.stock <= 10;
    }

    if (state.condition === "expiry") {
        return hasExpiryAlert(product);
    }

    if (state.condition === "healthy") {
        return isHealthyProduct(product);
    }

    return true;
}

function getReceiptNumber() {
    const today = new Date();
    const datePart = today.toISOString().slice(0, 10).replaceAll("-", "");
    return `ဘောင်ချာ-${datePart}-${String(today.getTime()).slice(-4)}`;
}

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(state.cart));
}

function updateInventorySummary() {
    const lowStock = products.filter((product) => product.stock <= 10).length;
    const expiryAlerts = products.filter(hasExpiryAlert).length;
    const healthy = products.filter(isHealthyProduct).length;

    lowStockCount.textContent = `⚠ စတော့နည်း: ${lowStock} မျိုး`;
    expiryAlertCount.textContent = `⚠ သက်တမ်းကုန်/နီး: ${expiryAlerts} မျိုး`;
    healthyStockCount.textContent = `✓ အခြေအနေကောင်း: ${healthy} မျိုး`;
}

function displayProducts() {
    const query = state.search.trim().toLowerCase();
    const visibleProducts = products.filter((product) => {
        const matchesCategory = state.category === CATEGORY_ALL || product.category === state.category;
        const matchesSearch =
            product.name.toLowerCase().includes(query) ||
            product.category.toLowerCase().includes(query);
        const matchesStatus = matchesCondition(product);

        return matchesCategory && matchesSearch && matchesStatus;
    });

    productGrid.innerHTML = "";

    visibleProducts.forEach((product) => {
        const stockInfo = getStockInfo(product.stock);
        const expiryInfo = getExpiryInfo(product.expiryDate);
        const card = document.createElement("button");
        card.className = "product-card";
        card.type = "button";
        card.innerHTML = `
            <span class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </span>
            <span class="product-info">
                <h2>${product.name}</h2>
                <span class="product-category">${product.category}</span>
                <span class="product-price">${formatMoney(product.price)}</span>
            </span>
            <span class="product-meta">
                <span class="status-chip ${stockInfo.className}">${stockInfo.icon} ${stockInfo.label}</span>
                <span class="status-chip ${expiryInfo.className}">${expiryInfo.icon} ${expiryInfo.label}</span>
            </span>
            <span class="expiry-date">သက်တမ်း: ${formatDate(product.expiryDate)}</span>
        `;
        card.addEventListener("click", () => addToCart(product.id));
        productGrid.appendChild(card);
    });
}

function addToCart(productId) {
    const product = products.find((item) => item.id === productId);
    const cartItem = state.cart.find((item) => item.id === productId);

    if (!product) return;

    if (product.stock <= 0) {
        alert(`${product.name} စတော့ကုန်နေပါသည်။ ဘောင်ချာထဲသို့ ထည့်၍မရပါ။`);
        return;
    }

    if (product.stock <= 10) {
        alert(`${product.name} စတော့နည်းနေပါသည်။ လက်ကျန် ${product.stock} ခုသာ ရှိပါသည်။`);
    }

    if (cartItem) {
        if (cartItem.qty >= product.stock) {
            alert(`${product.name} လက်ကျန်စတော့ထက် ပိုထည့်၍မရပါ။`);
            return;
        }

        cartItem.qty += 1;
    } else {
        state.cart.push({ ...product, qty: 1 });
    }

    updateCart();
}

function updateQty(productId, change) {
    const cartItem = state.cart.find((item) => item.id === productId);
    const product = products.find((item) => item.id === productId);

    if (!cartItem || !product) return;

    if (change > 0 && cartItem.qty >= product.stock) {
        alert(`${product.name} လက်ကျန်စတော့ထက် ပိုထည့်၍မရပါ။`);
        return;
    }

    cartItem.qty += change;

    if (cartItem.qty <= 0) {
        state.cart = state.cart.filter((item) => item.id !== productId);
    }

    updateCart();
}

function removeFromCart(productId) {
    state.cart = state.cart.filter((item) => item.id !== productId);
    updateCart();
}

function getTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const tax = Math.round(subtotal * TAX_RATE);

    return {
        subtotal,
        tax,
        total: subtotal + tax
    };
}

function updateCart() {
    cartItems.innerHTML = "";

    state.cart.forEach((item) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>
                <span class="item-name">${item.name}</span>
                <span class="item-unit">${formatMoney(item.price)} / တစ်ခု</span>
            </td>
            <td>
                <span class="qty-control">
                    <button class="qty-btn" type="button" aria-label="${item.name} အရေအတွက် လျှော့ရန်">-</button>
                    <span class="qty-value">${item.qty}</span>
                    <button class="qty-btn" type="button" aria-label="${item.name} အရေအတွက် တိုးရန်">+</button>
                </span>
            </td>
            <td>${formatMoney(item.price)}</td>
            <td>${formatMoney(item.price * item.qty)}</td>
            <td><button class="delete-btn" type="button" aria-label="${item.name} ဖျက်ရန်">&times;</button></td>
        `;

        const [decreaseBtn, increaseBtn] = row.querySelectorAll(".qty-btn");
        decreaseBtn.addEventListener("click", () => updateQty(item.id, -1));
        increaseBtn.addEventListener("click", () => updateQty(item.id, 1));
        row.querySelector(".delete-btn").addEventListener("click", () => removeFromCart(item.id));

        cartItems.appendChild(row);
    });

    const totals = getTotals();
    emptyCart.classList.toggle("show", state.cart.length === 0);
    subtotalAmount.textContent = formatMoney(totals.subtotal);
    taxAmount.textContent = formatMoney(totals.tax);
    totalAmount.textContent = formatMoney(totals.total);
    saveCart();
}

function clearCart() {
    if (state.cart.length === 0) return;
    state.cart = [];
    updateCart();
}

function saveSaleHistory() {
    const totals = getTotals();
    const sales = JSON.parse(localStorage.getItem("salesHistory")) || [];

    sales.push({
        receiptNo: receiptNo.textContent,
        date: new Date().toISOString(),
        items: state.cart.map((item) => ({
            id: item.id,
            name: item.name,
            qty: item.qty,
            price: item.price
        })),
        total: totals.total
    });

    localStorage.setItem("salesHistory", JSON.stringify(sales));
}

function reduceProductStockAfterSale() {
    products = products.map((product) => {
        const soldItem = state.cart.find((item) => item.id === product.id);
        if (!soldItem) return product;

        return {
            ...product,
            stock: Math.max(0, product.stock - soldItem.qty)
        };
    });

    localStorage.setItem("products", JSON.stringify(products));
}

function checkout() {
    if (state.cart.length === 0) {
        alert("ဘောင်ချာမထုတ်မီ ပစ္စည်းအနည်းဆုံး တစ်ခု ထည့်ပါ။");
        return;
    }

    saveSaleHistory();
    reduceProductStockAfterSale();
    window.print();
    clearCart();
    updateInventorySummary();
    displayProducts();
}

function updateClock() {
    dateTime.textContent = new Date().toLocaleString("my-MM", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function setRole(role) {
    state.role = role;
    const isAdmin = role === "admin";

    document.body.classList.toggle("admin-role", isAdmin);
    roleBadge.textContent = isAdmin ? "Admin" : "User";
    adminBtn.textContent = isAdmin ? "Admin Mode" : "Admin Login";
}

function openAdminModal() {
    adminModal.classList.add("show");
    adminModal.setAttribute("aria-hidden", "false");
    adminLoginMessage.textContent = "Use admin / 123 to change this UI into admin role.";
    adminLoginMessage.classList.remove("error");
    adminUsername.focus();
}

function closeAdminLogin() {
    adminModal.classList.remove("show");
    adminModal.setAttribute("aria-hidden", "true");
    adminLoginForm.reset();
    adminBtn.focus();
}

searchBox.addEventListener("input", (event) => {
    state.search = event.target.value;
    displayProducts();
});

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        categoryButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        state.category = button.dataset.category;
        displayProducts();
    });
});

inventoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const nextCondition = button.dataset.condition;
        const isActive = button.classList.contains("active");

        inventoryButtons.forEach((item) => item.classList.remove("active"));
        state.condition = isActive ? "all" : nextCondition;

        if (!isActive) {
            button.classList.add("active");
        }

        displayProducts();
    });
});

clearCartBtn.addEventListener("click", clearCart);
checkoutBtn.addEventListener("click", checkout);
adminBtn.addEventListener("click", openAdminModal);
closeAdminModal.addEventListener("click", closeAdminLogin);

adminModal.addEventListener("click", (event) => {
    if (event.target === adminModal) {
        closeAdminLogin();
    }
});

adminLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = adminUsername.value.trim();
    const password = adminPassword.value;

    if (username === "admin" && password === "123") {
        setRole("admin");
        sessionStorage.setItem("posRole", "admin");
        closeAdminLogin();
        window.location.href = "admin.html";
        return;
    }

    adminLoginMessage.textContent = "Username သို့မဟုတ် Password မှားနေပါသည်။";
    adminLoginMessage.classList.add("error");
    adminPassword.select();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && adminModal.classList.contains("show")) {
        closeAdminLogin();
    }
});

receiptNo.textContent = getReceiptNumber();
setRole(sessionStorage.getItem("posRole") === "admin" ? "admin" : "user");
updateClock();
updateInventorySummary();
displayProducts();
updateCart();
setInterval(updateClock, 30000);
