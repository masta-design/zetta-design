/* ZETTA — общий слой: кнопка «Избранное» [data-z-fav]; отклик карточки — у предка [data-z-fav-card].
   Демо-хранилище избранного window.zFav: список отмеченных карточек в localStorage браузера, общий для всех страниц макета.
   Им пользуется форма записи (js/z-form.js). На сайте вместо него — готовая система избранного: подключат программисты. */
(function () {
	'use strict';

	var KEY = 'zetta-fav-demo';

	function read() {
		try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
	}
	function write(list) {
		try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* приватный режим: избранное живёт до перезагрузки */ }
		document.dispatchEvent(new CustomEvent('z-fav-change'));
	}
	/* запись: { id, title, sub, img } — название, подпись «Комната, Стиль», адрес фото (полный: страницы в разных папках) */
	window.zFav = {
		list: read,
		has: function (id) { return read().some(function (x) { return x.id === id; }); },
		set: function (item, on) {
			var list = read().filter(function (x) { return x.id !== item.id; });
			if (on) list.push(item);
			write(list);
		}
	};
	/* избранное поменяли в другой вкладке */
	window.addEventListener('storage', function (e) {
		if (e.key === KEY) document.dispatchEvent(new CustomEvent('z-fav-change'));
	});

	/* данные карточки z-concept для хранилища; id — название и подпись (одна идея на разных страницах — одна запись) */
	function itemOf(card) {
		if (!card) return null;
		var title = card.querySelector('.z-concept__title');
		var sub = card.querySelector('.z-concept__text > p');
		var img = card.querySelector('.z-concept__img');
		if (!title || !img) return null;
		var t = title.textContent.trim();
		var s = sub ? sub.textContent.trim() : '';
		return { id: t + '|' + s, title: t, sub: s, img: img.currentSrc || img.src };
	}

	/* состояние и подпись сердца: с названием карточки — иначе у всех сердец страницы одна подпись */
	function label(btn, item, on) {
		var t = item ? ' «' + item.title + '»' : '';
		btn.setAttribute('aria-pressed', on ? 'true' : 'false');
		btn.setAttribute('aria-label', on ? 'Убрать' + t + ' из избранного' : 'Добавить' + t + ' в избранное');
	}

	/* Избранное: переключение и отклик карточки (добавление — «вздох» фото и волна, снятие — только «вздох»); сердце размер не меняет */
	document.querySelectorAll('[data-z-fav]').forEach(function (btn) {
		var fill = document.createElement('span');
		fill.className = 'z-fav__fill';
		btn.appendChild(fill);
		var card = btn.closest('[data-z-fav-card]');
		var item = itemOf(card);

		function mark(on) { label(btn, item, on); }
		if (item) mark(zFav.has(item.id));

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
			if (item) zFav.set(item, on);
			if (card) {
				card.classList.remove(on ? 'is-unsaved' : 'is-saved');
				restart(card, on ? 'is-saved' : 'is-unsaved'); // волна — только при добавлении (is-saved)
			}
		});
	});
	/* то же избранное в другой вкладке: сердца без анимации приводим к хранилищу */
	window.addEventListener('storage', function (e) {
		if (e.key !== KEY) return;
		document.querySelectorAll('[data-z-fav]').forEach(function (btn) {
			var item = itemOf(btn.closest('[data-z-fav-card]'));
			if (!item) return;
			label(btn, item, zFav.has(item.id));
		});
	});
})();
