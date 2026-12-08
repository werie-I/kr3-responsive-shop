/* KR-5: восемь дополнительных интерактивных возможностей DOMA. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const money = value => `${Number(value).toLocaleString('ru-RU')} ₽`;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const toast = message => {
    if (typeof window.showDomaToast === 'function') window.showDomaToast(message);
    else {
      let node = $('#domaToast');
      if (!node) { node = document.createElement('div'); node.id = 'domaToast'; node.className = 'doma-toast'; node.setAttribute('role','status'); document.body.append(node); }
      node.textContent = message; node.classList.add('is-visible');
      setTimeout(() => node.classList.remove('is-visible'), 2200);
    }
  };
  const getProducts = () => $$('.product-card').map(card => {
    const link = $('.product-image', card);
    const image = $('img', card);
    const title = $('h3', card)?.textContent.trim() || card.dataset.name || 'Товар DOMA';
    const id = card.dataset.id || $('[data-add]', card)?.dataset.add || link?.getAttribute('href')?.split('item=')[1] || title;
    return { id, title, price: Number(card.dataset.price || 0), category: card.dataset.category || $('.product-category', card)?.textContent.trim() || 'Дом', image: image?.src || '', alt: image?.alt || title, href: link?.getAttribute('href') || `product.html?item=${encodeURIComponent(id)}` };
  });

  // 1. Сравнение товаров.
  const compareKey = 'domaCompare';
  let compare = read(compareKey, []);
  const renderComparePanel = () => {
    let panel = $('#kr5ComparePanel');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'kr5ComparePanel';
      panel.className = 'kr5-compare-dock';
      panel.setAttribute('aria-label', 'Сравнение товаров');
      document.body.append(panel);
    }
    const products = getProducts().filter(item => compare.includes(item.id));
    panel.innerHTML = `<div class="kr5-dock-bar"><strong>Сравнение <span>${products.length}/3</span></strong><div class="kr5-dock-actions"><button type="button" id="kr5ToggleCompare" aria-expanded="${panel.classList.contains('is-expanded')}">${panel.classList.contains('is-expanded') ? 'Свернуть' : 'Открыть'}</button><button type="button" id="kr5ClearCompare">Очистить</button></div></div>` +
      (panel.classList.contains('is-expanded') ? (products.length ? `<div class="kr5-compare-grid">${products.map(p => `<article class="kr5-compare-item"><img src="${safe(p.image)}" alt="${safe(p.alt)}"><strong>${safe(p.title)}</strong><span>${safe(p.category)}</span><b>${money(p.price)}</b><button type="button" data-compare-remove="${safe(p.id)}">Убрать</button></article>`).join('')}</div>` : '<p class="muted">Добавь до трёх товаров кнопкой «Сравнить» в каталоге.</p>') : '');
    panel.hidden = products.length === 0;
  };
  const updateCompareButtons = () => {
    $$('[data-kr5-compare]').forEach(button => {
      const selected = compare.includes(button.dataset.kr5Compare);
      button.classList.toggle('is-selected', selected); button.textContent = selected ? 'В сравнении ✓' : 'Сравнить';
    });
    renderComparePanel();
  };

  // 2. Недавно просмотренные товары.
  const rememberProduct = product => {
    if (!product?.id) return;
    const recent = read('domaRecentlyViewed', []).filter(item => item.id !== product.id);
    recent.unshift(product); write('domaRecentlyViewed', recent.slice(0, 6));
  };
  const renderRecent = () => {
    const recent = read('domaRecentlyViewed', []);
    if (!recent.length || $('#kr5Recent')) return;
    const section = document.createElement('section'); section.id = 'kr5Recent'; section.className = 'kr5-panel kr5-recent-section';
    section.innerHTML = `<div class="kr5-panel-head"><div><span class="eyebrow">ТВОЯ ИСТОРИЯ</span><h2>Недавно просмотренные</h2></div><span class="kr5-recent-count">${recent.length} товаров</span></div><div class="kr5-recent-grid">${recent.map(p => `<a class="kr5-recent-card" href="${safe(p.href)}"><img src="${safe(p.image)}" alt="${safe(p.alt)}"><span>${safe(p.title)}</span><b>${money(p.price)}</b></a>`).join('')}</div>`;
    const main = $('main');
    const catalogLayout = $('#catalogGrid')?.closest('.catalog-layout');
    if (catalogLayout) catalogLayout.after(section);
    else if (main) main.append(section);
  };

  // 3. Быстрый просмотр.
  const ensureQuickModal = () => {
    if ($('#kr5QuickModal')) return;
    const modal = document.createElement('div'); modal.id = 'kr5QuickModal'; modal.className = 'kr5-modal'; modal.setAttribute('aria-hidden','true');
    modal.innerHTML = '<div class="kr5-modal-card" role="dialog" aria-modal="true" aria-labelledby="kr5QuickTitle"><button class="kr5-modal-close" type="button" aria-label="Закрыть">×</button><div id="kr5QuickContent"></div></div>';
    document.body.append(modal);
    modal.addEventListener('click', event => { if (event.target === modal || event.target.closest('.kr5-modal-close')) closeQuick(); });
  };
  const closeQuick = () => { const modal = $('#kr5QuickModal'); if (modal) { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden','true'); } };
  const openQuick = id => {
    const p = getProducts().find(item => item.id === id); if (!p) return;
    ensureQuickModal(); const modal = $('#kr5QuickModal');
    $('#kr5QuickContent').innerHTML = `<div class="kr5-quick-layout"><img src="${safe(p.image)}" alt="${safe(p.alt)}"><div><span class="eyebrow">${safe(p.category)}</span><h2 id="kr5QuickTitle">${safe(p.title)}</h2><p class="kr5-quick-price">${money(p.price)}</p><p class="muted">Посмотри товар подробнее или добавь его в корзину.</p><div class="kr5-quick-actions"><button class="btn btn-lime" type="button" data-add="${safe(p.id)}">Добавить в корзину +</button><a class="btn btn-outline" href="${safe(p.href)}">Подробнее</a></div></div></div>`;
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden','false');
  };

  // Каталог: сравнение, быстрый просмотр, пагинация.
  const grid = $('#catalogGrid');
  if (grid) {
    $$('.product-card', grid).forEach(card => {
      const id = card.dataset.id || $('[data-add]', card)?.dataset.add;
      if (!id) return;
      card.dataset.id = id;
      if (!$('[data-kr5-compare]', card)) {
        const compareButton = document.createElement('button'); compareButton.type = 'button'; compareButton.className = 'kr5-compare-button'; compareButton.dataset.kr5Compare = id; compareButton.textContent = 'Сравнить';
        card.append(compareButton);
      }
      if (!$('[data-kr5-quick]', card)) {
        const quick = document.createElement('button'); quick.type = 'button'; quick.className = 'kr5-quick-button'; quick.dataset.kr5Quick = id; quick.textContent = 'Быстрый просмотр';
        card.append(quick);
      }
    });
    const toolbar = $('.catalog-toolbar');
    if (toolbar && !$('#kr5Pagination')) {
      const pagination = document.createElement('nav'); pagination.id = 'kr5Pagination'; pagination.className = 'kr5-pagination'; pagination.setAttribute('aria-label','Страницы каталога'); toolbar.after(pagination);
    }
    let page = 1; const pageSize = 6;
    const paginate = () => {
      const allCards = $$('.product-card', grid);
      const cards = allCards.filter(card => card.dataset.kr5FilteredOut !== 'true');
      const pages = Math.max(1, Math.ceil(cards.length / pageSize));
      page = Math.max(1, Math.min(Number.isFinite(page) ? page : 1, pages));
      allCards.forEach(card => { card.hidden = true; });
      cards.forEach((card, index) => { card.hidden = index < (page - 1) * pageSize || index >= page * pageSize; });
      const nav = $('#kr5Pagination');
      if (nav) {
        nav.hidden = cards.length <= pageSize;
        nav.innerHTML = `<button type="button" data-page="${Math.max(1,page-1)}" ${page===1?'disabled':''}>← Назад</button><span>Страница ${page} из ${pages}</span><button type="button" data-page="${Math.min(pages,page+1)}" ${page===pages?'disabled':''}>Далее →</button>`;
      }
    };
    $$('.product-card', grid).forEach(card => { if (!('kr5FilteredOut' in card.dataset)) card.dataset.kr5FilteredOut = 'false'; });
    paginate();
    $('#resetFilters')?.addEventListener('click', () => { page = 1; setTimeout(paginate, 0); });
    document.addEventListener('click', event => {
      const pageButton = event.target.closest('[data-page]'); if (pageButton) { page = Number(pageButton.dataset.page); paginate(); grid.scrollIntoView({behavior:'smooth',block:'start'}); }
      const compareButton = event.target.closest('[data-kr5-compare]');
      if (compareButton) {
        const id = compareButton.dataset.kr5Compare;
        if (compare.includes(id)) compare = compare.filter(item => item !== id);
        else if (compare.length < 3) compare.push(id);
        else { toast('Можно сравнить не более трёх товаров'); return; }
        write(compareKey, compare); updateCompareButtons();
      }
      if (event.target.closest('#kr5ToggleCompare')) { const panel = $('#kr5ComparePanel'); panel?.classList.toggle('is-expanded'); renderComparePanel(); }
      const remove = event.target.closest('[data-compare-remove]'); if (remove) { compare = compare.filter(id => id !== remove.dataset.compareRemove); write(compareKey, compare); updateCompareButtons(); }
      if (event.target.closest('#kr5ClearCompare')) { compare = []; write(compareKey, compare); updateCompareButtons(); }
      const quick = event.target.closest('[data-kr5-quick]'); if (quick) openQuick(quick.dataset.kr5Quick);
    });
    // Re-apply pagination when existing catalog filters or sorting change.
    document.addEventListener('change', event => { if (event.target.matches('.filters input, #sortSelect')) { page = 1; requestAnimationFrame(paginate); setTimeout(paginate, 0); } });
    document.addEventListener('input', event => { if (event.target.matches('.filters input')) { page = 1; setTimeout(paginate, 0); } });
    updateCompareButtons();
  }

  // Track product page views for the recent-products block.
  if ($('main') && /product\.html/i.test(location.pathname)) {
    const name = $('#detailName')?.textContent.trim() || 'Ваза Forma';
    const priceText = $('#detailPrice')?.textContent || '2490';
    const image = $('#detailImage'); const id = new URLSearchParams(location.search).get('item') || 'forma';
    rememberProduct({id,title:name,price:Number(priceText.replace(/[^0-9]/g,''))||2490,category:$('#detailCategory')?.textContent.trim()||'Декор',image:image?.src||'',alt:image?.alt||name,href:location.pathname+location.search});
  }
  if ($('#catalogGrid')) renderRecent();
  if (document.body.dataset.page === 'home') renderRecent();

  // 4. Варианты товара.
  const productInfo = $('.product-detail-info');
  if (productInfo && !$('#kr5Variants')) {
    const variants = document.createElement('div'); variants.id = 'kr5Variants'; variants.className = 'kr5-variants';
    variants.innerHTML = '<label for="kr5Color">Цвет / отделка</label><select id="kr5Color"><option value="0">Натуральный</option><option value="150">Молочный (+150 ₽)</option><option value="250">Графит (+250 ₽)</option></select><p id="kr5VariantPrice" aria-live="polite">Цена с выбранным вариантом: 2 490 ₽</p>';
    const price = $('#detailPrice', productInfo); if (price) price.after(variants);
    const select = $('#kr5Color'); const basePrice = Number((price?.textContent||'2490').replace(/[^0-9]/g,'')) || 2490;
    select.addEventListener('change', () => { const total = basePrice + Number(select.value); $('#kr5VariantPrice').textContent = `Цена с выбранным вариантом: ${money(total)}`; if (price) price.textContent = money(total); });
  }

  // 5. Калькулятор доставки.
  if (document.body.dataset.page === 'delivery' && !$('#kr5DeliveryCalc')) {
    const section = document.createElement('section'); section.id = 'kr5DeliveryCalc'; section.className = 'kr5-panel container kr5-delivery-calc';
    section.innerHTML = '<span class="eyebrow">РАСЧЁТ ДОСТАВКИ</span><h2>Узнай ориентировочную стоимость</h2><form id="kr5DeliveryForm" class="kr5-form"><label>Город<input id="kr5City" required placeholder="Например, Москва"></label><label>Сумма заказа, ₽<input id="kr5OrderAmount" type="number" min="0" value="6000" required></label><label>Способ получения<select id="kr5DeliveryType"><option value="courier">Курьер</option><option value="pickup">Самовывоз</option><option value="large">Крупногабаритная доставка</option></select></label><button class="btn btn-lime" type="submit">Рассчитать</button></form><p id="kr5DeliveryResult" class="kr5-result" aria-live="polite">Заполни данные, чтобы увидеть расчёт.</p><small>Расчёт демонстрационный; окончательные условия согласуются с магазином.</small>';
    const faq = $('.delivery-faq-section'); if (faq) faq.before(section); else $('main')?.append(section);
    $('#kr5DeliveryForm').addEventListener('submit', event => { event.preventDefault(); const city = $('#kr5City').value.trim(); const amount = Number($('#kr5OrderAmount').value); const type = $('#kr5DeliveryType').value; if (!city || amount < 0) return; let cost = type === 'pickup' ? 0 : type === 'large' ? 1200 : amount >= 5000 ? 0 : 490; const days = type === 'pickup' ? '1–2 дня' : city.toLowerCase().includes('моск') ? '1–3 дня' : '3–7 дней'; $('#kr5DeliveryResult').textContent = `${city}: ${cost ? money(cost) : 'бесплатно'} · ориентировочный срок ${days}.`; });
  }

  // 6. Отзывы и оценки.
  if (productInfo && !$('#kr5Reviews')) {
    const reviews = read('domaReviews', []); const section = document.createElement('section'); section.id = 'kr5Reviews'; section.className = 'kr5-panel container';
    const currentProduct = new URLSearchParams(location.search).get('item') || 'forma';
    const currentReviews = reviews.filter(review => review.productId === currentProduct);
    section.innerHTML = `<div class="kr5-panel-head"><div><span class="eyebrow">МНЕНИЕ ПОКУПАТЕЛЕЙ</span><h2>Отзывы о товаре</h2></div><strong>${currentReviews.length} отзыв(ов)</strong></div><div class="kr5-review-list">${currentReviews.map(review => `<article class="kr5-review"><b>${safe(review.name)}</b><span>${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</span><p>${safe(review.text)}</p></article>`).join('') || '<p class="muted">Пока нет отзывов. Стань первым!</p>'}</div><form id="kr5ReviewForm" class="kr5-form"><label>Твоё имя<input id="kr5Reviewer" required maxlength="40" placeholder="Имя"></label><label>Оценка<select id="kr5Rating"><option value="5">5 — отлично</option><option value="4">4 — хорошо</option><option value="3">3 — нормально</option><option value="2">2 — плохо</option><option value="1">1 — очень плохо</option></select></label><label class="kr5-review-text">Отзыв<textarea id="kr5ReviewText" required minlength="5" maxlength="500" placeholder="Поделись впечатлением"></textarea></label><button class="btn btn-lime" type="submit">Опубликовать отзыв</button></form>`;
    $('main')?.append(section);
    $('#kr5ReviewForm').addEventListener('submit', event => { event.preventDefault(); const name = $('#kr5Reviewer').value.trim(); const text = $('#kr5ReviewText').value.trim(); if (name.length < 2 || text.length < 5) { toast('Заполни имя и отзыв'); return; } reviews.push({productId:currentProduct,name,rating:Number($('#kr5Rating').value),text,createdAt:new Date().toISOString()}); write('domaReviews', reviews); toast('Отзыв сохранён'); location.reload(); });
  }

  // 7. Пагинация подключена выше к каталогу.

  // 8. Демонстрационное отслеживание заказа.
  if (document.body.dataset.page === 'order' && !$('#kr5Tracking')) {
    const section = document.createElement('section'); section.id = 'kr5Tracking'; section.className = 'kr5-panel container';
    section.innerHTML = '<span class="eyebrow">ЛИЧНЫЙ КОНТРОЛЬ</span><h2>Отследить заказ</h2><form id="kr5TrackForm" class="kr5-form"><label>Номер заказа<input id="kr5TrackNumber" required placeholder="Например, DOMA-2026-001"></label><button class="btn btn-lime" type="submit">Проверить статус</button></form><div id="kr5TrackResult" class="kr5-track-result" aria-live="polite">Введи номер демонстрационного заказа DOMA-2026-001.</div>';
    const main = $('main'); const promo = $('#promoForm')?.closest('section'); if (promo) promo.after(section); else main?.append(section);
    $('#kr5TrackForm').addEventListener('submit', event => { event.preventDefault(); const number = $('#kr5TrackNumber').value.trim().toUpperCase(); const result = $('#kr5TrackResult'); if (!/^DOMA-2026-\d{3}$/.test(number)) { result.textContent = 'Заказ не найден. Проверь номер: пример DOMA-2026-001.'; result.classList.add('is-error'); return; } result.classList.remove('is-error'); const stages = ['Заказ принят','Собирается на складе','Передан в доставку','Доставлен']; const active = number.endsWith('001') ? 2 : 1; result.innerHTML = `<strong>${safe(number)}</strong><ol class="kr5-timeline">${stages.map((stage,index)=>`<li class="${index<=active?'is-done':''}">${stage}</li>`).join('')}</ol><small>Демонстрационный статус для учебного проекта.</small>`; });
  }
})();
