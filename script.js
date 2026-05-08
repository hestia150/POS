const products = [
    { id: 1, name: 'Paracetamol', price: 500 },
    { id: 2, name: 'Decolgen', price: 1200 },
    { id: 3, name: 'Amoxicillin', price: 2500 },
    { id: 4, name: 'Vitamin C', price: 800 },
    { id: 5, name: 'Biogesic', price: 600 },
    { id: 6, name: 'Cough Syrup', price: 3500 }
];

let cart = [];

const productGrid = document.getElementById('productGrid');
products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <h4>${p.name}</h4>
        <p class="product-price">${p.price} MMK</p>
    `;
    card.onclick = () => addToCart(p);
    productGrid.appendChild(card);
});

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById('cartItems');
    const totalAmount = document.getElementById('totalAmount');
    cartItems.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.qty;
        cartItems.innerHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>${item.price * item.qty}</td>
            </tr>
        `;
    });
    totalAmount.innerText = total + ' MMK';
}

function checkout() {
    if(cart.length === 0) return alert("ဆေးစာရင်း မရှိသေးပါ");
    alert("ငွေသိမ်းဆည်းပြီးပါပြီ။ စုစုပေါင်း: " + document.getElementById('totalAmount').innerText);
    cart = [];
    updateCart();
}