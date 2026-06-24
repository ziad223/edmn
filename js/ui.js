// ============================================================
// IDAMN - UI.JS
// مكونات واجهة المستخدم: البطاقات، المتجر، المزيد، الخدمات
// ============================================================

// ============================================================
// RENDER CARDS
// ============================================================
function renderCards() {
    const container = document.getElementById('cardsGrid');
    if (!container) return;

    container.innerHTML = `
        <div class="card-item brand">
            <div class="card-header">
                <div>
                    <div class="card-type">بطاقة إضمن</div>
                    <div class="card-number">•••• 4582</div>
                </div>
                <i class="fa-regular fa-credit-card text-2xl opacity-70"></i>
            </div>
            <div class="card-details">
                <div><div class="card-label">الرصيد</div><div class="card-value">${DB.getBalance().toLocaleString()} ر.س</div></div>
                <div><div class="card-label">الحالة</div><span class="status-badge success" style="background:rgba(255,255,255,0.2);color:white;">نشطة</span></div>
            </div>
            <div class="card-actions">
                <button class="card-btn" onclick="showToast('❄️ تم تجميد البطاقة')"><i class="fa-regular fa-snowflake"></i> تجميد</button>
                <button class="card-btn" onclick="showToast('⚙️ تم فتح لوحة التحكم')"><i class="fa-regular fa-pen-to-square"></i> تحكم</button>
            </div>
        </div>
        <div class="card-item indigo">
            <div class="card-header">
                <div>
                    <div class="card-type">بطاقة افتراضية</div>
                    <div class="card-number">•••• 7890</div>
                </div>
                <i class="fa-brands fa-apple text-2xl opacity-70"></i>
            </div>
            <div class="card-details">
                <div><div class="card-label">الرصيد</div><div class="card-value">3,450 ر.س</div></div>
                <div><div class="card-label">الحالة</div><span class="status-badge success" style="background:rgba(255,255,255,0.2);color:white;">نشطة</span></div>
            </div>
            <div class="card-actions">
                <button class="card-btn" onclick="showToast('❄️ تم تجميد البطاقة')"><i class="fa-regular fa-snowflake"></i> تجميد</button>
                <button class="card-btn" onclick="showToast('🍎 تمت إضافة البطاقة إلى Apple Wallet')"><i class="fa-brands fa-apple"></i> Apple Wallet</button>
            </div>
        </div>
    `;
}

