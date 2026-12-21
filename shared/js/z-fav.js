/* ZETTA — общий слой: кнопка «Избранное» [data-z-fav]; отклик карточки — у предка [data-z-fav-card].
   Демо-хранилище избранного window.zFav: список отмеченных карточек в localStorage браузера, общий для всех страниц макета.
   Им пользуется форма записи (js/z-form.js). На сайте заменить его готовой системой избранного. */
(function () {
	'use strict';

	/* интерьеры и товары лежат отдельно: форма записи предлагает только интерьеры, счётчик в шапке — общий */
	var KEYS = { interior: 'zetta-fav-demo', product: 'zetta-fav-goods-demo' };

	var flights = [];

	function read(kind) {
		if (!kind) return read('interior').concat(read('product'));
		try { return JSON.parse(localStorage.getItem(KEYS[kind])) || []; } catch (e) { return []; }
	}
	function write(kind, list) {
		try { localStorage.setItem(KEYS[kind], JSON.stringify(list)); } catch (e) { /* приватный режим: избранное живёт до перезагрузки */ }
		document.dispatchEvent(new CustomEvent('z-fav-change'));
	}
	/* один интерьер на разных страницах узнаём по id; неразрывные и обычные пробелы в названии не различаем */
	function same(a, b) { return a.replace(/\s+/g, ' ') === b.replace(/\s+/g, ' '); }
	/* запись: { id, title, sub, img, kind } — название, подпись «Комната, Стиль», адрес фото (полный: страницы в разных папках),
	   вид: interior или product. list('interior') — только интерьеры, list() — всё избранное */
	window.zFav = {
		list: read,
		/* сколько миниатюр ещё летит в шапку: счётчик их пока не считает */
		pending: function () { return flights.filter(function (f) { return f.counts; }).length; },
		has: function (id) { return read().some(function (x) { return same(x.id, id); }); },
		set: function (item, on) {
			var kind = item.kind || 'interior';
			var list = read(kind).filter(function (x) { return !same(x.id, item.id); });
			if (on) list.push(item);
			write(kind, list);
		}
	};
	function isKey(key) { return key === KEYS.interior || key === KEYS.product; }
	/* избранное поменяли в другой вкладке */
	window.addEventListener('storage', function (e) {
		if (isKey(e.key)) document.dispatchEvent(new CustomEvent('z-fav-change'));
	});

	/* Данные для хранилища — из карточки z-concept; id — название и подпись (одна идея на разных страницах — одна запись).
	   Карточка товара — data-z-fav-kind="product" на [data-z-fav-card]. На странице интерьера карточки нет: название, подпись
	   и адрес фото — в data-z-fav-title, -sub, -img того же элемента */
	function itemOf(card) {
		if (!card) return null;
		var kind = card.getAttribute('data-z-fav-kind') || 'interior';
		var title = card.querySelector('.z-concept__title');
		var sub = card.querySelector('.z-concept__text > p');
		var img = card.querySelector('.z-concept__img');
		var t = card.getAttribute('data-z-fav-title') || (title ? title.textContent.trim() : '');
		var s = card.getAttribute('data-z-fav-sub') || (sub ? sub.textContent.trim() : '');
		var src = card.getAttribute('data-z-fav-img');
		src = src ? new URL(src, document.baseURI).href : img ? img.currentSrc || img.src : '';
		if (!t || (!src && kind === 'interior')) return null; // у товара фото может ещё не быть
		return { id: (kind === 'product' ? 'product|' : '') + t + '|' + s, title: t, sub: s, img: src, kind: kind };
	}

	/* фото, которое летит в шапку: у карточки — её фото, на странице интерьера — первое фото галереи, которое сейчас на экране;
	   все за краем экрана — главное */
	function photoOf(card) {
		if (!card) return null;
		var own = card.querySelector('.z-concept__img');
		if (own) return own;
		var shots = card.querySelectorAll('.z-photos__item img');
		return Array.prototype.filter.call(shots, function (img) {
			var box = img.parentNode.getBoundingClientRect();
			var middle = box.top + box.height / 2;
			var center = box.left + box.width / 2; // в ленте фото уходят за край вбок
			return box.width && middle > 0 && middle < window.innerHeight && center > 0 && center < window.innerWidth;
		})[0] || shots[0];
	}

	/* состояние и подпись сердца: с названием карточки — иначе у всех сердец страницы одна подпись */
	function label(btn, item, on) {
		btn.setAttribute('aria-pressed', on ? 'true' : 'false');
		/* кнопка с текстом z-fav-btn: обе подписи в разметке, нужную показывает CSS по aria-pressed */
		if (btn.classList.contains('z-fav-btn')) return;
		var t = item ? ' «' + item.title + '»' : '';
		btn.setAttribute('aria-label', on ? 'Убрать' + t + ' из избранного' : 'Добавить' + t + ' в избранное');
	}

	/* Полёт миниатюры к «Избранному» в шапке. Число в шапке растёт, когда миниатюра долетела: событие z-fav-land (js/z-header.js).
	   Шапки или фото нет либо в системе отключены анимации — полёта нет, число меняется сразу. */
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	var STEPS = 16;   /* точек на дуге */
	function fly(card, counts) {
		var img = photoOf(card);
		var link = Array.prototype.filter.call(document.querySelectorAll('[data-z-header-counter="favorite"]'), function (el) {
			return el.getClientRects().length;
		})[0];
		if (!img || !img.naturalWidth || !link || reduce.matches || !img.animate) return null;

		var from = img.parentNode.getBoundingClientRect(); // рамка фото: само фото при наведении чуть увеличено
		var to = link.getBoundingClientRect();
		if (!from.width || to.bottom < 0) return null;
		var css = getComputedStyle(document.documentElement);
		var dur = css.getPropertyValue('--z-dur-fly').trim();
		var time = parseFloat(dur) * (/[\d.]s$/.test(dur) ? 1000 : 1) || 650; // сжатие CSS может записать 650ms как .65s

		var ghost = document.createElement('img');
		ghost.className = 'z-fav-fly';
		ghost.alt = '';
		ghost.setAttribute('aria-hidden', 'true');
		ghost.src = img.currentSrc || img.src;
		ghost.style.width = from.width + 'px';
		ghost.style.height = from.height + 'px';
		ghost.style.objectPosition = getComputedStyle(img).objectPosition;

		/* дуга между центрами фото и иконки: сначала больше вверх, потом вбок */
		var x0 = from.left, y0 = from.top;
		var x1 = to.left + to.width / 2 - from.width / 2, y1 = to.top + to.height / 2 - from.height / 2;
		var cx = x0 + (x1 - x0) * .25, cy = y0 + (y1 - y0) * .75;
		var last = 20 / from.width; // у цели — размером с иконку
		var frames = [];
		for (var i = 0; i <= STEPS; i++) {
			var t = i / STEPS, u = 1 - t;
			var x = u * u * x0 + 2 * u * t * cx + t * t * x1;
			var y = u * u * y0 + 2 * u * t * cy + t * t * y1;
			var s = last + (.86 - last) * u * u; // уменьшается в основном в начале пути
			frames.push({
				transform: 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')',
				opacity: Math.min(1, t / .15, u / .08)
			});
		}
		document.body.appendChild(ghost);
		var anim = ghost.animate(frames, { duration: time, easing: css.getPropertyValue('--z-ease-fly').trim() || 'ease-in-out', fill: 'both' });

		var flight = { counts: counts };
		function drop() {
			var i = flights.indexOf(flight);
			if (i < 0) return false;
			flights.splice(i, 1);
			return true;
		}
		/* отклик шапки — чуть раньше конца: последние миллисекунды миниатюра уже гаснет в иконке */
		var timer = setTimeout(function () {
			if (drop()) document.dispatchEvent(new CustomEvent('z-fav-land'));
		}, time * .85);
		anim.onfinish = function () { ghost.remove(); };
		flight.cancel = function () {
			if (!drop()) return;
			clearTimeout(timer);
			anim.cancel();
			ghost.remove();
		};
		flights.push(flight);
		return flight;
	}

	/* Избранное: переключение и отклик карточки (добавление — «вздох» фото и волна, снятие — только «вздох»); сердце размер не меняет */
	document.querySelectorAll('[data-z-fav]').forEach(function (btn) {
		if (btn.classList.contains('z-fav')) {
			var fill = document.createElement('span');
			fill.className = 'z-fav__fill';
			btn.appendChild(fill);
		}
		var card = btn.closest('[data-z-fav-card]');
		var item = itemOf(card);

		var flight = null;
		function mark(on) { label(btn, item, on); }
		if (item) mark(zFav.has(item.id));
		/* на странице выбрали другой вариант (планировку): название в карточке уже новое — у него своя запись в избранном */
		if (card) card.addEventListener('z-fav-refresh', function (e) {
			if (e.target !== card) return;
			item = itemOf(card);
			if (item) mark(zFav.has(item.id));
		});

		function restart(el, cls) {
			el.classList.remove(cls);
			void el.offsetWidth; // перезапуск CSS-анимации при быстрых повторных кликах
			el.classList.add(cls);
		}
		if (card) card.addEventListener('animationend', function (e) {
			if (e.animationName === 'z-fav-glare') card.classList.remove('is-saved');
			if (e.animationName === 'z-fav-sigh' && card.classList.contains('is-unsaved')) card.classList.remove('is-unsaved');
		});

		btn.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation(); // карточка целиком — ссылка
			var on = btn.getAttribute('aria-pressed') !== 'true';
			mark(on);
			if (flight) flight.cancel(); // сняли, пока миниатюра летит
			flight = on && item ? fly(card, !zFav.has(item.id)) : null; // до записи: счётчик в шапке ждёт прилёта
			if (item) zFav.set(item, on);
			if (card) {
				card.classList.remove(on ? 'is-unsaved' : 'is-saved');
				restart(card, on ? 'is-saved' : 'is-unsaved'); // волна — только при добавлении (is-saved)
			}
		});
	});
	/* то же избранное в другой вкладке: сердца без анимации приводим к хранилищу */
	window.addEventListener('storage', function (e) {
		if (!isKey(e.key)) return;
		document.querySelectorAll('[data-z-fav]').forEach(function (btn) {
			var item = itemOf(btn.closest('[data-z-fav-card]'));
			if (!item) return;
			label(btn, item, zFav.has(item.id));
		});
	});
})();
