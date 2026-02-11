
/* CURSOR TRAIL LOGIC (Sakura Only) */
let lastX = 0;
let lastY = 0;

window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    // Create Sakura trail
    // Calculate distance to avoid too many petals when not moving much
    const dist = Math.hypot(posX - lastX, posY - lastY);
    if (dist > 25) {
        createSakuraCursor(posX, posY);
        lastX = posX;
        lastY = posY;
    }
});

function createSakuraCursor(x, y) {
    const petal = document.createElement('div');
    petal.classList.add('cursor-sakura');

    // Random offset for natural look
    const offsetX = (Math.random() - 0.5) * 15;
    const offsetY = (Math.random() - 0.5) * 15;

    petal.style.left = `${x + offsetX}px`;
    petal.style.top = `${y + offsetY}px`;

    // Random rotation start
    petal.style.transform = `rotate(${Math.random() * 360}deg)`;

    document.body.appendChild(petal);

    // Clean up
    setTimeout(() => petal.remove(), 1500);
}

/* SAKURA BACKGROUND GENERATOR (Makes website feel like Anime Video) */
function createSakura() {
    const sakura = document.createElement('div');
    sakura.classList.add('sakura');

    // Randomize position and size
    sakura.style.left = Math.random() * 100 + "vw";
    const size = Math.random() * 15 + 10; // 10px to 25px
    sakura.style.width = size + "px";
    sakura.style.height = size + "px";

    // Randomize fall duration
    sakura.style.animationDuration = Math.random() * 3 + 5 + "s"; // 5s to 8s

    document.body.appendChild(sakura);

    // Clean up
    setTimeout(() => {
        sakura.remove();
    }, 8000);
}

// Start animation immediately
setInterval(createSakura, 300);
/* 
   =========================================================================
   ██████╗  █████╗ ████████╗ █████╗     ██████╗  █████╗ ███████╗███████╗
   ██╔══██╗██╔══██╗╚══██╔══╝██╔══██╗    ██╔══██╗██╔══██╗██╔════╝██╔════╝
   ██║  ██║███████║   ██║   ███████║    ██████╔╝███████║███████╗█████╗  
   ██║  ██║██╔══██║   ██║   ██╔══██║    ██╔══██╗██╔══██║╚════██║██╔══╝  
   ██████╔╝██║  ██║   ██║   ██║  ██║    ██████╔╝██║  ██║███████║███████╗
   ╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝    ╚═════╝ ╚═╝  ╚═╝╚══════╝╚══════╝
   =========================================================================
   [DATABASE CONNECTION] - เชื่อมต่อฐานข้อมูล (LocalStorage)
   * ส่วนนี้เปรียบเสมือน Driver ที่ใช้คุยกับ Database
   * เปลี่ยน code ส่วนนี้หากต้องการต่อ MySQL/API
   =========================================================================
*/
/* DATA MOCKUP & STORAGE SYSTEM 
   (จำลอง Database ด้วย LocalStorage)
*/

const DB_KEY = 'animeShopDB_v19';
const SESS_KEY = 'animeShopSession';

// ข้อมูลเริ่มต้น (Seed Data)
const initialData = {
    users: [], // { username, password, name, address, email, phone, wallet, history: [], cart: [], avatar }
    products: [], // Generated below
    coupons: {
        'MKK': 50, 'MK': 20, '7GREEN': 100, 'DM': 30, 'AEC': 40, 'TUM': 60
    },
    uniqueCoupons: [] // For storing user-specific gacha coupons
};

// =========================================================================
// 🔧 โซนแก้ไขรูปภาพสินค้า (นำลิงก์รูปจากเว็บอื่นมาใส่แทนที่ใน '...' ได้เลย)
// =========================================================================
const productImagesConfig = {
    'RPG': [
        'https://cms.dmpcdn.com/moviearticle/2023/04/21/aa776e50-e02c-11ed-b85e-87e7c56a0c23_webp_original.jpg', // <-- ใส่รูปตัวอย่างให้แล้วครับ
        'https://i.redd.it/6mbev6vz3xc71.jpg',        // รูปสินค้า RPG ชิ้นที่ 2
        'https://free-3dtextureshd.com/wp-content/uploads/2025/02/410.jpg.webp',          // รูปสินค้า RPG ชิ้นที่ 3
        'https://i.pinimg.com/videos/thumbnails/originals/ab/ed/71/abed710a3d1bebacd48cd6aa32c4dbc0.0000000.jpg',         // รูปสินค้า RPG ชิ้นที่ 4
        'https://images.immediate.co.uk/production/volatile/sites/3/2025/03/solo-levelling-season-2-finale-993c204.jpg',        // รูปสินค้า RPG ชิ้นที่ 5
        'https://4kwallpapers.com/images/walls/thumbs_3t/18173.jpg'        // รูปสินค้า RPG ชิ้นที่ 6
    ],
    'FPS': [
        'https://media.online-station.net/images/2026/01/deafafe3b023869cbb6bb2a058332320.jpg',      // รูปสินค้า FPS ชิ้นที่ 1
        'https://img.online-station.net/image_content/2024/06/Fps1-2-900x473.jpg',            // รูปสินค้า FPS ชิ้นที่ 2
        'https://4kwallpapers.com/images/wallpapers/pubg-mobile-3840x2160-19041.jpg',           // ...
        'https://media.online-station.net/images/2026/01/f3123ebddc7455a49f839b5bf7eb75c0.jpg',
        'https://www.you.co/th/wp-content/uploads/sites/9/2021/08/Call-of-Duty.jpg',
        'https://www.mustplay.in.th/static/thumb/2023/4/8/attach-1683552292387.jpg'
    ],
    'MOBA': [
        'https://www.thestreetratchada.com/upload/contents/1718261105TSR-02.jpg',         // รูปสินค้า MOBA ชิ้นที่ 1
        'https://media.online-station.net/images/2026/01/563b8c0be7c1901836ea5508428e0736.jpg',
        'https://img.online-station.net/_content/2019/0131/gallery/1548926537.jpg',
        'https://cdn2.unrealengine.com/how-timi-makes-honor-of-kings-the-world-s-most-played-mobile-moba-3840x2160-159251298932.jpg',
        'https://cdn.oneesports.id/cdn-data/sites/2/2024/01/honor.jpeg',
        'https://pic.bittopup.com/apiUpload/f87020437658b91dc9a43e42881495a0.jpg'
    ],
    'Sandbox': [
        'https://www.beartai.com/wp-content/uploads/2021/07/%E0%B8%9B%E0%B8%81-1.jpg',      // รูปสินค้า Sandbox ชิ้นที่ 1
        'https://www.beartai.com/wp-content/uploads/2021/07/3-2.jpg',
        'https://www.beartai.com/wp-content/uploads/2021/07/9-1.jpg',
        'https://img.online-station.net/_content/2017/1117/gallery/1510902838.jpg',
        'https://img.decrypt.co/insecure/rs:fit:3840:0:0:0/plain/https://cdn.decrypt.co/wp-content/uploads/2025/09/sandbox-screenshot-gID_7.png@webp',
        'https://i.ytimg.com/vi/6CeFZ0iSlKA/maxresdefault.jpg'
    ]
};

