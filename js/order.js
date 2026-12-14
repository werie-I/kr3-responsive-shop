(() => {
  const catalog = {
    forma: {
      name: 'Ваза Forma',
      price: 2490,
      image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=400',
      alt:
        'Керамическая ваза Forma для оформления полки, консоли или журнального столика.'
    },
    orbit: {
      name: 'Лампа Orbit',
      price: 5990,
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
      alt:
        'Настольный светильник Orbit с абажуром для дополнительного освещения комнаты.'
    },
    soft: {
      name: 'Плед Soft Day',
      price: 3290,
      image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=400',
      alt:
        'Гостиная с диваном и мягким текстилем в спокойной нейтральной гамме.'
    },
    loop: {
      name: 'Стул Loop',
      price: 8990,
      image: 'https://images.unsplash.com/photo-1503602642458-232111445657?w=400',
      alt: 'Стул Loop с лаконичным силуэтом для обеденной зоны или рабочего пространства.'
    },
    daily: {
      name: 'Чашка Daily',
      price: 890,
      image: 'https://images.unsplash.com/photo-1514228742587-6b1558f3d1b0?w=400',
      alt:
        'Чашка Daily для сервировки стола и повседневного использования.'
    },
    wave: {
      name: 'Зеркало Wave',
      price: 4190,
      image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=400',
      alt: 'Зеркало Wave в интерьере жилого пространства.'
    },
    cloud: {
      name: 'Подушка Cloud',
      price: 1490,
      image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400',
      alt: 'Декоративная подушка Cloud для дивана или кресла.'
    },
    line: {
      name: 'Торшер Line',
      price: 7490,
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
      alt:
        'Напольный светильник с абажуром для дополнительного освещения комнаты.'
    },
    sofa: {
      name: 'Диван Forma',
      price: 68900,
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400',
      alt: 'Диван Forma для обустройства гостиной и зоны отдыха.'
    },
    table: {
      name: 'Стол Nordic',
      price: 32900,
      image: 'https://images.unsplash.com/photo-1499938670504-4d7c7e4f4b3a?w=400',
      alt:
        'Стол Nordic для обеденной зоны или домашнего рабочего места.'
    },
    shelf: {
      name: 'Стеллаж Grid',
      price: 18900,
      image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=400',
      alt: 'Стеллаж Grid с полками для книг и предметов декора.'
    },
    bed: {
      name: 'Кровать Calm',
      price: 55900,
      image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400',
      alt: 'Кровать Calm в интерьере спальной комнаты.'
    }
  };
  const list = document.getElementById('orderItems');
  if (!list) return;
  const total = document.getElementById('orderTotal');
  const subtotalElement = document.getElementById('orderSubtotal');
  const discountElement = document.getElementById('orderDiscount');
  const discountRow = document.getElementById('discountRow');
  const promoForm = document.getElementById('promoForm');
  const promoInput = document.getElementById('promoCode');
  const promoMessage = document.getElementById('promoMessage');
  const empty = document.getElementById('orderEmptyNote');
  const money = n => n.toLocaleString('ru-RU') + ' ₽';
  const PROMO_CODE = 'DOMA10';
  const PROMO_RATE = 10;
  let appliedPromo = '';

  // Загружает Go WebAssembly, чтобы расчёты на странице выполнялись функциями Go.
  const goReady = (async () => {
    const script = document.createElement('script');
    script.src = 'go/wasm_exec.js';
    document.head.append(script);
    await new Promise((resolve, reject) => { script.onload = resolve; script.onerror = reject; });
    const go = new Go();
    const response = await fetch('go/doma.wasm');
    if (!response.ok) throw new Error('Не удалось загрузить Go WebAssembly');
    const bytes = await response.arrayBuffer();
    const result = await WebAssembly.instantiate(bytes, go.importObject);
    go.run(result.instance);
    // Ждём, пока Go зарегистрирует функции в window.DomaGo.
    while (!window.DomaGo) await new Promise(resolve => setTimeout(resolve, 10));
    return window.DomaGo;
  })();
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem('domaCart') || '{}')
    } catch {
      return {
      }
    }
  };
  const save = cart => {
    localStorage.setItem('domaCart', JSON.stringify(cart));
    const badge = document.getElementById('cartCount');
    if (badge) badge.textContent = Object.values(cart).reduce((a, b) => a + Number(b || 0), 0)
  };
  const render = () => {
    const cart = read();
    list.innerHTML = '';
    let sum = 0;
    let count = 0;
    Object.entries(cart).forEach(([id,
    qty]) => {
      const item = catalog[id],
      n = Math.max(0, Number(qty) || 0);
      if (!item || !n) return;
      count += n;
      sum += item.price * n;
      const row = document.createElement('article');
      row.className = 'order-item';
      row.dataset.id = id;
      row.innerHTML = `
        <img
          src="${item.image}"
          alt="${item.alt}"
          width="400"
          height="400"
          loading="lazy"
          decoding="async"
        >

        <div class="order-item-info">
          <strong>${item.name}</strong>
          <span>${money(item.price)} за шт.</span>

          <div class="order-item-controls">
            <button type="button" data-cart-action="minus" aria-label="Уменьшить количество">−</button>
            <b>${n}</b>
            <button type="button" data-cart-action="plus" aria-label="Увеличить количество">+</button>
            <button type="button" data-cart-action="remove" class="order-remove">Удалить</button>
          </div>
        </div>

        <strong class="order-item-subtotal">${money(item.price * n)}</strong>
      `;
      list.append(row);
    });
    const goApi = window.DomaGo;
    const discount = appliedPromo && goApi
      ? goApi.calculatePromoDiscount(sum, appliedPromo)
      : 0;
    const finalTotal = goApi
      ? goApi.calculateFinalTotal(sum, discount)
      : sum;
    subtotalElement.textContent = money(sum);
    discountElement.textContent = '−' + money(discount);
    discountRow.hidden = discount <= 0;
    total.textContent = money(finalTotal);
    if (count === 0 && appliedPromo) {
      appliedPromo = '';
      promoInput.value = '';
      promoMessage.textContent = '';
    }
    empty.hidden = count > 0;
    if (!count) list.innerHTML = '<div class="order-empty-state"><span>♡</span><strong>Здесь появятся выбранные товары</strong><a href="catalog.html">Перейти в каталог ↗</a></div>';
  };
  promoForm.addEventListener('submit', async event => {
    event.preventDefault();
    const enteredCode = promoInput.value.trim().toUpperCase();
    const cart = read();
    const hasItems = Object.values(cart).some(quantity => Number(quantity) > 0);

    if (!enteredCode) {
      appliedPromo = '';
      promoMessage.textContent = 'Введи промокод.';
      promoMessage.className = 'order-promo-message is-error';
      render();
      return;
    }

    if (!hasItems) {
      promoMessage.textContent = 'Сначала добавь товары в корзину.';
      promoMessage.className = 'order-promo-message is-error';
      return;
    }

    if (enteredCode !== PROMO_CODE) {
      appliedPromo = '';
      promoMessage.textContent = 'Такого промокода нет. Проверь написание.';
      promoMessage.className = 'order-promo-message is-error';
      render();
      return;
    }

    try {
      await goReady;
      appliedPromo = enteredCode;
      promoInput.value = enteredCode;
      promoMessage.textContent = 'Промокод применён — скидка 10% рассчитана функциями Go.';
      promoMessage.className = 'order-promo-message is-success';
      render();
    } catch (error) {
      console.error('Ошибка запуска Go:', error);
      promoMessage.textContent = 'Не удалось запустить расчёт скидки. Проверь запуск сайта через локальный сервер.';
      promoMessage.className = 'order-promo-message is-error';
    }
  });

  list.addEventListener('click', e => {
    const btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    const row = btn.closest('.order-item');
    if (!row) return;
    const cart = read(),
    id = row.dataset.id,
    action = btn.dataset.cartAction;
    if (action === 'remove' || action === 'minus' && Number(cart[id]) <= 1) delete cart[id];
    else if (action === 'minus') cart[id] = Number(cart[id]) - 1;
    else if (action === 'plus') cart[id] = Number(cart[id]) + 1;
    save(cart);
    render();
    const label = action === 'remove' ? 'Товар удалён из корзины' : 'Количество в корзине обновлено';
    if (typeof window.showDomaToast === 'function') window.showDomaToast(label);
    else {
      const toast = document.getElementById('domaToast');
      if (toast) { toast.textContent = label; toast.classList.add('is-visible'); setTimeout(() => toast.classList.remove('is-visible'), 2400); }
    }
  });
  render();
  goReady.catch(error => console.error('Go WebAssembly не загрузился:', error));
})();
