/* ZETTA — общий слой: замена товара в интерьере. Кнопка «Заменить» [data-z-swap-open] в карточке товара открывает справа
   панель [data-z-swap-panel] со списком замен. «Выбрать» ставит товар в карточку и пересчитывает смету.
   Подключать после z-form.js: оттуда берётся боковая панель (window.zDrawer).

   Данные — JSON в <script type="application/json" data-z-swap-data>: { "bed": [товар, товар…], … }.
   Ключ — значение data-z-swap на карточке. Первый товар в списке — тот, что стоит в интерьере, остальные — замены.
   Товар: { name, sku — артикул, если есть, url, img, w, h — размеры фото, price — цена за единицу, unit — единица, qty — сколько нужно }.
   Количество у каждой замены своё: краска бывает в литрах и в банках. Списка нет или в нём один товар — кнопка скрыта.

   Что меняется на странице:
   - карточка [data-z-swap="bed"] — фото, название, цена, количество;
   - строка сметы [data-z-swap-row="bed"];
   - сумма группы [data-z-swap-sum="goods"] — группа карточки берётся из data-z-swap-group у её предка;
   - общая стоимость [data-z-swap-total].
   Демо: выбор живёт до перезагрузки страницы, на сервер ничего не уходит. */
(function () {
	'use strict';

	var dlg = document.querySelector('[data-z-swap-panel]');
	var source = document.querySelector('[data-z-swap-data]');
	var openers = Array.prototype.slice.call(document.querySelectorAll('[data-z-swap-open]'));
	if (!dlg || !dlg.showModal || !source || !window.zDrawer) {
		openers.forEach(function (b) { b.hidden = true; });
		return;
	}

	var NBSP = '\u00a0';
	var data = JSON.parse(source.textContent);
	var chosen = {};     /* ключ карточки → номер товара в её списке; нет записи — исходный, 0 */
	var openKey = null;  /* для какой карточки открыта панель */
	var message = '';    /* что сообщить программе чтения с экрана, когда панель закроется */
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

	var now = {
		img: dlg.querySelector('[data-z-swap-now-img]'),
		name: dlg.querySelector('[data-z-swap-now-name]'),
		sum: dlg.querySelector('[data-z-swap-now-sum]')
	};
	var list = dlg.querySelector('[data-z-swap-list]');
	var body = dlg.querySelector('[data-z-swap-body]');
	var status = document.querySelector('[data-z-swap-status]');

	/* ---------- Запись чисел и названий ---------- */
	function money(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, NBSP) + NBSP + '₽'; }
	function number(el) { return parseInt(el.textContent.replace(/\D/g, ''), 10) || 0; }
	function sum(item) { return item.price * item.qty; }
	function amount(item) { return item.qty + NBSP + (item.unit === 'шт' ? 'шт.' : item.unit); }
	function amountFor(item) { return amount(item) + ' на' + NBSP + money(sum(item)); }
	function plain(item) { return item.name + (item.sku ? ' ' + item.sku : ''); }

	function el(tag, cls, text) {
		var node = document.createElement(tag);
		if (cls) node.className = cls;
		if (text) node.textContent = text;
		return node;
	}
	/* название с артикулом: артикул не рвётся на дефисах */
	function setName(node, item) {
		node.textContent = item.name;
		if (item.sku) node.append(' ', el('span', 'z-sku', item.sku));
	}
	function setImg(img, item) {
		img.width = item.w;
		img.height = item.h;
		img.src = item.img;
	}
	function setPrice(box, item) {
		var price = el('div', 'product-item-price-current', money(item.price) + NBSP);
		price.appendChild(el('span', 'product-item-measure', '/' + NBSP + item.unit));
		box.textContent = '';
		box.appendChild(price);
		if (item.qty !== 1) box.appendChild(el('div', 'product-item-count', amountFor(item)));
	}

	/* ---------- Страница: карточка и смета ---------- */
	function cardOf(key) { return document.querySelector('[data-z-swap="' + key + '"]'); }
	function label(key) {
		cardOf(key).querySelector('[data-z-swap-open]').setAttribute('aria-label', 'Заменить: ' + plain(data[key][chosen[key] || 0]));
	}
	function addTo(selector, diff) {
		Array.prototype.forEach.call(document.querySelectorAll(selector), function (node) {
			node.textContent = money(number(node) + diff);
		});
	}
	function put(key, index) {
		var before = data[key][chosen[key] || 0];
		var item = data[key][index];
		var card = cardOf(key);
		var row = document.querySelector('[data-z-swap-row="' + key + '"]');
		var diff = sum(item) - sum(before);
		chosen[key] = index;

		var media = card.querySelector('.product-item-image-wrapper');
		var img = media.querySelector('img');
		var link = card.querySelector('.product-item-title a');
		media.href = link.href = item.url;
		media.title = img.title = img.alt = plain(item);
		setImg(img, item);
		setName(link, item);
		setPrice(card.querySelector('.product-item-price-container'), item);
		label(key);
		if (!reduce.matches && img.animate) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });

		if (row) {
			var name = row.querySelector('.z-estimate__name');
			setName(name, item);
			name.appendChild(el('span', 'z-estimate__calc', amount(item) + (item.qty === 1 ? '' : ' ×' + NBSP + money(item.price))));
			row.querySelector('.z-estimate__sum').textContent = money(sum(item));
		}
		addTo('[data-z-swap-sum="' + card.closest('[data-z-swap-group]').getAttribute('data-z-swap-group') + '"]', diff);
		addTo('[data-z-swap-total]', diff);

		var total = document.querySelector('[data-z-swap-total]');
		message = 'Товар заменён: ' + plain(item) + '.' + (total ? ' Стоимость интерьера ' + total.textContent + '.' : '');
	}

	/* ---------- Панель ---------- */
	/* карточка замены — та же .product-item, что на странице; под ценой — насколько изменится смета */
	function option(item, index, current) {
		var diff = sum(item) - sum(current);
		var li = el('li', 'product-item product-item_w-image');

		var media = el('a', 'product-item-image-wrapper');
		var image = el('div', 'product-item-image');
		var img = el('img');
		img.alt = '';
		setImg(img, item);
		image.appendChild(img);
		media.appendChild(image);
		media.tabIndex = -1; /* та же ссылка, что в названии: с клавиатуры — один раз */
		media.setAttribute('aria-hidden', 'true');

		var info = el('div', 'product-item-info');
		var top = el('div', 'product-item-info-top');
		var title = el('div', 'product-item-title');
		var link = el('a');
		setName(link, item);
		title.appendChild(link);
		top.appendChild(title);
		/* страница товара — в новой вкладке: выбор на этой странице не потеряется */
		[media, link].forEach(function (a) { a.href = item.url; a.target = '_blank'; a.rel = 'noopener'; });

		var bottom = el('div', 'product-item-info-bottom');
		var price = el('div', 'product-item-price-container');
		setPrice(price, item);
		bottom.appendChild(price);
		bottom.appendChild(el('div', 'z-swap__diff', diff ? (diff > 0 ? 'Дороже на' : 'Дешевле на') + NBSP + money(Math.abs(diff)) : 'Стоимость та' + NBSP + 'же'));

		var action = index ? 'Выбрать' : 'Вернуть';
		var button = el('button', 'z-btn z-btn--neutral z-btn--sm z-swap__btn', action);
		button.type = 'button';
		button.setAttribute('data-z-swap-pick', index);
		button.setAttribute('aria-label', action + ': ' + plain(item));
		bottom.appendChild(button);

		info.appendChild(top);
		info.appendChild(bottom);
		li.appendChild(media);
		li.appendChild(info);
		return li;
	}
	function render(key) {
		var current = data[key][chosen[key] || 0];
		setImg(now.img, current);
		setName(now.name, current);
		now.sum.textContent = 'Сейчас в' + NBSP + 'интерьере: ' + amountFor(current);
		list.textContent = '';
		data[key].forEach(function (item, index) {
			if (item !== current) list.appendChild(option(item, index, current));
		});
	}

	var panel = window.zDrawer(dlg, function () {
		if (status) status.textContent = message;
		message = '';
	});

	document.addEventListener('click', function (e) {
		var opener = e.target.closest('[data-z-swap-open]');
		if (!opener) return;
		openKey = opener.closest('[data-z-swap]').getAttribute('data-z-swap');
		if (status) status.textContent = '';
		render(openKey);
		panel.open();
		body.scrollTop = 0;
	});
	dlg.addEventListener('click', function (e) {
		if (e.target.closest('[data-z-swap-close]')) { panel.close(); return; }
		var pick = e.target.closest('[data-z-swap-pick]');
		/* панель уже закрывается — второе нажатие не учитываем */
		if (!pick || !dlg.classList.contains('is-open')) return;
		put(openKey, +pick.getAttribute('data-z-swap-pick'));
		panel.close();
	});

	openers.forEach(function (b) {
		var key = b.closest('[data-z-swap]').getAttribute('data-z-swap');
		if (data[key] && data[key].length > 1) label(key);
		else b.hidden = true;
	});
})();
