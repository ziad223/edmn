// ============================================================
// IDAMN - ORDERS.JS
// إدارة الطلبات: عرض، تصفية، تفاصيل
// ============================================================

// ============================================================
// RENDER ORDERS
// ============================================================
function renderOrders(filter = 'all') {
    const container = document.getElementById('ordersList');
    const orders = DB.getOrders();

    if (!orders || orders.length === 0) {
        container.innerHTML = `
            <div class="stat-card text-center py-8">
                <p class="text-gray-400">لا توجد طلبات</p>
            </div>
        `;
        return;
    }

    const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="stat-card text-center py-8">
                <p class="text-gray-400">لا توجد طلبات بهذه الحالة</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(order => {
        const statusMap = {
            pending: { label: 'بانتظار الدفع', class: 'primary' },
            escrow: { label: 'معلق', class: 'warning' },
            progress: { label: 'قيد التنفيذ', class: 'info' },
            completed: { label: 'مكتمل', class: 'success' },
            dispute: { label: 'نزاع', class: 'danger' }
        };

        const status = statusMap[order.status] || statusMap.pending;
        const isDispute = order.status === 'dispute';

        return `
            <div class="order-card ${isDispute ? 'dispute' : ''}" onclick="showOrderDetails('${order.id}')">
                <div>
                    <div class="order-id">${order.id} - ${order.partner}</div>
                    <div class="order-meta">${order.type} • ${order.date}</div>
                </div>
                <div style="display:flex;align-items:center;gap:16px;">
                    <span class="order-amount">${order.amount} ر.س</span>
                    <span class="status-badge ${status.class}">${status.label}</span>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================================
// FILTER ORDERS
// ============================================================
function filterOrders(btn, filter) {
    const parent = btn.closest('.screen-section') || document.getElementById('screen-orders');
    parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderOrders(filter);
}

// ============================================================
// SHOW ORDER DETAILS
// ============================================================
function showOrderDetails(orderId) {
    const orders = DB.getOrders();
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        showToast('❌ الطلب غير موجود', 'error');
        return;
    }

    // تحديث تفاصيل الطلب
    const detailsContainer = document.getElementById('orderDetails');
    const statusMap = {
        pending: { label: 'بانتظار الدفع', class: 'primary' },
        escrow: { label: 'مبلغ معلق', class: 'warning' },
        progress: { label: 'قيد التنفيذ', class: 'info' },
        completed: { label: 'مكتمل', class: 'success' },
        dispute: { label: 'نزاع', class: 'danger' }
    };

    const status = statusMap[order.status] || statusMap.pending;

    detailsContainer.innerHTML = `
        <h4 class="font-bold text-gray-800 mb-4">تفاصيل الطلب ${order.id}</h4>
        <div class="order-details-grid">
            <div>
                <p class="text-sm text-gray-500">الحالة الحالية</p>
                <p class="font-semibold text-${status.class === 'warning' ? 'amber' : status.class === 'danger' ? 'red' : 'blue'}-600">
                    ${status.label}
                </p>
                <div class="order-info">
                    <div><span class="text-gray-500">المبلغ</span><span class="font-bold">${order.amount} ر.س</span></div>
                    <div><span class="text-gray-500">الطرف الآخر</span><span class="font-medium">${order.partner}</span></div>
                    <div><span class="text-gray-500">النوع</span><span class="font-medium">${order.type}</span></div>
                    <div><span class="text-gray-500">التاريخ</span><span class="font-medium">${order.date}</span></div>
                </div>
            </div>
            <div>
                <p class="text-sm text-gray-500 mb-2">الخط الزمني</p>
                <div class="timeline" id="orderTimeline"></div>
            </div>
        </div>
        <div class="order-actions">
            <button class="btn-primary-sm" onclick="updateOrderStatus('${order.id}')">تحديث حالة الطلب</button>
            <button class="btn-secondary-sm" onclick="navigateTo('dispute')">فتح نزاع</button>
        </div>
    `;

    renderOrderTimeline(order);
    detailsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================================
// RENDER ORDER TIMELINE
// ============================================================
function renderOrderTimeline(order) {
    const container = document.getElementById('orderTimeline');
    if (!container) return;

    const stages = [
        { label: 'تم إصدار الفاتورة', completed: true },
        { label: 'تم الدفع', completed: true },
        { label: 'تم تعليق المبلغ', completed: order.status !== 'pending' },
        { label: 'قيد التنفيذ / تم الشحن', completed: order.status === 'completed' || order.status === 'progress' },
        { label: 'تم التسليم', completed: order.status === 'completed' },
        { label: 'بانتظار التأكيد', completed: order.status === 'completed' },
        { label: 'تم تحرير المبلغ', completed: order.status === 'completed' }
    ];

    let currentIndex = stages.findIndex(s => !s.completed);
    if (currentIndex === -1) currentIndex = stages.length - 1;

    container.innerHTML = stages.map((stage, index) => {
        let dotClass = 'timeline-dot';
        let titleClass = 'timeline-title';

        if (stage.completed) {
            dotClass += ' completed';
        } else if (index === currentIndex) {
            dotClass += ' current';
            titleClass += ' amber';
        } else {
            titleClass += ' gray';
        }

        return `
            <div class="timeline-item">
                <div class="${dotClass}"></div>
                <div class="timeline-content">
                    <div class="${titleClass}">${stage.label}</div>
                    <div class="timeline-date">${stage.completed ? 'تم' : 'قادم'}</div>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================================
// UPDATE ORDER STATUS
// ============================================================
function updateOrderStatus(orderId) {
    const orders = DB.getOrders();
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        showToast('❌ الطلب غير موجود', 'error');
        return;
    }

    const statusFlow = {
        pending: 'escrow',
        escrow: 'progress',
        progress: 'completed',
        completed: 'completed',
        dispute: 'dispute'
    };

    const newStatus = statusFlow[order.status] || order.status;
    if (newStatus === order.status) {
        showToast('ℹ️ الطلب في الحالة النهائية', 'info');
        return;
    }

    order.status = newStatus;
    DB.setOrders(orders);

    // تسجيل في سجل المحفظة
    const history = DB.getWalletHistory();
    history.unshift({
        type: `تحديث طلب ${order.id}`,
        amount: 0,
        date: new Date().toLocaleString('ar-EG'),
        id: Date.now(),
        note: `الحالة: ${newStatus}`
    });
    DB.setWalletHistory(history);

    renderOrders();
    showOrderDetails(orderId);
    showToast(`✅ تم تحديث حالة الطلب إلى ${newStatus}`, 'success');
}

// ============================================================
// EXPOSE FUNCTIONS
// ============================================================
window.renderOrders = renderOrders;
window.filterOrders = filterOrders;
window.showOrderDetails = showOrderDetails;
window.updateOrderStatus = updateOrderStatus;
window.renderOrderTimeline = renderOrderTimeline;