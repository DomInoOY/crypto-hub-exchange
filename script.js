document.addEventListener('DOMContentLoaded', () => {

    // --- 1. ЭЛЕМЕНТЫ СТРАНИЦЫ ---
    const pages = document.querySelectorAll('.page');
    const navLinks = document.querySelectorAll('.nav-link');
    const giveCurrencyMain = document.getElementById('give-currency-main');
    const getCurrencyMain = document.getElementById('get-currency-main');
    const giveAmountMain = document.getElementById('give-amount-main');
    const getAmountMain = document.getElementById('get-amount-main');
    const swapIconMain = document.getElementById('swap-icon-main');
    const exchangeBtnMain = document.getElementById('exchange-btn-main');
    const bankSelector = document.getElementById('bank-selector');
    const bankSelect = document.getElementById('bank-select');
    const totalBalanceEl = document.getElementById('total-balance');
    const rubEquivalentEl = document.getElementById('rub-equivalent');
    
    // Элементы авторизации
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userInfo = document.getElementById('user-info');
    const usernameDisplay = document.getElementById('username-display');
    const authModal = document.getElementById('auth-modal');
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const authUsername = document.getElementById('auth-username');
    const authPassword = document.getElementById('auth-password');
    const switchAuthText = document.getElementById('switch-auth-text');

    // Контейнеры
    const notificationsContainer = document.getElementById('notifications');
    const supportForm = document.getElementById('support-form');

    // --- 2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ ---
    let isLoginMode = true;
    let currentUser = null;
    let userBalance = { btc: 0.15, eth: 1.2, usdt: 550 }; // Фейковый баланс
    const rates = {
        btc: { rub: 6500000, eth: 20, usdt: 68000 },
        eth: { rub: 325000, btc: 0.05, usdt: 3400 },
        usdt: { rub: 95, btc: 0.000015, eth: 0.0003 },
        rub: { btc: 1 / 6500000, eth: 1 / 325000, usdt: 1 / 95 }
    };

    // --- 3. УТИЛИТЫ И ФУНКЦИИ ---
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `<i class="fas fa-check-circle"></i><span>${message}</span>`;
        notificationsContainer.appendChild(notification);
        setTimeout(() => notification.remove(), 4000);
    }

    function showPage(pageId) {
        pages.forEach(page => page.classList.remove('active'));
        document.getElementById(pageId).classList.add('active');
        navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.page === pageId);
        });
    }

    function calculateExchange() {
        const give = giveCurrencyMain.value;
        const get = getCurrencyMain.value;
        const amount = parseFloat(giveAmountMain.value);
        if (isNaN(amount) || amount <= 0) { getAmountMain.value = ''; return; }
        const rate = rates[give][get];
        const result = amount * rate;
        getAmountMain.value = result.toFixed(6);
    }
    
    function toggleBankSelector() {
        const give = giveCurrencyMain.value;
        const get = getCurrencyMain.value;
        const isCryptoToFiat = ['btc', 'eth', 'usdt'].includes(give) && get === 'rub';
        bankSelector.classList.toggle('active', isCryptoToFiat);
        if (!isCryptoToFiat) bankSelect.value = '';
    }

    function swapCurrencies() {
        const tempCurrency = giveCurrencyMain.value;
        giveCurrencyMain.value = getCurrencyMain.value;
        getCurrencyMain.value = tempCurrency;
        calculateExchange();
        toggleBankSelector();
    }

    function handleExchange() {
        if (!currentUser) { showNotification('Для совершения обмена необходимо войти в аккаунт.'); showModal(); return; }
        const amount = giveAmountMain.value;
        if (!amount) { showNotification('Введите сумму для обмена.'); return; }
        if (bankSelector.classList.contains('active') && !bankSelect.value) {
            showNotification('Пожалуйста, выберите банк для получения средств.');
            return;
        }
        showNotification(`Заявка на ${amount} ${giveCurrencyMain.value.toUpperCase()} успешно создана!`);
        giveAmountMain.value = ''; getAmountMain.value = '';
    }

    function updateWalletBalance() {
        const totalInUsd = (userBalance.btc * rates.btc.rub + userBalance.eth * rates.eth.rub + userBalance.usdt * rates.usdt.rub) / rates.usdt.rub;
        const totalInRub = totalInUsd * rates.usdt.rub;
        totalBalanceEl.textContent = `$${totalInUsd.toFixed(2)}`;
        rubEquivalentEl.textContent = `≈ ${totalInRub.toFixed(2)} RUB`;
    }

    // --- Функции авторизации ---
    function showModal() { authModal.classList.add('active'); }
    function hideModal() { authModal.classList.remove('active'); authForm.reset(); }
    function updateAuthUI() {
        if (currentUser) { userInfo.style.display = 'flex'; loginBtn.style.display = 'none'; usernameDisplay.textContent = currentUser; }
        else { userInfo.style.display = 'none'; loginBtn.style.display = 'block'; }
    }
    function handleAuthSubmit(e) {
        e.preventDefault();
        const username = authUsername.value; const password = authPassword.value;
        const users = JSON.parse(localStorage.getItem('cryptoHubUsers') || '{}');
        if (isLoginMode) {
            if (users[username] && users[username] === password) { currentUser = username; localStorage.setItem('cryptoHubCurrentUser', username); updateAuthUI(); hideModal(); showNotification(`Добро пожаловать, ${username}!`); }
            else { showNotification('Неверный логин или пароль.'); }
        } else {
            if (users[username]) { showNotification('Этот логин уже занят.'); }
            else { users[username] = password; localStorage.setItem('cryptoHubUsers', JSON.stringify(users)); currentUser = username; localStorage.setItem('cryptoHubCurrentUser', username); updateAuthUI(); hideModal(); showNotification(`Регистрация успешна! Добро пожаловать, ${username}!`); }
        }
    }
    function handleLogout() { currentUser = null; localStorage.removeItem('cryptoHubCurrentUser'); updateAuthUI(); showNotification('Вы вышли из аккаунта.'); }
    function switchAuthMode() {
        isLoginMode = !isLoginMode;
        authTitle.textContent = isLoginMode ? 'Вход в аккаунт' : 'Регистрация';
        authSubmitBtn.textContent = isLoginMode ? 'Войти' : 'Зарегистрироваться';
        switchAuthText.textContent = isLoginMode ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войдите';
    }

    // --- 4. НАЗНАЧЕНИЕ СОБЫТИЙ ---
    navLinks.forEach(link => link.addEventListener('click', (e) => { e.preventDefault(); showPage(link.dataset.page); }));
    giveAmountMain.addEventListener('input', calculateExchange);
    giveCurrencyMain.addEventListener('change', () => { calculateExchange(); toggleBankSelector(); });
    getCurrencyMain.addEventListener('change', () => { calculateExchange(); toggleBankSelector(); });
    swapIconMain.addEventListener('click', swapCurrencies);
    exchangeBtnMain.addEventListener('click', handleExchange);
    loginBtn.addEventListener('click', showModal);
    logoutBtn.addEventListener('click', handleLogout);
    closeModalBtn.addEventListener('click', hideModal);
    authModal.addEventListener('click', (e) => { if (e.target === authModal) hideModal(); });
    authForm.addEventListener('submit', handleAuthSubmit);
    switchAuthText.addEventListener('click', switchAuthMode);

    // События для кошелька
    document.getElementById('topup-btc').addEventListener('click', () => showNotification('Адрес для пополнения BTC: bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'));
    document.getElementById('topup-eth').addEventListener('click', () => showNotification('Адрес для пополнения ETH: 0x28C6c06298d514Db089934071355E5743bf21d60'));
    document.getElementById('topup-usdt').addEventListener('click', () => showNotification('Адрес для пополнения USDT (TRC-20): TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'));
    document.getElementById('withdraw-btn').addEventListener('click', () => showNotification('Функция вывода временно недоступна. Свяжитесь с поддержкой.'));

    // Событие для формы поддержки
    supportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showNotification('Ваша заявка отправлена! Мы ответим вам в ближайшее время.');
        supportForm.reset();
    });

    // --- 5. ЗАПУСК ПРИЛОЖЕНИЯ ---
    currentUser = localStorage.getItem('cryptoHubCurrentUser');
    updateAuthUI();
    updateWalletBalance();
    toggleBankSelector();
});