// ============================================================
// RENDER PRODUCTS
// ============================================================
function renderProducts(filter = 'all') {
    const container = document.getElementById('productsGrid');
    if (!container) return;

    const products = DB.getProducts();
    const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);

    container.innerHTML = filtered.map(product => `
        <div class="product-card ${product.featured ? 'featured' : ''}" onclick="buyProduct('${product.name}', ${product.price})">
            <div class="product-image"><i class="${product.icon}"></i></div>
            <div class="product-name">${product.name}</div>
            <div class="product-price">${product.price} ر.س</div>
            <button class="product-btn" onclick="event.stopPropagation(); buyProduct('${product.name}', ${product.price})">شراء</button>
        </div>
    `).join('');

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="stat-card col-span-full text-center py-8">
                <p class="text-gray-400">لا توجد منتجات في هذا التصنيف</p>
            </div>
        `;
    }
}

// ============================================================
// BUY PRODUCT
// ============================================================
function buyProduct(name, price) {
    const balance = DB.getBalance();

    if (balance < price) {
        showToast(`❌ الرصيد غير كافٍ. تحتاج ${price} ر.س`, 'error');
        return;
    }

    DB.setBalance(balance - price);

    // تسجيل في سجل المحفظة
    const history = DB.getWalletHistory();
    history.unshift({
        type: `شراء ${name}`,
        amount: price,
        date: new Date().toLocaleString('ar-EG'),
        id: Date.now()
    });
    DB.setWalletHistory(history);

    updateBalanceDisplay();
    showToast(`✅ تم شراء ${name} بنجاح`, 'success');
}

// ============================================================
// RENDER MORE ITEMS
// ============================================================
function renderMoreItems() {
    const container = document.getElementById('moreGrid');
    if (!container) return;

    const items = [
        { icon: 'fa-regular fa-user', label: 'الملف الشخصي' },
        { icon: 'fa-regular fa-address-card', label: 'تفاصيل الحساب' },
        { icon: 'fa-solid fa-lock', label: 'الخصوصية والأمان' },
        { icon: 'fa-regular fa-bell', label: 'الإشعارات' },
        { icon: 'fa-solid fa-language', label: 'اللغة' },
        { icon: 'fa-regular fa-circle-info', label: 'من نحن' },
        { icon: 'fa-regular fa-share-from-square', label: 'حسابات التواصل' },
        { icon: 'fa-regular fa-envelope', label: 'تواصل معنا' },
        { icon: 'fa-regular fa-moon', label: 'الوضع الليلي' },
        { icon: 'fa-regular fa-circle-question', label: 'مركز الدعم' },
        { icon: 'fa-regular fa-file-lines', label: 'الشروط والأحكام' },
    ];

    container.innerHTML = items.map(item => `
        <div class="more-item" onclick="showToast('⚙️ ${item.label}: قيد التطوير')">
            <i class="${item.icon}"></i>
            <span class="more-label">${item.label}</span>
        </div>
    `).join('');

    // إضافة زر تسجيل الخروج
    container.innerHTML += `
        <div class="more-item text-red-500" onclick="logout()">
            <i class="fa-regular fa-arrow-right-from-bracket"></i>
            <span class="more-label">تسجيل الخروج</span>
        </div>
    `;
}

// ============================================================
// RENDER SERVICES
// ============================================================
function renderServices() {
    const container = document.getElementById('servicesGrid');
    if (!container) return;

    const services = [
        { icon: 'fa-regular fa-heart', name: 'قطة' },
        { icon: 'fa-regular fa-gift', name: 'إرسال هدية' },
        { icon: 'fa-regular fa-rectangle-list', name: 'إدارة الاشتراكات' },
        { icon: 'fa-solid fa-users', name: 'رواتب العمالة' },
        { icon: 'fa-solid fa-chart-simple', name: 'تحليل المبيعات' },
        { icon: 'fa-regular fa-handshake', name: 'مركز المنازعات' }
    ];

    container.innerHTML = services.map(service => `
        <div class="service-item" onclick="handleServiceClick('${service.name}')">
            <div class="icon-wrap"><i class="${service.icon}"></i></div>
            <div class="service-name">${service.name}</div>
        </div>
    `).join('');
}

// ============================================================
// HANDLE SERVICE CLICK
// ============================================================
function handleServiceClick(name) {
    if (name === 'مركز المنازعات') {
        navigateTo('dispute');
    } else {
        showToast(`📋 ${name}: خدمة قيد التطوير`, 'info');
    }
}

// ============================================================
// RENDER ONGOING ACTIVITIES
// ============================================================
function renderOngoingActivities() {
    const container = document.getElementById('ongoingActivities');
    if (!container) return;

    const activities = [
        { icon: 'fa-solid fa-truck', iconClass: 'amber', title: 'طلب #1023', sub: 'بانتظار الشحن', status: 'warning', statusLabel: 'معلق' },
        { icon: 'fa-regular fa-clock', iconClass: 'blue', title: 'طلب #1045', sub: 'بانتظار التأكيد', status: 'info', statusLabel: 'قيد الانتظار' },
        { icon: 'fa-regular fa-handshake', iconClass: 'red', title: 'نزاع #56', sub: 'يحتاج إجراء', status: 'danger', statusLabel: 'نزاع' }
    ];

    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-left">
                <div class="activity-icon ${activity.iconClass}"><i class="${activity.icon}"></i></div>
                <div class="activity-info">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-sub">${activity.sub}</div>
                </div>
            </div>
            <span class="status-badge ${activity.status}">${activity.statusLabel}</span>
        </div>
    `).join('');
}

// ============================================================
// RENDER RECENT ACTIVITIES
// ============================================================
function renderRecentActivities() {
    const container = document.getElementById('recentActivities');
    if (!container) return;

    const history = DB.getWalletHistory();

    if (!history || history.length === 0) {
        container.innerHTML = `
            <div class="activity-item">
                <p class="text-gray-400 text-center w-full py-2">لا توجد عمليات حديثة</p>
            </div>
        `;
        return;
    }

    const recent = history.slice(0, 3);
    container.innerHTML = recent.map(item => {
        const isPositive = item.type.includes('إضافة') || item.type === 'ترحيب';
        const isNegative = item.type.includes('سحب') || item.type.includes('شراء');
        const amountClass = isPositive ? 'positive' : isNegative ? 'negative' : 'amber';
        const sign = isPositive ? '+' : isNegative ? '-' : '';

        let iconClass = 'activity-icon green';
        let icon = 'fa-solid fa-arrow-down';
        if (isNegative) {
            iconClass = 'activity-icon red';
            icon = 'fa-solid fa-arrow-up';
        } else if (item.type === 'ترحيب') {
            iconClass = 'activity-icon purple';
            icon = 'fa-regular fa-handshake';
        } else {
            iconClass = 'activity-icon green';
            icon = 'fa-solid fa-arrow-down';
        }

        return `
            <div class="activity-item">
                <div class="activity-left">
                    <div class="${iconClass}"><i class="${icon}"></i></div>
                    <div class="activity-info">
                        <div class="activity-title">${item.type}</div>
                        <div class="activity-sub">${item.date}</div>
                    </div>
                </div>
                <div class="activity-amount ${amountClass}">${sign}${item.amount} ر.س</div>
            </div>
        `;
    }).join('');
}