// สร้างสินค้าเริ่มต้น (รันครั้งแรกเมื่อไม่มี database)
const startCategories = ['RPG', 'FPS', 'MOBA', 'Sandbox'];
let prodId = 1;

startCategories.forEach(cat => {
    for (let i = 0; i < 6; i++) { // วนลูปสร้างสินค้า 6 ชิ้นต่อหมวด

        // ดึงรูปภาพจาก config ด้านบนมาใช้
        let imgUrl = productImagesConfig[cat][i] || 'https://via.placeholder.com/300x200?text=No+Image';

        initialData.products.push({
            id: prodId,
            name: `${cat} Legend Item ${i + 1}`,
            category: cat,
            price: Math.floor(Math.random() * 500) + 100,
            version: `v.${10 + i}.0`,
            details: [
                'รับประกันตลอดชีพ',
                'รับประกันตลอดชีพ',
                'เปลี่ยนรหัสได้',
                'เลเวลสูงสุด',
                'สกินหายาก 10+',
                'แรงค์สูงสุด'
            ],
            stock: 5,
            image: imgUrl // <-- ตรงนี้คือส่วนที่เอารูปไปแสดงผล
        });
        prodId++;
    }
});
/* 
   =================================================================
   [CORE DATABASE FUNCTIONS]
   ฟังก์ชั่นหลักในการ อ่าน/บันทึก ข้อมูลลง LocalStorage
   =================================================================
*/


// --- Database Functions ---//
function getDB() {
    const db = localStorage.getItem(DB_KEY);
    if (!db) {
        localStorage.setItem(DB_KEY, JSON.stringify(initialData));
        return initialData;
    }
    const data = JSON.parse(db);
    if (!data.uniqueCoupons) data.uniqueCoupons = [];
    return data;
}

function saveDB(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(SESS_KEY));
}

function setCurrentUser(user) {
    if (user) localStorage.setItem(SESS_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESS_KEY);
}

/* --- CORE APP LOGIC --- */
let db = getDB();
let currentUser = getCurrentUser(); // Loads from LocalStorage (Persistent)
let appliedCoupon = 0;
let currentCouponCode = ""; // Stores the code string

///////////////////////////////////////////////////

// Initialization
window.onload = () => {
    // Restore Session
    if (currentUser) {
        // Ensure legacy data has usedCoupons
        if (!currentUser.usedCoupons) currentUser.usedCoupons = [];

        // Sync with DB to get latest balance/stock
        const syncedUser = db.users.find(u => u.username === currentUser.username);
        if (syncedUser) {
            currentUser = syncedUser;
            saveUserToDB(); // Update session storage
            updateUserPanel();
            showToast(`ยินดีต้อนรับกลับครับคุณ ${currentUser.name} 💖`);
        } else {
            logout(false); // Silent logout if user not found in DB
        }
    } else {
        updateUserPanel();
    }

    renderHome();
    renderShop();
    // renderGallery(); <-- REMOVED

    // createSakura is started by setInterval below independently

    navigateTo('home');
};

// Navigation
function navigateTo(pageId) {
    // Hide all sections
    document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));
    // Show target
    const targetSection = document.getElementById(pageId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    window.scrollTo(0, 0);

    // Update specific views
    if (pageId === 'cart') renderCart();
    if (pageId === 'profile') renderProfile();
    if (pageId === 'topup') updateTopupUI();
    if (pageId === 'adminDashboard') renderAdminDashboard();

    // Toggle Back Button
    const backBtn = document.getElementById('backBtn');
    if (pageId === 'home') backBtn.style.display = 'none';
    else backBtn.style.display = 'flex';

    // Stop Admin Loop if leaving dashboard
    if (pageId !== 'adminDashboard') {
        if (typeof stopAdminRealtimeLoop === 'function') stopAdminRealtimeLoop();
    }
}

function goBack() {
    navigateTo('home');
}

function updateUserPanel() {
    const panel = document.getElementById('userPanel');
    const visitorName = document.getElementById('visitorName');

    if (currentUser) {
        visitorName.innerText = currentUser.name || currentUser.username;
        panel.innerHTML = `
            <div class="wallet-badge"><i class="fa-solid fa-coins"></i> ${currentUser.wallet.toFixed(2)} ฿</div>
            <div style="cursor: pointer; display:flex; align-items:center; gap:5px;" onclick="navigateTo('profile')">
                    <img src="${currentUser.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + currentUser.username}" style="width:35px; height:35px; border-radius:50%; border:2px solid white;">
                    <span>${currentUser.username}</span>
            </div>
            <button class="btn-anime" onclick="navigateTo('cart')" style="padding: 5px 15px; font-size: 0.8em;">
                <i class="fa-solid fa-cart-shopping"></i> (${currentUser.cart.length})
            </button>
        `;
    } else {
        visitorName.innerText = "ผู้เยี่ยมชม";
        panel.innerHTML = `
            <button class="btn-anime" onclick="navigateTo('login')">เข้าสู่ระบบ</button>
            <button class="btn-anime btn-secondary" onclick="navigateTo('register')">สมัครสมาชิก</button>
        `;
    }
}

/* --- SHOP SYSTEM --- */
function renderHome() {
    const container = document.getElementById('featuredProducts');
    // Show first 4 items
    const featured = db.products.slice(0, 4);
    container.innerHTML = featured.map(p => createProductCard(p)).join('');
}

