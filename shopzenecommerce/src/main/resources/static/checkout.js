// ================================================
// ShopZen – Checkout JS (checkout.js)
// ================================================

let selectedPayment = 'upi';
let selectedUpiApp  = 'gpay';
let selectedBank    = '';
let discount        = 0;
const PLATFORM_FEE  = 2;

// ================================================
// LOAD CART INTO SUMMARY
// ================================================
function loadSummary() {
    const cart = JSON.parse(localStorage.getItem('shopzen_cart') || '[]');
    const container = document.getElementById('summaryItems');
    const itemTotalEl = document.getElementById('itemTotal');
    const totalPayableEl = document.getElementById('totalPayable');
    const btnAmount = document.getElementById('btnAmount');

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);font-size:14px;">Your cart is empty.</p>';
        return;
    }

    let subtotal = 0;

    container.innerHTML = cart.map(item => {
        const lineTotal = item.price * item.qty;
        subtotal += lineTotal;
        return `
        <div class="summary-item">
            <div class="summary-item-emoji">${item.emoji}</div>
            <div class="summary-item-info">
                <div class="summary-item-name">${item.name}</div>
                <div class="summary-item-qty">Qty: ${item.qty}</div>
            </div>
            <div class="summary-item-price">₹${lineTotal}</div>
        </div>`;
    }).join('');

    updateTotals(subtotal);
}

function updateTotals(subtotal) {
    const itemTotalEl    = document.getElementById('itemTotal');
    const totalPayableEl = document.getElementById('totalPayable');
    const btnAmount      = document.getElementById('btnAmount');

    if (itemTotalEl)    itemTotalEl.textContent    = `₹${subtotal}`;
    const total = subtotal - discount + PLATFORM_FEE;
    if (totalPayableEl) totalPayableEl.textContent = `₹${total}`;
    if (btnAmount)      btnAmount.textContent      = `• ₹${total}`;
}