// ============================================================
// RENDER CARD TRANSACTIONS
// ============================================================
function renderCardTransactions() {
    const container = document.getElementById('cardTransactions');
    if (!container) return;

    const transactions = [
        { desc: 'مشتريات أونلاين', amount: -120 },
        { desc: 'سحب من ATM', amount: -500 },
        { desc: 'تحويل وارد', amount: 1000 }
    ];

    container.innerHTML = transactions.map(t => `
        <div class="activity-item">
            <div class="activity-left">
                <div class="activity-icon ${t.amount > 0 ? 'green' : 'red'}">
                    <i class="${t.amount > 0 ? 'fa-solid fa-arrow-down' : 'fa-solid fa-arrow-up'}"></i>
                </div>
                <div class="activity-info">
                    <div class="activity-title">${t.desc}</div>
                </div>
            </div>
            <div class="activity-amount ${t.amount > 0 ? 'positive' : 'negative'}">${t.amount > 0 ? '+' : ''}${t.amount} ر.س</div>
        </div>
    `).join('');
}

// ============================================================
// RENDER DISPUTES
// ============================================================
function renderDisputes() {
    const container = document.getElementById('disputesList');
    if (!container) return;

    const disputes = DB.getDisputes();

    if (!disputes || disputes.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8">
                <p class="text-gray-400">لا توجد نزاعات</p>
            </div>
        `;
        return;
    }

    container.innerHTML = disputes.map(dispute => {
        const isOpen = dispute.status === 'open';
        return `
            <div class="dispute-item ${isOpen ? 'danger' : 'warning'}">
                <div class="dispute-header">
                    <span class="dispute-id">${dispute.id} - ${dispute.partner}</span>
                    <span class="status-badge ${isOpen ? 'danger' : 'warning'}">${isOpen ? 'مفتوح' : 'بانتظار الرد'}</span>
                </div>
                <div class="dispute-reason">سبب: ${dispute.reason}</div>
                <button class="dispute-action" onclick="handleDisputeAction('${dispute.id}')">
                    ${isOpen ? 'متابعة النزاع →' : 'رفع أدلة →'}
                </button>
            </div>
        `;
    }).join('');
}

// ============================================================
// HANDLE DISPUTE ACTION
// ============================================================
function handleDisputeAction(disputeId) {
    showToast(`⚖️ جاري فتح تفاصيل النزاع ${disputeId}`, 'info');
}

// ============================================================
// CREATE DISPUTE
// ============================================================
function createDispute() {
    const disputes = DB.getDisputes();
    const newDispute = {
        id: '#' + String(Date.now()).slice(-4),
        partner: 'طرف آخر',
        reason: 'وصف النزاع...',
        status: 'open',
        date: new Date().toLocaleString('ar-EG')
    };

    disputes.unshift(newDispute);
    DB.setDisputes(disputes);
    renderDisputes();
    showToast(`⚖️ تم فتح نزاع جديد ${newDispute.id}`, 'success');
}

// ============================================================
// UPDATE HOME SCREEN
// ============================================================
function updateHomeScreen() {
    updateBalanceDisplay();
    renderOngoingActivities();
    renderRecentActivities();
    renderServices();
}

// ============================================================
// STORE FILTER
// ============================================================
function filterStore(btn) {
    const parent = btn.closest('.screen-section') || document.getElementById('screen-store');
    parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter || 'all';
    renderProducts(filter);
}

// ============================================================
// ONBOARDING
// ============================================================
let currentSlide = 0;

function renderOnboardingDots() {
    const container = document.getElementById('onboardingDots');
    if (!container) return;

    const total = document.querySelectorAll('.onboarding-slide').length;
    container.innerHTML = Array.from({ length: total }, (_, i) => `
        <span class="onboarding-dot ${i === currentSlide ? 'active' : ''}"></span>
    `).join('');
}

function showSlide(index) {
    const slides = document.querySelectorAll('.onboarding-slide');
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    currentSlide = index;
    renderOnboardingDots();
}

function nextOnboarding() {
    const slides = document.querySelectorAll('.onboarding-slide');
    if (currentSlide < slides.length - 1) {
        showSlide(currentSlide + 1);
    } else {
        showToast('🎉 تم الانتهاء من التعريف', 'success');
    }
}

function prevOnboarding() {
    if (currentSlide > 0) showSlide(currentSlide - 1);
}

// ============================================================
// EXPOSE FUNCTIONS
// ============================================================
window.renderCards = renderCards;
window.renderProducts = renderProducts;
window.renderMoreItems = renderMoreItems;
window.renderServices = renderServices;
window.renderOngoingActivities = renderOngoingActivities;
window.renderRecentActivities = renderRecentActivities;
window.renderCardTransactions = renderCardTransactions;
window.renderDisputes = renderDisputes;
window.updateHomeScreen = updateHomeScreen;
window.filterStore = filterStore;
window.createDispute = createDispute;
window.handleDisputeAction = handleDisputeAction;
window.buyProduct = buyProduct;
window.handleServiceClick = handleServiceClick;
window.showSlide = showSlide;
window.nextOnboarding = nextOnboarding;
window.prevOnboarding = prevOnboarding;
window.renderOnboardingDots = renderOnboardingDots;

// ============================================================
// INIT UI
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    // تم إعداد جميع الدوال
    // سيتم استدعاء initApp من app.js بعد التحقق من المصادقة
});