function renderShop(filterCat = 'all') {
    const container = document.getElementById('shopContainer');
    const filterContainer = document.getElementById('shopFilterContainer');

    container.innerHTML = '';

    // 1. Get Categories
    const currentCategories = [...new Set(db.products.map(p => p.category))];

    // 2. Render Filter Buttons
    if (filterContainer) {
        let btnHtml = `<button class="btn-anime ${filterCat === 'all' ? '' : 'btn-secondary'}" onclick="renderShop('all')" style="white-space: nowrap;">ทั้งหมด</button>`;

        currentCategories.forEach(cat => {
            const isActive = filterCat === cat;
            const btnClass = isActive ? '' : 'btn-secondary';
            btnHtml += `<button class="btn-anime ${btnClass}" onclick="renderShop('${cat}')" style="white-space: nowrap; margin-left:5px;">${cat}</button>`;
        });
        filterContainer.innerHTML = btnHtml;
    }

    // 3. Render Products
    const categoriesToShow = (filterCat === 'all') ? currentCategories : [filterCat];

    categoriesToShow.forEach(cat => {
        const items = db.products.filter(p => p.category === cat);
        if (items.length > 0) {
            let html = `<h3 style="margin-top:20px; border-bottom:2px solid #ddd; padding-bottom:10px;">หมวด ${cat}</h3>`;
            html += `<div class="product-grid">`;
            html += items.map(p => createProductCard(p)).join('');
            html += `</div>`;
            container.innerHTML += html;
        }
    });
}

// renderGallery function removed

function createProductCard(p, isGallery = false) {
    const isOutOfStock = p.stock <= 0;
    const btnHtml = isOutOfStock
        ? `<button class="btn-anime" style="background:gray; cursor:not-allowed;">ของหมด</button>`
        : (!isGallery ? `<div style="display:flex; gap:5px;">
                <input type="number" id="qty-${p.id}" value="1" min="1" max="${p.stock}" style="width:50px; border-radius:10px; border:1px solid #ccc; padding:5px; text-align:center;">
                <button class="btn-anime" onclick="addToCart(${p.id})"><i class="fa-solid fa-cart-plus"></i></button>
                <button class="btn-anime btn-secondary" onclick="buyNow(${p.id})">ซื้อเลย</button>
            </div>` : '');

    return `
        <div class="product-card">
            <div class="product-img">
                ${isOutOfStock ? '<div class="out-of-stock-overlay">SOLD OUT</div>' : ''}
                <img src="${p.image}" alt="${p.name}">
            </div>
            <div class="product-info">
                <h3>${p.name}</h3>
                <div class="price">${p.price} บาท</div>
                <div style="font-size:0.8em; color:#999;">หมวด: ${p.category} | เหลือ: ${p.stock}</div>
                <ul class="product-details">
                    ${p.details.slice(0, 2).map(d => `<li><i class="fa-solid fa-check" style="color:green;"></i> ${d}</li>`).join('')}
                    <li>...และอื่นๆอีก 3 รายการ</li>
                </ul>
                ${btnHtml}
            </div>
        </div>
    `;
}

/* --- CART & BUY LOGIC --- */
function addToCart(pid) {
    if (!currentUser) return showToast('กรุณาเข้าสู่ระบบก่อน', 'error');

    const qtyInput = document.getElementById(`qty-${pid}`);
    const qty = parseInt(qtyInput ? qtyInput.value : 1);
    const product = db.products.find(p => p.id === pid);

    if (product.stock < qty) return showToast('สินค้ามีไม่พอ', 'error');

    // Check if item in cart
    const existing = currentUser.cart.find(item => item.id === pid);
    if (existing) {
        existing.qty += qty;
    } else {
        currentUser.cart.push({ ...product, qty: qty });
    }

    saveUserToDB();
    updateUserPanel();
    showToast(`เพิ่ม ${product.name} ลงตะกร้าแล้ว!`);
}

function buyNow(pid) {
    addToCart(pid);
    navigateTo('cart');
}

function renderCart() {
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const detailsEl = document.getElementById('cartDetails'); // New Element

    if (!currentUser || currentUser.cart.length === 0) {
        container.innerHTML = '<p style="text-align:center;">ไม่มีสินค้า</p>';
        totalEl.innerText = '0.00';
        if (detailsEl) detailsEl.innerHTML = '';
        return;
    }

    let subtotal = 0;
    container.innerHTML = currentUser.cart.map((item, index) => {
        const itemSubtotal = item.price * item.qty;
        subtotal += itemSubtotal;
        return `
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #eee; padding:10px 0;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${item.image}" style="width:50px; height:50px; border-radius:10px;">
                    <div>
                        <b>${item.name}</b><br>
                        <small>${item.price} x ${item.qty}</small>
                    </div>
                </div>
                <div style="text-align:right;">
                    <div>${itemSubtotal} ฿</div>
                    <button onclick="removeFromCart(${index})" style="color:red; background:none; border:none; cursor:pointer;">ลบ</button>
                </div>
            </div>
        `;
    }).join('');

    // Apply Coupon Logic
    let discount = 0;
    if (appliedCoupon > 0) {
        discount = appliedCoupon;
    }

    let finalTotal = subtotal - discount;
    if (finalTotal < 0) finalTotal = 0;

    // Update UI Details
    if (detailsEl) {
        if (discount > 0) {
            detailsEl.innerHTML = `
                รวม: ${subtotal} ฿<br>
                <span style="color:red;">ส่วนลด: -${discount} ฿</span>
            `;
        } else {
            detailsEl.innerHTML = `รวม: ${subtotal} ฿`;
        }
    }

    totalEl.innerText = finalTotal.toFixed(2);
}

function removeFromCart(index) {
    currentUser.cart.splice(index, 1);
    saveUserToDB();
    renderCart();
    updateUserPanel();
}

function applyCoupon() {
    const code = document.getElementById('couponInput').value.trim().toUpperCase();

    if (!currentUser) return showToast('กรุณาเข้าสู่ระบบก่อนใช้โค้ด', 'error');

    // Ensure array exists
    if (!currentUser.usedCoupons) currentUser.usedCoupons = [];

    // CHECK: Has this user used this code?
    // CHECK UNIQUE COUPONS FIRST
    const uniqueCoup = db.uniqueCoupons.find(c => c.code === code);

    if (uniqueCoup) {
        // Validate Ownership
        if (uniqueCoup.owner !== currentUser.username) {
            return showToast('โค้ดนี้ไม่ได้เป็นของคุณ!', 'error');
        }
        // Validate Usage
        if (uniqueCoup.isUsed) {
            return showToast('โค้ดนี้ถูกใช้ไปแล้ว', 'error');
        }

        appliedCoupon = uniqueCoup.value;
        currentCouponCode = code;
        showToast(`ใช้โค้ด ${code} ลด ${appliedCoupon} บาท!`);
        renderCart();
        return;
    }

    // CHECK GLOBAL COUPONS (Legacy/Promo)
    if (db.coupons[code]) {
        if (currentUser.usedCoupons.includes(code)) {
            return showToast('โค้ดส่วนลดนี้ใช้ไปแล้ว', 'error');
        }
        appliedCoupon = db.coupons[code];
        currentCouponCode = code; // Store for checkout
        showToast(`ใช้โค้ด ${code} ลด ${appliedCoupon} บาท!`);
        renderCart();
    } else {
        showToast('โค้ดไม่ถูกต้อง', 'error');
    }
}

