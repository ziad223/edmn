// ============================================================
// IDAMN - WALLET.JS
// إدارة المحفظة: الرصيد، الإضافة، السحب، التحويل
// ============================================================

let balanceHidden = false;

// ============================================================
// UPDATE BALANCE DISPLAY
// ============================================================
function updateBalanceDisplay() {
    const balance = DB.getBalance();
    const totalEl = document.getElementById('totalBalance');
    const availEl = document.getElementById('availBalance');
    const pendEl = document.getElementById('pendBalance');
    const escrowEl = document.getElementById('escrowAmount');

    if (balanceHidden) {
        totalEl.textContent = '••••';
        availEl.textContent = '••••';
        pendEl.textContent = '••••';
        if (escrowEl) escrowEl.textContent = '••••';
    } else {
        totalEl.textContent = balance.toLocaleString() + ' ر.س';
        availEl.textContent = Math.round(balance * 0.66).toLocaleString() + ' ر.س';
        pendEl.textContent = Math.round(balance * 0.34).toLocaleString() + ' ر.س';
        if (escrowEl) escrowEl.textContent = Math.round(balance * 0.34).toLocaleString() + ' ر.س';
    }
}

// ============================================================
// TOGGLE BALANCE HIDE/SHOW
// ============================================================
function toggleBalance() {
    balanceHidden = !balanceHidden;
    const eye = document.getElementById('balanceEye');
    if (balanceHidden) {
        eye.className = 'fa-regular fa-eye-slash';
    } else {
        eye.className = 'fa-regular fa-eye';
    }
    updateBalanceDisplay();
}

// ============================================================
// ADD BALANCE
// ============================================================
function addBalance(e) {
    e.preventDefault();
    const input = document.getElementById('addAmount');
    const amount = parseFloat(input.value);

    if (!amount || amount <= 0) {
        showToast('❌ الرجاء إدخال مبلغ صحيح', 'error');
        return;
    }

    const balance = DB.getBalance();
    DB.setBalance(balance + amount);

    // تسجيل العملية
    const history = DB.getWalletHistory();
    history.unshift({
        type: 'إضافة رصيد',
        amount: amount,
        date: new Date().toLocaleString('ar-EG'),
        id: Date.now()
    });
    DB.setWalletHistory(history);

    updateBalanceDisplay();
    renderWalletHistory();
    input.value = '';
    showToast(`✅ تم إضافة ${amount} ر.س بنجاح`, 'success');
}

// ============================================================
// WITHDRAW BALANCE
// ============================================================
function withdrawBalance(e) {
    e.preventDefault();
    const input = document.getElementById('withdrawAmount');
    const amount = parseFloat(input.value);

    if (!amount || amount <= 0) {
        showToast('❌ الرجاء إدخال مبلغ صحيح', 'error');
        return;
    }

    const balance = DB.getBalance();
    if (amount > balance) {
        showToast('❌ الرصيد غير كافٍ', 'error');
        return;
    }

    DB.setBalance(balance - amount);

    // تسجيل العملية
    const history = DB.getWalletHistory();
    history.unshift({
        type: 'سحب رصيد',
        amount: amount,
        date: new Date().toLocaleString('ar-EG'),
        id: Date.now()
    });
    DB.setWalletHistory(history);

    updateBalanceDisplay();
    renderWalletHistory();
    input.value = '';
    showToast(`✅ تم سحب ${amount} ر.س بنجاح`, 'success');
}

// ============================================================
// RENDER WALLET HISTORY
// ============================================================
function renderWalletHistory() {
    const container = document.getElementById('walletHistory');
    const history = DB.getWalletHistory();

    if (!history || history.length === 0) {
        container.innerHTML = `
            <div class="activity-item">
                <p class="text-gray-400 text-center w-full py-4">لا توجد عمليات بعد</p>
            </div>
        `;
        return;
    }

    container.innerHTML = history.slice(0, 10).map(item => {
        const isPositive = item.type.includes('إضافة') || item.type === 'ترحيب';
        const isNegative = item.type.includes('سحب');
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
                        <div class="activity-sub">${item.date} ${item.note || ''}</div>
                    </div>
                </div>
                <div class="activity-amount ${amountClass}">${sign}${item.amount} ر.س</div>
            </div>
        `;
    }).join('');
}

// ============================================================
// EXPOSE FUNCTIONS
// ============================================================
window.toggleBalance = toggleBalance;
window.addBalance = addBalance;
window.withdrawBalance = withdrawBalance;
window.renderWalletHistory = renderWalletHistory;
window.updateBalanceDisplay = updateBalanceDisplay;