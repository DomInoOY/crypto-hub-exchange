// Ждем, пока вся HTML-структура страницы будет загружена
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. НАСТРОЙКИ И ДАННЫЕ ---

    // Список криптовалют, которые мы будем поддерживать
    // ID - это идентификатор для API CoinGecko
    const cryptoList = [
        { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
        { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
        { id: 'litecoin', symbol: 'LTC', name: 'Litecoin' },
        { id: 'tether', symbol: 'USDT', name: 'Tether' },
        { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
        { id: 'polkadot', symbol: 'DOT', name: 'Polkadot' },
        { id: 'binancecoin', symbol: 'BNB', name: 'Binance Coin' },
        { id: 'ripple', symbol: 'XRP', name: 'Ripple' },
    ];

    // Объект для хранения цен, которые мы получим от API
    let cryptoPrices = {};

    // --- 2. ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ СТРАНИЦЫ ---

    const giveCurrencySelect = document.getElementById('give-currency');
    const getCurrencySelect = document.getElementById('get-currency');
    const giveAmountInput = document.getElementById('give-amount');
    const getAmountInput = document.getElementById('get-amount');
    const swapButton = document.getElementById('swap-currencies');
    const exchangeButton = document.getElementById('exchange-btn');
    const exchangeRateInfo = document.getElementById('exchange-rate');
    const giveCurrencyName = document.getElementById('give-currency-name');
    const getCurrencyName = document.getElementById('get-currency-name');


    // --- 3. ОСНОВНЫЕ ФУНКЦИИ ---

    // Функция для загрузки цен с API CoinGecko
    async function fetchPrices() {
        try {
            // Создаем строку с ID всех валют через запятую
            const ids = cryptoList.map(crypto => crypto.id).join(',');
            // Делаем запрос к API
            const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
            if (!response.ok) {
                throw new Error('Не удалось загрузить данные о ценах');
            }
            const data = await response.json();
            // Сохраняем цены в наш объект
            for (const id in data) {
                cryptoPrices[id] = data[id].usd;
            }
            console.log('Цены успешно загружены:', cryptoPrices);
            // После загрузки цен, обновляем информацию о курсе
            updateExchangeRateInfo();
        } catch (error) {
            console.error(error);
            // Показываем ошибку пользователю
            alert('Не удалось загрузить актуальные курсы криптовалют. Пожалуйста, попробуйте позже.');
        }
    }

    // Функция для заполнения выпадающих списков
    function populateSelects() {
        cryptoList.forEach(crypto => {
            // Создаем опцию для "Отдаете"
            const optionGive = document.createElement('option');
            optionGive.value = crypto.id;
            optionGive.textContent = `${crypto.symbol} - ${crypto.name}`;
            giveCurrencySelect.appendChild(optionGive);

            // Создаем опцию для "Получаете"
            const optionGet = document.createElement('option');
            optionGet.value = crypto.id;
            optionGet.textContent = `${crypto.symbol} - ${crypto.name}`;
            getCurrencySelect.appendChild(optionGet);
        });
        // Устанавливаем начальные значения
        getCurrencySelect.value = 'ethereum'; // По умолчанию ETH
    }

    // Функция для пересчета суммы
    function calculateExchange() {
        const giveAmount = parseFloat(giveAmountInput.value);
        const giveCurrencyId = giveCurrencySelect.value;
        const getCurrencyId = getCurrencySelect.value;

        if (isNaN(giveAmount) || giveAmount <= 0) {
            getAmountInput.value = '';
            return;
        }

        const givePrice = cryptoPrices[giveCurrencyId];
        const getPrice = cryptoPrices[getCurrencyId];

        if (givePrice && getPrice) {
            // Считаем сколько мы получим
            const getAmount = (giveAmount * givePrice) / getPrice;
            getAmountInput.value = getAmount.toFixed(6); // Показываем 6 знаков после запятой
        }
    }
    
    // Функция для обновления информационной строки с курсом
    function updateExchangeRateInfo() {
        const giveCurrencyId = giveCurrencySelect.value;
        const getCurrencyId = getCurrencySelect.value;
        const givePrice = cryptoPrices[giveCurrencyId];
        const getPrice = cryptoPrices[getCurrencyId];

        if (givePrice && getPrice) {
            const rate = (givePrice / getPrice).toFixed(6);
            exchangeRateInfo.textContent = rate;
            giveCurrencyName.textContent = giveCurrencySelect.options[giveCurrencySelect.selectedIndex].text.split(' - ')[0];
            getCurrencyName.textContent = getCurrencySelect.options[getCurrencySelect.selectedIndex].text.split(' - ')[0];
        }
    }

    // Функция для смены валют местами
    function swapCurrencies() {
        const tempValue = giveCurrencySelect.value;
        giveCurrencySelect.value = getCurrencySelect.value;
        getCurrencySelect.value = tempValue;
        
        // Пересчитываем сумму и обновляем инфо
        calculateExchange();
        updateExchangeRateInfo();
    }
    
    // Функция для обработки нажатия на кнопку "Обменять"
    function handleExchange() {
        const giveAmount = giveAmountInput.value;
        const getAmount = getAmountInput.value;

        if (!giveAmount || giveAmount <= 0) {
            alert('Пожалуйста, введите корректную сумму для обмена.');
            return;
        }
        
        const giveSymbol = giveCurrencySelect.options[giveCurrencySelect.selectedIndex].text.split(' - ')[0];
        const getSymbol = getCurrencySelect.options[getCurrencySelect.selectedIndex].text.split(' - ')[0];

        // Симуляция успешного обмена
        alert(`Обмен успешно выполнен!\nВы отдали: ${giveAmount} ${giveSymbol}\nВы получили: ${getAmount} ${getSymbol}\n\nЭто симуляция. Никакие реальные средства не были отправлены.`);
    }


    // --- 4. НАЗНАЧЕНИЕ СОБЫТИЙ (EVENT LISTENERS) ---

    giveAmountInput.addEventListener('input', calculateExchange);
    giveCurrencySelect.addEventListener('change', () => {
        calculateExchange();
        updateExchangeRateInfo();
    });
    getCurrencySelect.addEventListener('change', () => {
        calculateExchange();
        updateExchangeRateInfo();
    });
    swapButton.addEventListener('click', swapCurrencies);
    exchangeButton.addEventListener('click', handleExchange);


    // --- 5. ЗАПУСК ПРИЛОЖЕНИЯ ---

    populateSelects();
    fetchPrices();
});