function processCheckout() {
    if (!currentUser) return;
    const totalEl = document.getElementById('cartTotal');
    const total = parseFloat(totalEl.innerText);

    // Check Stock Real-time again
    for (let item of currentUser.cart) {
        const dbProd = db.products.find(p => p.id === item.id);
        if (dbProd.stock < item.qty) {
            showToast(`สินค้า ${item.name} หมดหรือมีไม่พอ!`, 'error');
            return;
        }
    }

    // Check Wallet
    if (currentUser.wallet < total) {
        showToast('ยอดเงินไม่พอ! กรุณาเติมเงิน', 'error');
        setTimeout(() => navigateTo('topup'), 1500);
        return;
    }

    // Deduct Money & Stock
    currentUser.wallet -= total;

    currentUser.cart.forEach(item => {
        const dbProd = db.products.find(p => p.id === item.id);
        if (dbProd) dbProd.stock -= item.qty;

        // Add to History (store id & category snapshot so we can show details later)
        currentUser.history.push({
            id: item.id || null,
            item: item.name,
            category: item.category || (dbProd ? dbProd.category : 'Unknown'),
            qty: item.qty,
            price: item.price,
            date: new Date().toLocaleString(),
            status: 'สำเร็จ',
            image: item.image // Save Image Snapshot
        });
    });

    // Clear Cart
    currentUser.cart = [];

    // RECORD COUPON USAGE
    if (appliedCoupon > 0 && currentCouponCode) {
        // Check if it was unique coupon
        const uniqueCoupIdx = db.uniqueCoupons.findIndex(c => c.code === currentCouponCode);
        if (uniqueCoupIdx !== -1) {
            db.uniqueCoupons[uniqueCoupIdx].isUsed = true;
        } else {
            // Global Coupon
            if (!currentUser.usedCoupons) currentUser.usedCoupons = [];
            currentUser.usedCoupons.push(currentCouponCode);
        }
    }

    appliedCoupon = 0;
    currentCouponCode = "";

    saveUserToDB(); // Save user updates
    saveDB(db); // Save global stock updates

    updateUserPanel();
    renderShop(); // Update sold out badges

    showToast('ชำระเงินสำเร็จ!', 'success');

    // LINE Notification Simulation
    setTimeout(() => {
        alert("ระบบแจ้งเตือน:เรียบร้อยแล้ว!");
    }, 1000);

    navigateTo('profile');
}

/* --- AUTH SYSTEM --- */
function performRegister() {
    const u = document.getElementById('regUser').value;
    const p = document.getElementById('regPass').value;
    const n = document.getElementById('regName').value;
    const a = document.getElementById('regAddress').value;
    const e = document.getElementById('regEmail').value;
    const ph = document.getElementById('regPhone').value;

    if (!u || !p || !n) return showToast('กรุณากรอกข้อมูลให้ครบ', 'error');

    if (db.users.find(user => user.username === u)) {
        return showToast('ชื่อผู้ใช้นี้ถูกใช้แล้ว', 'error');
    }

    const newUser = {
        username: u, password: p, name: n, address: a, email: e, phone: ph,
        wallet: 0.00, history: [], cart: [], avatar: '', usedCoupons: []
    };

    db.users.push(newUser);
    saveDB(db);
    showToast('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ');
    navigateTo('login');
}

function performLogin() {
    const u = document.getElementById('loginUser').value;
    const p = document.getElementById('loginPass').value;

    const user = db.users.find(user => user.username === u && user.password === p);
    if (user) {
        currentUser = user;
        setCurrentUser(user);
        updateUserPanel();
        showToast('เข้าสู่ระบบสำเร็จ');
        navigateTo('home');
    } else {
        showToast('ชื่อผู้ใช้หรือรหัสผ่านผิด', 'error');
    }
}

function logout(confirmAction = true) {
    if (confirmAction && !confirm('ต้องการออกจากระบบใช่หรือไม่?')) return;

    currentUser = null;
    localStorage.removeItem(SESS_KEY); // Removes persistence
    updateUserPanel();
    navigateTo('home');
    if (confirmAction) showToast('ออกจากระบบเรียบร้อยแล้ว');
}

function saveUserToDB() {
    if (!currentUser) return;
    // Update user in main DB array
    const idx = db.users.findIndex(u => u.username === currentUser.username);
    if (idx !== -1) {
        db.users[idx] = currentUser;
        saveDB(db);
        setCurrentUser(currentUser);
    }
}

/* --- PROFILE --- */
function renderProfile() {
    if (!currentUser) return;
    document.getElementById('profileName').innerText = currentUser.name;
    document.getElementById('profileEmail').innerText = currentUser.email;

    // Update profile image in the profile card specifically
    const profileImg = document.getElementById('profileAvatarDisplay');
    if (profileImg) {
        profileImg.src = currentUser.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + currentUser.username;
    }

    // Render History (clickable entries)
    const list = document.getElementById('purchaseHistory');
    if (!currentUser.history || currentUser.history.length === 0) {
        list.innerHTML = '<li>ไม่มีประวัติการซื้อ</li>';
    } else {
        list.innerHTML = currentUser.history.map((h, idx) =>
            `<li onclick="showHistoryDetail(${idx})" style="border-bottom:1px solid #eee; padding:10px 8px; font-size:0.95em; cursor:pointer; display:flex; justify-content:space-between; align-items:center;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${h.image || (h.id ? (db.products.find(p => p.id == h.id)?.image) : 'https://via.placeholder.com/50')}" style="width:40px; height:40px; border-radius:5px; object-fit:cover;">
                    <div>
                        <b style="display:block;">${h.item}</b>
                        <small style="color:#999;">${h.date}</small>
                    </div>
                </div>
                <div style="text-align:right; min-width:110px;">
                    <div style="color:var(--primary-color); font-weight:700;">x${h.qty}</div>
                    <div style="color:green;">${h.status}</div>
                </div>
            </li>`
        ).join('');
    }

    // Render Account Switcher
    const switchDiv = document.getElementById('accountSwitcher');
    switchDiv.innerHTML = db.users.map(u =>
        `<button class="btn-anime btn-secondary" onclick="switchAccount('${u.username}')" style="${u.username === currentUser.username ? 'border:2px solid var(--primary-color);' : ''}">
            ${u.username}
            </button>`
    ).join('');
}

