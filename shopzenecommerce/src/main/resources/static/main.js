// ShopZen – Main JS

let cart = JSON.parse(localStorage.getItem('shopzen_cart') || '[]');

function updateCartBadge() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);

    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = count;
    });
}

function addToCart(btn, name, price) {

    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.qty++;
    } else {

        const emoji =
            btn.closest('.product-card')
                .querySelector('.product-img')
                .textContent;

        cart.push({
            name: name,
            price: price,
            qty: 1,
            emoji: emoji
        });
    }

    saveCart();
    updateCartBadge();
    renderCartItems();

    btn.classList.add('added');
    btn.innerHTML = 'Added ✓';

    setTimeout(() => {
        btn.classList.remove('added');
        btn.innerHTML = 'Add <i class="fas fa-plus"></i>';
    }, 1200);
}

function changeQty(name, delta) {

    const item = cart.find(i => i.name === name);

    if (!item) return;

    item.qty += delta;

    if (item.qty <= 0) {
        cart = cart.filter(i => i.name !== name);
    }

    saveCart();
    updateCartBadge();
    renderCartItems();
}

function removeItem(name) {

    cart = cart.filter(item => item.name !== name);

    saveCart();
    updateCartBadge();
    renderCartItems();
}

function renderCartItems() {

    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');

    if (!container) return;

    if (cart.length === 0) {

        container.innerHTML = `
            <div class="cart-empty">
                <div class="empty-icon">🛒</div>
                <p>Your cart is empty</p>
            </div>
        `;

        if (totalEl) totalEl.textContent = '₹0';

        return;
    }

    let total = 0;

    container.innerHTML = cart.map(item => {

        total += item.price * item.qty;

        return `
        <div class="cart-item">

            <div class="cart-item-emoji">
                ${item.emoji}
            </div>

            <div class="cart-item-info">
                <div class="cart-item-name">
                    ${item.name}
                </div>

                <div class="cart-item-price">
                    ₹${item.price} × ${item.qty}
                </div>
            </div>

            <div class="cart-item-controls">

                <button class="qty-btn"
                    onclick="changeQty('${item.name}', -1)">
                    -
                </button>

                <span class="qty-val">
                    ${item.qty}
                </span>

                <button class="qty-btn"
                    onclick="changeQty('${item.name}', 1)">
                    +
                </button>

                <button class="delete-btn"
                    onclick="removeItem('${item.name}')">
                    🗑️
                </button>

            </div>

        </div>
        `;
    }).join('');

    if (totalEl) {
        totalEl.textContent = `₹${total}`;
    }
}

function openCart() {

    document.getElementById('cartPanel')
        ?.classList.add('open');

    document.getElementById('cartOverlay')
        ?.classList.add('open');

    document.body.style.overflow = 'hidden';

    renderCartItems();
}

function closeCart() {

    document.getElementById('cartPanel')
        ?.classList.remove('open');

    document.getElementById('cartOverlay')
        ?.classList.remove('open');

    document.body.style.overflow = '';
}

function saveCart() {
    localStorage.setItem(
        'shopzen_cart',
        JSON.stringify(cart)
    );
}

document.addEventListener('DOMContentLoaded', () => {

    updateCartBadge();
    renderCartItems();

    document.querySelectorAll('.cart-btn').forEach(btn => {

        btn.addEventListener('click', (e) => {

            e.preventDefault();

            renderCartItems();
            openCart();
        });
    });
});

async function placeOrder() {

    if (cart.length === 0) {
        alert("Cart is empty");
        return;
    }

    let total = 0;

    cart.forEach(item => {
        total += item.price * item.qty;
    });

    const paymentMethod =
        document.querySelector(
            'input[name="payment"]:checked'
        )?.value || "COD";

    const order = {
        customerName:
            localStorage.getItem("userName") || "Customer",

        email:
            localStorage.getItem("userEmail") || "customer@gmail.com",

        products:
            JSON.stringify(cart),

        totalAmount:
        total,

        paymentMethod:
        paymentMethod
    };

    try {

        const response = await fetch(
            "/api/order/place",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(order)
            }
        );

        const message = await response.text();

        alert(message);

        localStorage.removeItem("shopzen_cart");

        cart = [];

        updateCartBadge();

        renderCartItems();

        closeCart();

    } catch (error) {

        console.error(error);

        alert("Failed to place order");
    }
}
document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll('input[name="payment"]')
        .forEach(radio => {

            radio.addEventListener("change", () => {

                const upi =
                    document.getElementById("upiSection");

                if (radio.value === "UPI" &&
                    radio.checked) {

                    upi.style.display = "block";

                } else if (radio.checked) {

                    upi.style.display = "none";
                }
            });
        });

});