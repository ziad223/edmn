// ============================================================
// IDAMN - INVOICES.JS
// إدارة الفواتير: إنشاء، عرض، حفظ
// ============================================================

// ============================================================
// CREATE INVOICE
// ============================================================
function createInvoice(e) {
    e.preventDefault();

    const recipient = document.getElementById('invoiceRecipient').value.trim();
    const amount = parseFloat(document.getElementById('invoiceAmount').value);
    const desc = document.getElementById('invoiceDesc').value.trim();

    if (!recipient || !amount) {
        showToast('❌ الرجاء ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    const invoices = DB.getInvoices();
    const invoice = {
        id: 'INV-' + String(Date.now()).slice(-6),
        recipient: recipient,
        amount: amount,
        desc: desc || 'بدون وصف',
        date: new Date().toLocaleString('ar-EG'),
        status: 'قيد الانتظار'
    };

    invoices.unshift(invoice);
    DB.setInvoices(invoices);

    // تسجيل في سجل المحفظة
    const history = DB.getWalletHistory();
    history.unshift({
        type: 'فاتورة صادرة',
        amount: amount,
        date: new Date().toLocaleString('ar-EG'),
        id: Date.now(),
        note: `لـ ${recipient}`
    });
    DB.setWalletHistory(history);

    // إعادة تعيين النموذج
    document.getElementById('invoiceForm').reset();
    renderInvoices();

    showToast(`✅ تم إصدار الفاتورة ${invoice.id} بنجاح`, 'success');
}

// ============================================================
// RENDER INVOICES
// ============================================================
function renderInvoices() {
    const container = document.getElementById('invoicesContainer');
    const invoices = DB.getInvoices();

    if (!invoices || invoices.length === 0) {
        container.innerHTML = `
            <div class="activity-item">
                <p class="text-gray-400 text-center w-full py-4">لا توجد فواتير</p>
            </div>
        `;
        return;
    }

    container.innerHTML = invoices.slice(0, 10).map(inv => {
        const statusClass = inv.status === 'قيد الانتظار' ? 'warning' : 'success';
        return `
            <div class="activity-item">
                <div class="activity-left">
                    <div class="activity-icon purple"><i class="fa-regular fa-file-lines"></i></div>
                    <div class="activity-info">
                        <div class="activity-title">${inv.id}</div>
                        <div class="activity-sub">${inv.recipient} • ${inv.desc}</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:12px;">
                    <span class="activity-amount">${inv.amount} ر.س</span>
                    <span class="status-badge ${statusClass}">${inv.status}</span>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================================
// EXPOSE FUNCTIONS
// ============================================================
window.createInvoice = createInvoice;
window.renderInvoices = renderInvoices;