function updateAvatar() {
    const fileInput = document.getElementById('avatarInput');
    const file = fileInput.files[0];

    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            currentUser.avatar = e.target.result; // Convert image to Base64 string
            saveUserToDB();
            updateUserPanel(); // Update top nav
            renderProfile();   // Update profile card
            showToast('อัปเดตรูปโปรไฟล์เรียบร้อยแล้ว!');

            // Clear input
            fileInput.value = '';
        };
        reader.readAsDataURL(file);
    } else {
        showToast('กรุณาเลือกไฟล์รูปภาพก่อนครับ', 'error');
    }
}

function clearHistory() {
    if (confirm('ลบประวัติทั้งหมด?')) {
        currentUser.history = [];
        saveUserToDB();
        renderProfile();
    }
}

function switchAccount(username) {
    const user = db.users.find(u => u.username === username);
    if (user) {
        currentUser = user;
        setCurrentUser(user);
        updateUserPanel();
        renderProfile();
        showToast(`สลับบัญชีเป็น ${username}`);
    }
}

/* --- WALLET & GACHA --- */
function updateTopupUI() {
    if (currentUser)
        document.getElementById('topupBalance').innerText = currentUser.wallet.toFixed(2);
}

function confirmTopup() {
    if (!currentUser) return showToast('กรุณาเข้าสู่ระบบ', 'error');
    const amt = parseFloat(document.getElementById('topupAmount').value);
    if (amt > 0) {
        currentUser.wallet += amt;
        saveUserToDB();
        updateTopupUI();
        updateUserPanel();
        showToast(`เติมเงิน ${amt} บาท สำเร็จ!`);
        // Animation effect here could be added
    }
}

function playGacha() {
    if (!currentUser) return showToast('กรุณาเข้าสู่ระบบ', 'error');
    const price = 100;
    if (currentUser.wallet < price) return showToast('เงินไม่พอ!', 'error');

    currentUser.wallet -= price;
    saveUserToDB();
    updateUserPanel();

    const box = document.getElementById('gachaAnim');
    box.classList.add('gacha-shaking');
    document.getElementById('btnGacha').disabled = true;
    document.getElementById('gachaResult').innerHTML = '<span style="color:#aaa; font-size:0.8em;">กำลังลุ้น...</span>';

    setTimeout(() => {
        box.classList.remove('gacha-shaking');
        document.getElementById('btnGacha').disabled = false;

        // 1. Filter available products (Stock > 0 only)
        const availableProducts = db.products.filter(p => p.stock > 0);

        // 2. Random Logic (70% Chance to get Item if available, else Coupon)
        // If no items available, force Coupon
        const isProductWin = availableProducts.length > 0 && Math.random() < 0.7;

        let historyItem = {};
        let resultHTML = "";

        if (isProductWin) {
            // Pick Random Product
            const winner = availableProducts[Math.floor(Math.random() * availableProducts.length)];

            // Deduct Stock
            winner.stock--;
            saveDB(db);
            // Update Shop UI if user browses back (will be refreshed on navigate)

            resultHTML = `
                <div style="text-align:center; animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
                    <div style="font-size:1.2em; color:var(--primary-color);">🎉 ยินดีด้วย! คุณได้รับ</div>
                    <img src="${winner.image}" style="width:120px; height:120px; object-fit:cover; border-radius:15px; border:3px solid #ffd700; margin:10px 0; box-shadow: 0 5px 15px rgba(255, 215, 0, 0.5);">
                    <div style="font-size:1.1em; font-weight:bold;">${winner.name}</div>
                    <div style="color:#777; font-size:0.9em;">มูลค่า ${winner.price} บาท</div>
                </div>
            `;

            historyItem = {
                id: winner.id, // Link to real product for details
                item: `[Gacha] ${winner.name}`,
                category: winner.category,
                qty: 1,
                price: price, // Cost of Gacha
                date: new Date().toLocaleString(),
                status: 'ได้รับของแล้ว',
                image: winner.image
            };

        } else {
            // Coupon Reward
            const coupons = Object.keys(db.coupons);
            const baseCoupon = coupons[Math.floor(Math.random() * coupons.length)];
            const discountVal = db.coupons[baseCoupon];

            // GENERATE UNIQUE CODE
            const uniqueCode = `${baseCoupon}-${Math.floor(Math.random() * 10000)}`;

            // SAVE TO DB
            db.uniqueCoupons.push({
                code: uniqueCode,
                value: discountVal,
                owner: currentUser.username,
                isUsed: false
            });
            saveDB(db);

            resultHTML = `
                 <div style="text-align:center; animation: popIn 0.5s;">
                    <div style="font-size:1.2em; color:green;">🎫 ยินดีด้วย! คุณได้รับคูปอง</div>
                    <div style="font-size:3em; margin:10px 0;">🎁</div>
                    <div style="font-size:1.5em; font-weight:bold; color:var(--primary-color);">${uniqueCode}</div>
                    <div style="color:#777;">ส่วนลด ${discountVal} บาท (ใช้ได้เฉพาะคุณ)</div>
                </div>
            `;

            historyItem = {
                id: null,
                item: `[Gacha] Coupon: ${uniqueCode}`,
                category: 'Coupon',
                qty: 1,
                price: price, // Cost of Gacha
                date: new Date().toLocaleString(),
                status: 'เก็บโค้ดแล้ว',
                image: 'https://cdn-icons-png.flaticon.com/512/612/612803.png' // Coupon Icon
            };
        }

        document.getElementById('gachaResult').innerHTML = resultHTML;

        // Add to history
        currentUser.history.push(historyItem);
        saveUserToDB();

    }, 2000);
}

/* --- ADMIN SYSTEM --- */
function checkAdminLogin() {
    const u = document.getElementById('adminUserVal').value;
    const p = document.getElementById('adminPassVal').value;
    if (u === 'MKK' && p === '1234') {
        navigateTo('adminDashboard');
        startAdminRealtimeLoop(); // START LOOP
    } else {
        showToast('Admin Login Failed', 'error');
    }
}

