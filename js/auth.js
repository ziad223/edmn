// ============================================================
// IDAMN - AUTH.JS
// نظام تسجيل الدخول وإنشاء الحساب
// ============================================================

let isLoginMode = true;

const authTitle = document.getElementById('authTitle');
const authSub = document.getElementById('authSub');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authToggleBtn = document.getElementById('authToggleBtn');
const authToggleText = document.getElementById('authToggleText');
const nameField = document.getElementById('nameField');
const fullNameInput = document.getElementById('fullName');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authForm = document.getElementById('authForm');

// ============================================================
// TOGGLE AUTH MODE
// ============================================================
function toggleAuthMode() {
    isLoginMode = !isLoginMode;

    if (isLoginMode) {
        authTitle.textContent = 'تسجيل الدخول';
        authSub.textContent = 'أدخل بياناتك للدخول إلى منصة إضمن';
        authSubmitBtn.textContent = 'تسجيل الدخول';
        authToggleBtn.textContent = 'إنشاء حساب جديد';
        authToggleText.textContent = 'ليس لديك حساب؟';
        nameField.style.display = 'none';
    } else {
        authTitle.textContent = 'إنشاء حساب جديد';
        authSub.textContent = 'أنشئ حسابك للانضمام إلى منصة إضمن';
        authSubmitBtn.textContent = 'إنشاء حساب';
        authToggleBtn.textContent = 'تسجيل الدخول';
        authToggleText.textContent = 'لديك حساب بالفعل؟';
        nameField.style.display = 'block';
    }

    // مسح الحقول
    authForm.reset();
}

// ============================================================
// HANDLE AUTH
// ============================================================
function handleAuth(e) {
    e.preventDefault();

    const email = authEmail.value.trim();
    const password = authPassword.value;
    const users = DB.getUsers();

    if (isLoginMode) {
        // ===== تسجيل الدخول =====
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            DB.setCurrentUser(user);
            document.getElementById('authContainer').classList.add('hidden');
            document.getElementById('userNameDisplay').textContent = `مرحباً، ${user.name}`;
            initApp();
            showToast(`👋 مرحباً بعودتك، ${user.name}`, 'success');
        } else {
            showToast('❌ البريد الإلكتروني أو كلمة المرور غير صحيحة', 'error');
        }
    } else {
        // ===== إنشاء حساب جديد =====
        const name = fullNameInput.value.trim();

        if (!name) {
            showToast('❌ الرجاء إدخال الاسم الكامل', 'error');
            return;
        }

        if (users.find(u => u.email === email)) {
            showToast('❌ هذا البريد الإلكتروني مسجل بالفعل', 'error');
            return;
        }

        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        DB.setUsers(users);
        DB.setCurrentUser(newUser);

        // إضافة ترحيب في سجل المحفظة
        const history = DB.getWalletHistory();
        history.unshift({
            type: 'ترحيب',
            amount: 0,
            date: new Date().toLocaleString('ar-EG'),
            id: Date.now(),
            note: 'مرحباً بك في منصة إضمن'
        });
        DB.setWalletHistory(history);

        document.getElementById('authContainer').classList.add('hidden');
        document.getElementById('userNameDisplay').textContent = `مرحباً، ${newUser.name}`;
        initApp();
        showToast(`🎉 مرحباً بك، ${newUser.name}! تم إنشاء حسابك بنجاح`, 'success');
    }
}

// ============================================================
// LOGOUT
// ============================================================
function logout() {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
        DB.setCurrentUser(null);
        document.getElementById('authContainer').classList.remove('hidden');

        document.querySelectorAll('.screen-section').forEach(el => el.classList.remove('active'));
        document.querySelector('[data-screen="home"]')?.classList.add('active');
        document.getElementById('screen-home')?.classList.add('active');
        document.getElementById('pageTitle').textContent = 'الرئيسية';

        showToast('👋 تم تسجيل الخروج بنجاح', 'info');
    }
}

// ============================================================
// EXPOSE FUNCTIONS
// ============================================================
window.toggleAuthMode = toggleAuthMode;
window.handleAuth = handleAuth;
window.logout = logout;