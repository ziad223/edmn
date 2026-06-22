// ============================================================
// IDAMN - APP.JS
// التطبيق الرئيسي - إدارة الحالة والتنقل
// ============================================================

// ============================================================
// DATA STORE (LocalStorage)
// ============================================================
const DB = {
    get(key, defaultValue) {
        try {
            const data = localStorage.getItem('idamn_' + key);
            return data ? JSON.parse(data) : defaultValue;
        } catch {
            return defaultValue;
        }
    },
    set(key, value) {
        localStorage.setItem('idamn_' + key, JSON.stringify(value));
    },
    getUsers() {
        return this.get('users', []);
    },
    setUsers(users) {
        this.set('users', users);
    },
    getCurrentUser() {
        return this.get('currentUser', null);
    },
    setCurrentUser(user) {
        this.set('currentUser', user);
    },
    getInvoices() {
        return this.get('invoices', []);
    },
    setInvoices(invoices) {
        this.set('invoices', invoices);
    },
    getWalletHistory() {
        return this.get('walletHistory', []);
    },
    setWalletHistory(history) {
        this.set('walletHistory', history);
    },
    getBalance() {
        return this.get('balance', 12450);
    },
    setBalance(balance) {
        this.set('balance', balance);
    },
    getOrders() {
        return this.get('orders', []);
    },
    setOrders(orders) {
        this.set('orders', orders);
    },
    getDisputes() {
        return this.get('disputes', []);
    },
    setDisputes(disputes) {
        this.set('disputes', disputes);
    },
    getProducts() {
        return this.get('products', []);
    },
    setProducts(products) {
        this.set('products', products);
    },
    getCardTransactions() {
        return this.get('cardTransactions', []);
    },
    setCardTransactions(transactions) {
        this.set('cardTransactions', transactions);
    }
};

// ============================================================
// NAVIGATION SYSTEM
// ============================================================
const screenMap = {
    home: 'الرئيسية',
    orders: 'الطلبات',
    cards: 'البطاقات',
    store: 'المتجر',
    more: 'المزيد',
    onboarding: 'التعريف',
    invoice: 'الفواتير',
    wallet: 'المحفظة',
    dispute: 'النزاعات'
};

let currentScreen = 'home';

function navigateTo(screen) {
    if (!checkAuth()) return;

    // تحديث القائمة الجانبية
    document.querySelectorAll('.sidebar-item[data-screen]').forEach(el => el.classList.remove('active'));
    const targetItem = document.querySelector(`.sidebar-item[data-screen="${screen}"]`);
    if (targetItem) targetItem.classList.add('active');

    // عرض الشاشة المطلوبة
    document.querySelectorAll('.screen-section').forEach(el => el.classList.remove('active'));
    const targetScreen = document.getElementById('screen-' + screen);
    if (targetScreen) {
        targetScreen.classList.add('active');
        currentScreen = screen;
    }

    // تحديث عنوان الصفحة
    document.getElementById('pageTitle').textContent = screenMap[screen] || screen;

    // إغلاق القائمة الجانبية على الموبايل
    closeSidebar();

    // التمرير للأعلى
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // تحديث البيانات حسب الشاشة
    if (screen === 'wallet') renderWalletHistory();
    if (screen === 'invoice') renderInvoices();
    if (screen === 'orders') renderOrders();
    if (screen === 'home') updateHomeScreen();
}

// ============================================================
// SIDEBAR
// ============================================================
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('overlay').classList.toggle('show');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
}

// ============================================================
// TOAST
// ============================================================
let toastTimeout;

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.background = type === 'error' ? '#dc2626' : type === 'success' ? '#059669' : '#1f2937';
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================================
// AUTH CHECK
// ============================================================
function checkAuth() {
    const user = DB.getCurrentUser();
    if (user) {
        document.getElementById('authContainer').classList.add('hidden');
        document.getElementById('userNameDisplay').textContent = `مرحباً، ${user.name}`;
        return true;
    }
    document.getElementById('authContainer').classList.remove('hidden');
    return false;
}

// ============================================================
// SPLASH SCREEN
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        document.getElementById('splashScreen').classList.add('hidden');
        if (checkAuth()) {
            initApp();
        }
    }, 1500);
});

// ============================================================
// SIDEBAR NAVIGATION CLICKS
// ============================================================
document.querySelectorAll('.sidebar-item[data-screen]').forEach(item => {
    item.addEventListener('click', function() {
        const screen = this.dataset.screen;
        navigateTo(screen);
    });
});

// ============================================================
// KEYBOARD SHORTCUTS
// ============================================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSidebar();
});

// ============================================================
// INIT APP
// ============================================================
function initApp() {
    // تهيئة البيانات الافتراضية إذا لم تكن موجودة
    if (DB.getOrders().length === 0) {
        DB.setOrders(getDefaultOrders());
    }

    if (DB.getProducts().length === 0) {
        DB.setProducts(getDefaultProducts());
    }

    if (DB.getDisputes().length === 0) {
        DB.setDisputes(getDefaultDisputes());
    }

    // تحديث الواجهة
    updateHomeScreen();
    renderOrders();
    renderInvoices();
    renderWalletHistory();
    renderProducts();
    renderCards();
    renderMoreItems();
    renderDisputes();
    renderOngoingActivities();
    renderRecentActivities();
    renderServices();
    renderOrderTimeline();
    renderCardTransactions();
}

// ============================================================
// DEFAULT DATA
// ============================================================
function getDefaultOrders() {
    return [
        { id: '#1023', partner: 'أحمد محمد', amount: 1200, status: 'escrow', type: 'منتج رقمي', date: '12/06/2026' },
        { id: '#1045', partner: 'نورا سعيد', amount: 2500, status: 'progress', type: 'خدمة تصميم', date: '11/06/2026' },
        { id: '#1089', partner: 'خالد العتيبي', amount: 850, status: 'completed', type: 'منتج مادي', date: '10/06/2026' },
        { id: '#1056', partner: 'منى الدوسري', amount: 3000, status: 'dispute', type: 'خدمة استشارية', date: '09/06/2026' },
        { id: '#1099', partner: 'سارة الحمادي', amount: 99, status: 'pending', type: 'اشتراك شهري', date: '13/06/2026' }
    ];
}

function getDefaultProducts() {
    return [
        { id: 1, name: 'بطاقة شحن STC', price: 50, category: 'recharge', icon: 'fa-solid fa-sim-card' },
        { id: 2, name: 'بطاقة PS Plus', price: 120, category: 'games', icon: 'fa-solid fa-gamepad' },
        { id: 3, name: 'قسيمة توصيل', price: 25, category: 'vouchers', icon: 'fa-solid fa-ticket' },
        { id: 4, name: 'عرض خاص - خصم 20%', price: 99, category: 'offers', icon: 'fa-solid fa-star', featured: true }
    ];
}

function getDefaultDisputes() {
    return [
        { id: '#56', partner: 'منى الدوسري', reason: 'لم يتم تسليم الخدمة', status: 'open', date: '08/06/2026' },
        { id: '#58', partner: 'سامي الحربي', reason: 'منتج تالف', status: 'pending', date: '07/06/2026' }
    ];
}

// ============================================================
// EXPOSE FUNCTIONS TO GLOBAL SCOPE
// ============================================================
window.navigateTo = navigateTo;
window.toggleSidebar = toggleSidebar;
window.closeSidebar = closeSidebar;
window.showToast = showToast;
window.checkAuth = checkAuth;
window.DB = DB;