function renderAdminDashboard() {
    // 1. Get current unique categories
    const currentCategories = [...new Set(db.products.map(p => p.category))];

    // 2. Update Datalist for "Add Product" (Autocomplete)
    const catList = document.getElementById('catList');
    catList.innerHTML = currentCategories.map(c => `<option value="${c}">`).join('');

    // 3. Update Filter Dropdown (Preserve Selection)
    const filterSelect = document.getElementById('adminCategoryFilter');
    const currentFilter = filterSelect.value || 'all'; // Get current selected val

    // Re-build filter options
    let filterHtml = `<option value="all">ทั้งหมด</option>`;
    filterHtml += currentCategories.map(c => `<option value="${c}">${c}</option>`).join('');
    filterSelect.innerHTML = filterHtml;
    filterSelect.value = currentFilter; // Restore selection

    // 4. Filter Products
    let productsToShow = db.products;
    if (currentFilter !== 'all') {
        productsToShow = db.products.filter(p => p.category === currentFilter);
    }

    // 5. Render Product List
    const list = document.getElementById('adminProductList');
    if (productsToShow.length === 0) {
        list.innerHTML = `<p style="text-align:center; color:#999;">ไม่พบสินค้าในหมวด ${currentFilter}</p>`;
    } else {
        list.innerHTML = productsToShow.map(p => `
            <div style="border:1px solid #ccc; padding:10px; border-radius:10px; display:flex; justify-content:space-between; align-items:center; background:#f9f9f9;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${p.image}" style="width:40px; height:40px; border-radius:5px; object-fit:cover;">
                    <div>
                        <b>${p.name}</b> <br>
                        <small style="color:#777;">(${p.category})</small>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <div style="text-align:right;">
                        Price: <input type="number" value="${p.price}" onchange="adminUpdateProduct(${p.id}, 'price', this.value)" style="width:60px; padding:2px;"><br>
                        Stock: <input type="number" value="${p.stock}" onchange="adminUpdateProduct(${p.id}, 'stock', this.value)" style="width:60px; padding:2px;">
                    </div>
                    <button class="btn-anime btn-secondary" onclick="adminOpenEditProduct(${p.id})" title="แก้ไขชื่อ/รูป" style="width:40px; height:40px; padding:0; display:flex; align-items:center; justify-content:center;">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn-anime btn-danger" onclick="adminDeleteProduct(${p.id})" style="width:40px; height:40px; padding:0; display:flex; align-items:center; justify-content:center;">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }


    // 6. Render Account Switcher (Moved from Profile)
    const switchDiv = document.getElementById('accountSwitcher');
    if (switchDiv) {
        switchDiv.innerHTML = db.users.map(u =>
            `<button class="btn-anime btn-secondary" onclick="switchAccount('${u.username}')" style="${u.username === currentUser.username ? 'border:2px solid var(--primary-color);' : ''}">
                ${u.username}
            </button>`
        ).join('');
    }

    // 7. Member Management Section
    renderAdminUsers();
}

/* 
   =================================================================
   [NEW FEATURE] ADMIN: USER MANAGEMENT LOGIC
   ส่วนที่เพิ่มเข้ามา: ฟังก์ชั่นแสดงรายชื่อผู้ใช้และลบผู้ใช้
   =================================================================
*/
function renderAdminUsers() {
    const container = document.getElementById('adminUserTableBody');
    if (!container) return;

    container.innerHTML = db.users.map(u => `
        <tr style="border-bottom:1px solid #eee; background: rgba(255,255,255,0.5);">
            <td style="padding:10px; font-weight:bold;">${u.username} ${u.role === 'admin' ? '<span style="color:red; font-size:0.8em;">(Admin)</span>' : ''}</td>
            <td style="padding:10px; font-family:monospace; color:#e1306c; font-weight:bold;">${u.password}</td> <!-- Show Password -->
            <td style="padding:10px;">${u.name}</td>
            <td style="padding:10px; color:green;">${u.wallet.toFixed(2)} ฿</td>
            <td style="padding:10px;">
                <button class="btn-anime btn-secondary" onclick="adminViewHistory('${u.username}')" style="padding:5px 10px; font-size:0.8em;">
                    <i class="fa-solid fa-clock-rotate-left"></i> ดูประวัติ
                </button>
            </td>
            <td style="padding:10px;">
                ${u.username !== 'MKK' && (currentUser && u.username !== currentUser.username) ?
            `<button class="btn-anime btn-danger" onclick="deleteUser('${u.username}')" style="padding:5px 10px; font-size:0.8em; min-width:60px;"><i class="fa-solid fa-trash"></i> ลบ</button>`
            : '<span style="color:#ccc; font-size:0.8em;">(สงวนสิทธิ์)</span>'}
            </td>
        </tr>
    `).join('');
}

// --- REAL-TIME ADMIN UPDATES ---
let adminViewingUser = null;
let adminInterval = null;

function startAdminRealtimeLoop() {
    if (adminInterval) clearInterval(adminInterval);
    adminInterval = setInterval(() => {
        // 1. Fetch latest data safely without mutating global state immediately
        // (This allows viewing updates from other tabs/users)
        const latestDB = JSON.parse(localStorage.getItem(DB_KEY)) || db;

        // 2. Refresh User List Table
        // We pass the latestDB to a modified render function (or just rewrite it here)
        // But for simplicity, we temporarily swap the source or just render using latestDB
        renderAdminUsers(latestDB);

        // 3. Refresh History Modal if Open
        if (adminViewingUser) {
            updateAdminHistoryModalContent(adminViewingUser, latestDB);
        }

    }, 1000); // Update every 1 second
}

function stopAdminRealtimeLoop() {
    if (adminInterval) {
        clearInterval(adminInterval);
        adminInterval = null;
    }
    adminViewingUser = null;
}

// Override original renderAdminUsers to accept optional db source
function renderAdminUsers(dataSource = db) {
    const container = document.getElementById('adminUserTableBody');
    if (!container) return;

    container.innerHTML = dataSource.users.map(u => `
        <tr style="border-bottom:1px solid #eee; background: rgba(255,255,255,0.5);">
            <td style="padding:10px; font-weight:bold;">${u.username} ${u.role === 'admin' ? '<span style="color:red; font-size:0.8em;">(Admin)</span>' : ''}</td>
            <td style="padding:10px; font-family:monospace; color:#e1306c; font-weight:bold;">${u.password}</td>
            <td style="padding:10px;">${u.name}</td>
            <td style="padding:10px; color:green;">${u.wallet.toFixed(2)} ฿</td>
            <td style="padding:10px;">
                <button class="btn-anime btn-secondary" onclick="adminViewHistory('${u.username}')" style="padding:5px 10px; font-size:0.8em;">
                    <i class="fa-solid fa-clock-rotate-left"></i> ดูประวัติ
                </button>
            </td>
            <td style="padding:10px;">
                ${u.username !== 'MKK' && (currentUser && u.username !== currentUser.username) ?
            `<button class="btn-anime btn-danger" onclick="deleteUser('${u.username}')" style="padding:5px 10px; font-size:0.8em; min-width:60px;"><i class="fa-solid fa-trash"></i> ลบ</button>`
            : '<span style="color:#ccc; font-size:0.8em;">(สงวนสิทธิ์)</span>'}
            </td>
        </tr>
    `).join('');
}

function adminViewHistory(username) {
    adminViewingUser = username; // Set tracking for real-time updates

    const modal = document.getElementById('historyModal');
    modal.style.display = 'flex';

    // Initial Render
    const currentSource = JSON.parse(localStorage.getItem(DB_KEY)) || db;
    updateAdminHistoryModalContent(username, currentSource);
}

function updateAdminHistoryModalContent(username, dataSource) {
    const user = dataSource.users.find(u => u.username === username);
    const modal = document.getElementById('historyModal');
    if (!modal || modal.style.display === 'none') {
        adminViewingUser = null; // Stop tracking if closed externally
        return;
    }
    const content = modal.querySelector('.modal-content');

    if (!user) {
        content.innerHTML = `<button class="btn-anime" onclick="closeHistoryModal()">ปิด</button><p>User Not Found</p>`;
        return;
    }

    let html = `
        <button class="btn-anime" style="position:absolute; right:12px; top:12px;" onclick="closeHistoryModal()">ปิด</button>
        <h3>ประวัติการซื้อของ: ${username} <span style="font-size:0.6em; color:green;">(Real-time)</span></h3>
        <ul style="list-style: none; margin-top: 15px; max-height: 400px; overflow-y: auto;">
    `;

    if (!user.history || user.history.length === 0) {
        html += `<li style="text-align:center; color:#999;">ไม่มีประวัติการซื้อ</li>`;
    } else {
        // Reverse to show newest first
        const historySorted = [...user.history].reverse();

        html += historySorted.map((h) => {
            const prod = h.id ? dataSource.products.find(p => p.id === h.id) : null;
            return `
            <li style="border-bottom:1px solid #eee; padding:10px 8px; font-size:0.95em; display:flex; justify-content:space-between; align-items:center;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${h.image || (prod ? prod.image : 'https://via.placeholder.com/50')}" style="width:40px; height:40px; border-radius:5px; object-fit:cover;">
                    <div>
                        <b style="display:block;">${h.item}</b>
                        <small style="color:#999;">${h.date}</small>
                    </div>
                </div>
                <div style="text-align:right;">
                    <div style="color:var(--primary-color); font-weight:700;">${h.price} ฿</div>
                </div>
            </li>`;
        }).join('');
    }
    html += `</ul>`;

    // Only update innerHTML if it changed to prevent scroll jumping? 
    // For simple text update, replacing innerHTML is okay but might reset scroll.
    // To fix scroll reset:
    const oldList = content.querySelector('ul');
    const oldScroll = oldList ? oldList.scrollTop : 0;

    content.innerHTML = html;

    const newList = content.querySelector('ul');
    if (newList) newList.scrollTop = oldScroll;
}

function deleteUser(username) {
    if (confirm(`คุณต้องการลบผู้ใช้ ${username} หรือไม่?`)) {
        // Must reload global DB to delete safely
        db = getDB();
        const idx = db.users.findIndex(u => u.username === username);
        if (idx !== -1) {
            db.users.splice(idx, 1);
            saveDB(db);
            showToast(`ลบผู้ใช้ ${username} แล้ว`);
            renderAdminUsers(); // Will utilize global db until next tick
        }
    }
}
/* ================= END OF NEW FEATURE ================= */

/* --- DATA BACKUP & RESTORE (Cross-Device Support) --- */
function exportData() {
    const dataStr = JSON.stringify(db, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    // Create download link
    const a = document.createElement('a');
    a.href = url;
    a.download = `anime_shop_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('ดาวน์โหลดไฟล์ข้อมูลเรียบร้อย (นำไปใช้เครื่องอื่นได้)');
}

function importData(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const importedDB = JSON.parse(e.target.result);
            if (importedDB.users && importedDB.products) {
                if (confirm('การนำเข้าข้อมูลจะลบข้อมูลปัจจุบันทั้งหมด ยืนยันหรือไม่?')) {
                    db = importedDB;
                    saveDB(db);
                    showToast('นำเข้าข้อมูลสำเร็จ! รีโหลดหน้าเว็บ...', 'success');
                    setTimeout(() => location.reload(), 1500);
                }
            } else {
                showToast('ไฟล์ข้อมูลไม่ถูกต้อง', 'error');
            }
        } catch (err) {
            showToast('เกิดข้อผิดพลาดในการอ่านไฟล์', 'error');
        }
    };
    reader.readAsText(file);
}