function getSubtotal() {
    const cart = JSON.parse(localStorage.getItem('shopzen_cart') || '[]');
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// ================================================
// COUPON
// ================================================
const COUPONS = {
    'ZEN10': 10,
    'FRESH20': 20,
    'NEWUSER': 50
};

function applyCoupon() {
    const code = document.getElementById('couponInput').value.trim().toUpperCase();
    const msgEl = document.getElementById('couponMsg');
    const discountRow = document.getElementById('discountRow');
    const discountVal = document.getElementById('discountVal');

    if (!code) {
        msgEl.textContent = 'Please enter a coupon code.';
        msgEl.className = 'coupon-msg err';
        return;
    }

    if (COUPONS[code]) {
        discount = COUPONS[code];
        msgEl.textContent = `✓ Coupon applied! You save ₹${discount}`;
        msgEl.className = 'coupon-msg ok';
        discountRow.style.display = 'flex';
        discountVal.textContent = `-₹${discount}`;
        updateTotals(getSubtotal());
    } else {
        discount = 0;
        msgEl.textContent = '✗ Invalid coupon code.';
        msgEl.className = 'coupon-msg err';
        discountRow.style.display = 'none';
        updateTotals(getSubtotal());
    }
}

// ================================================
// PAYMENT SELECTION
// ================================================
function selectPayment(tab) {
    selectedPayment = tab;

    // Deactivate all
    document.querySelectorAll('.payment-tab').forEach(t => {
        t.classList.remove('active');
    });
    document.querySelectorAll('.payment-radio').forEach(r => {
        r.classList.remove('active');
    });
    document.querySelectorAll('.payment-body').forEach(b => {
        b.classList.add('hidden');
    });

    // Activate selected
    const activeTab = document.querySelector(`[data-tab="${tab}"]`);
    if (activeTab) activeTab.classList.add('active');

    const radio = document.getElementById(`radio-${tab}`);
    if (radio) radio.classList.add('active');

    const body = document.getElementById(`body-${tab}`);
    if (body) body.classList.remove('hidden');
}

function selectUpiApp(btn, app) {
    selectedUpiApp = app;
    document.querySelectorAll('.upi-app-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function selectBank(btn, bank) {
    selectedBank = bank;
    document.querySelectorAll('.bank-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('bankSelect').value = '';
}

// ================================================
// UPI VERIFY
// ================================================
function verifyUpi() {
    const val = document.getElementById('upiId').value.trim();
    const msg = document.getElementById('upiVerifyMsg');
    if (!val) {
        msg.textContent = 'Please enter a UPI ID.';
        msg.className = 'upi-verify-msg err';
        return;
    }
    const upiRegex = /^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/;
    if (upiRegex.test(val)) {
        msg.textContent = `✓ ${val} verified successfully!`;
        msg.className = 'upi-verify-msg ok';
    } else {
        msg.textContent = '✗ Invalid UPI ID format. e.g. name@upi';
        msg.className = 'upi-verify-msg err';
    }
}

// ================================================
// CARD LIVE PREVIEW
// ================================================
function formatCard(input) {
    let val = input.value.replace(/\D/g, '').substring(0, 16);
    input.value = val.replace(/(.{4})/g, '$1 ').trim();
    const display = document.getElementById('cardNumDisplay');
    if (display) {
        const filled = val.padEnd(16, '•');
        display.textContent = filled.match(/.{1,4}/g).join(' ');
    }
}

function formatExpiry(input) {
    let val = input.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 3) val = val.substring(0, 2) + '/' + val.substring(2);
    input.value = val;
    const display = document.getElementById('cardExpiryDisplay');
    if (display) display.textContent = val || 'MM/YY';
}

function updateCardDisplay() {
    const holder  = document.getElementById('cardHolder')?.value || '';
    const display = document.getElementById('cardHolderDisplay');
    if (display) display.textContent = holder.toUpperCase() || 'YOUR NAME';
}

// ================================================
// PLACE ORDER
// ================================================
function placeOrder() {
    // Basic validation
    const name = document.getElementById('fullName')?.value.trim();
    const mobile = document.getElementById('mobile')?.value.trim();
    const address1 = document.getElementById('address1')?.value.trim();
    const pincode = document.getElementById('pincode')?.value.trim();

    if (!name || !mobile || !address1 || !pincode) {
        alert('Please fill in all delivery address fields.');
        return;
    }

    if (mobile.length !== 10 || !/^\d+$/.test(mobile)) {
        alert('Please enter a valid 10-digit mobile number.');
        return;
    }

    if (pincode.length !== 6 || !/^\d+$/.test(pincode)) {
        alert('Please enter a valid 6-digit pincode.');
        return;
    }

    // Payment specific validation
    if (selectedPayment === 'card') {
        const cardNum = document.getElementById('cardNumber')?.value.replace(/\s/g, '');
        const cardHolder = document.getElementById('cardHolder')?.value.trim();
        const cardExpiry = document.getElementById('cardExpiry')?.value.trim();
        const cardCvv = document.getElementById('cardCvv')?.value.trim();
        if (!cardNum || cardNum.length < 16 || !cardHolder || !cardExpiry || !cardCvv) {
            alert('Please fill in all card details correctly.');
            return;
        }
    }

    if (selectedPayment === 'netbanking') {
        const bankSel = document.getElementById('bankSelect')?.value;
        if (!selectedBank && !bankSel) {
            alert('Please select a bank for net banking.');
            return;
        }
    }

    // Show loading on button
    const btn = document.getElementById('placeOrderBtn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Placing Order...';
    btn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        showSuccessModal();
        localStorage.removeItem('shopzen_cart');
    }, 1800);
}

// ================================================
// SUCCESS MODAL
// ================================================
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    const orderId = document.getElementById('orderId');
    const successPaymentInfo = document.getElementById('successPaymentInfo');

    // Generate order ID
    const id = 'SZ' + Date.now().toString().slice(-8).toUpperCase();
    if (orderId) orderId.textContent = id;

    // Payment method summary
    const paymentLabels = {
        upi: `Paid via UPI (${selectedUpiApp.toUpperCase()})`,
        card: 'Paid via Credit/Debit Card',
        netbanking: `Paid via Net Banking (${selectedBank || 'Online'})`,
        cod: 'Cash on Delivery – Pay on arrival'
    };

    if (successPaymentInfo) {
        successPaymentInfo.textContent = `💳 ${paymentLabels[selectedPayment] || 'Online Payment'}`;
    }

    // ETA time
    const eta = new Date(Date.now() + 10 * 60 * 1000);
    const etaEl = document.getElementById('etaTime');
    if (etaEl) {
        etaEl.textContent = eta.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }

    if (modal) modal.classList.add('open');
}

// ================================================
// ETA TIME ON LOAD
// ================================================
function setEtaTime() {
    const eta = new Date(Date.now() + 10 * 60 * 1000);
    const etaEl = document.getElementById('etaTime');
    if (etaEl) {
        etaEl.textContent = eta.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }
}

// ================================================
// INIT
// ================================================
document.addEventListener('DOMContentLoaded', () => {
    loadSummary();
    setEtaTime();
    selectPayment('upi'); // Default
});