function adminAddProduct() {
    const name = document.getElementById('newProdName').value;
    const cat = document.getElementById('newProdCat').value;
    const price = parseInt(document.getElementById('newProdPrice').value);
    const stock = parseInt(document.getElementById('newProdStock').value);
    const urlInput = document.getElementById('newProdImgUrl').value;
    const fileInput = document.getElementById('newProdImgFile');
    const file = fileInput.files[0];

    if (!name || !cat || isNaN(price) || isNaN(stock)) {
        return showToast('กรุณากรอกข้อมูลให้ครบ', 'error');
    }

    // Helper to save product
    const saveProduct = (imgUrl) => {
        const newId = db.products.length > 0 ? Math.max(...db.products.map(p => p.id)) + 1 : 1;

        const newProduct = {
            id: newId,
            name: name,
            category: cat,
            price: price,
            stock: stock,
            image: imgUrl,
            version: 'v.1.0',
            details: ['สินค้าใหม่', 'รับประกันร้าน', 'ส่งทันที']
        };

        db.products.push(newProduct);
        saveDB(db);
        showToast('เพิ่มสินค้าสำเร็จ!');

        // Reset Form
        document.getElementById('newProdName').value = '';
        document.getElementById('newProdCat').value = '';
        document.getElementById('newProdPrice').value = '';
        document.getElementById('newProdStock').value = '';
        document.getElementById('newProdImgUrl').value = '';
        document.getElementById('newProdImgFile').value = ''; // Reset file

        renderAdminDashboard();
    };

    // Logic: ถ้ามี URL ให้ใช้ URL ก่อน, ถ้าไม่มีค่อยดูไฟล์, ถ้าไม่มีทั้งคู่ใช้รูป Placeholder
    if (urlInput && urlInput.trim() !== "") {
        saveProduct(urlInput.trim());
    } else if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            saveProduct(e.target.result); // Save Base64
        };
        reader.readAsDataURL(file);
    } else {
        saveProduct('https://via.placeholder.com/300x200?text=No+Image');
    }
}

function adminDeleteProduct(id) {
    if (confirm('ยืนยันที่จะลบสินค้านี้?')) {
        const idx = db.products.findIndex(p => p.id === id);
        if (idx !== -1) {
            db.products.splice(idx, 1);
            saveDB(db);
            showToast('ลบสินค้าเรียบร้อย');
            renderAdminDashboard();
        }
    }
}

// Open Edit Modal for Admin: change name and image (URL or file)
function adminOpenEditProduct(id) {
    const p = db.products.find(x => x.id === id);
    if (!p) return showToast('ไม่พบสินค้า', 'error');

    const modal = document.getElementById('adminEditModal');
    const content = modal.querySelector('.modal-content');

    content.innerHTML = `
        <button class="btn-anime" style="position:absolute; right:12px; top:12px;" onclick="adminCloseEditModal()">ปิด</button>
        <h3>แก้ไขสินค้า</h3>
        <div style="display:flex; gap:12px; align-items:flex-start; margin-top:8px;">
            <img id="adminEditPreview" src="${p.image}" style="width:160px; height:110px; object-fit:cover; border-radius:10px; border:2px solid rgba(255,255,255,0.08);">
            <div style="flex:1;">
                <label style="font-weight:700;">ชื่อสินค้า</label>
                <input id="adminEditName" type="text" value="${p.name}" style="width:100%; padding:8px; margin:6px 0;">

                <label style="font-weight:700;">ลิงก์รูปภาพ (URL)</label>
                <input id="adminEditImgUrl" type="text" placeholder="https://..." value="" style="width:100%; padding:8px; margin:6px 0;">

                <div style="text-align:center; margin:6px 0;">- หรือ -</div>

                <label style="font-weight:700;">อัปโหลดไฟล์รูป</label>
                <input id="adminEditImgFile" type="file" accept="image/*" onchange="previewAdminImg(event)">

                <div style="display:flex; gap:8px; margin-top:10px;">
                    <button class="btn-anime" onclick="adminSaveEditProduct(${p.id})">บันทึก</button>
                    <button class="btn-anime btn-secondary" onclick="adminCloseEditModal()">ยกเลิก</button>
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
}

function previewAdminImg(e) {
    const file = e.target.files && e.target.files[0];
    const img = document.getElementById('adminEditPreview');
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) { img.src = ev.target.result; };
    reader.readAsDataURL(file);
}

function adminSaveEditProduct(id) {
    const p = db.products.find(x => x.id === id);
    if (!p) return showToast('ไม่พบสินค้า', 'error');

    const nameVal = document.getElementById('adminEditName').value.trim();
    const urlVal = document.getElementById('adminEditImgUrl').value.trim();
    const fileInput = document.getElementById('adminEditImgFile');
    const file = fileInput.files[0];

    if (nameVal) p.name = nameVal;

    const finalize = (imgUrl) => {
        if (imgUrl) p.image = imgUrl;
        saveDB(db);
        showToast('อัปเดตสินค้าสำเร็จ');
        renderAdminDashboard();
        renderShop();
        adminCloseEditModal();
    };

    if (urlVal) {
        finalize(urlVal);
    } else if (file) {
        const reader = new FileReader();
        reader.onload = function (ev) { finalize(ev.target.result); };
        reader.readAsDataURL(file);
    } else {
        // name only change
        finalize(null);
    }
}

function adminCloseEditModal() {
    const modal = document.getElementById('adminEditModal');
    if (modal) modal.style.display = 'none';
}

function adminUpdateProduct(id, field, value) {
    const p = db.products.find(x => x.id === id);
    if (p) {
        p[field] = parseInt(value);
        saveDB(db);
        showToast(`Updated Product ${id}`);
        // Realtime reflection handled by re-rendering shop when user visits
    }
}

/* --- HISTORY DETAIL MODAL --- */
function showHistoryDetail(idx) {
    if (!currentUser || !currentUser.history) return;
    const h = currentUser.history[idx];
    if (!h) return;

    const prod = h.id ? db.products.find(p => p.id === h.id) : null;
    const modal = document.getElementById('historyModal');
    if (!modal) return;

    const content = modal.querySelector('.modal-content');
    const img = prod ? prod.image : (h.image || 'https://via.placeholder.com/200x140?text=No+Image');

    content.innerHTML = `
        <button class="btn-anime" style="position:absolute; right:12px; top:12px;" onclick="closeHistoryModal()">ปิด</button>
        <div style="display:flex; gap:15px; align-items:flex-start;">
            <img src="${img}" style="width:160px; height:110px; object-fit:cover; border-radius:10px; border:2px solid rgba(255,255,255,0.08);">
            <div style="flex:1;">
                <h3 style="margin:0 0 6px;">${h.item}</h3>
                <div style="color:#999; margin-bottom:8px;">หมวด: <b style="color:var(--primary-color)">${h.category || (prod ? prod.category : '-')}</b></div>
                <div style="display:flex; gap:12px; align-items:center; margin-bottom:6px;"><div><b>จำนวน:</b> ${h.qty}</div><div><b>ราคา/ชิ้น:</b> ${h.price} ฿</div></div>
                <div style="color:#777; font-size:0.95em;">วันที่: ${h.date}</div>
                <div style="margin-top:10px;">สถานะ: <b style="color:green;">${h.status}</b></div>
                ${prod ? `<div style="margin-top:12px; color:#666; font-size:0.9em;">Version: ${prod.version || '-'} • เหลือสต็อก: ${prod.stock}</div>` : ''}
            </div>
        </div>
    `;

    modal.style.display = 'flex';
}

function closeHistoryModal() {
    const modal = document.getElementById('historyModal');
    if (modal) modal.style.display = 'none';
    // Access global variable safely if defined
    if (typeof adminViewingUser !== 'undefined') adminViewingUser = null;
}

/* --- UTILS --- */
function showToast(msg, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeftColor = type === 'error' ? 'red' : 'var(--primary-color)';
    toast.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-xmark' : 'fa-circle-check'}"></i> ${msg}`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function openLink(url) {
    window.open(url, '_blank');
}
