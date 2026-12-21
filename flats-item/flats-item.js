/* ZETTA — Квартира со сметой: интерактив страницы. Галерея, избранное и форма — общий слой (../shared/js/).
   Выбор планировки [data-fli-plans]: без перезагрузки меняет всё, что от неё зависит, — название, площадь, число помещений, чертёж,
   описание, фото и чипы комнат, стоимость, карточки комнат, данные для избранного и заявки. Остаются стиль, палитра, вариант бюджета,
   место на странице и чип комнаты (нет такой комнаты — «Все фото»). Адрес: ?plan=<код>, у первой — без параметра; в историю шаги не пишем:
   «Назад» возвращает в каталог.
   Данные — [data-fli-plans-data]. На сайте их отдаёт сервер, у каждой планировки свои фото.
   Подключать до z-rooms.js и z-fav.js */

/* Блоки, которые проявляются при прокрутке (shared/js/z-reveal.js). Карточки не анимируем: сюда часто переходят */
window.Z_REVEAL = {
	selectors: ['.z-calc__main', '.z-calc__result', '.z-duo__item'],
	groups: []
};

(function () {
	'use strict';

	var NBSP = '\u00a0';
	var picker = document.querySelector('[data-fli-plans]');
	var source = document.querySelector('[data-fli-plans-data]');
	var root = document.querySelector('[data-z-interior]');
	if (!picker || !source || !root) return;

	var plans = JSON.parse(source.textContent);
	var gallery = root.querySelector('[data-z-rooms]');
	var nav = gallery.querySelector('[data-z-rooms-nav]');
	var grid = gallery.querySelector('.z-photos__grid');
	var scheme = root.querySelector('[data-fli-plan]');
	var current = plans[0].id;

	/* все фото квартиры и комната каждого; чип «Все фото» — образец для остальных */
	var photos = Array.prototype.map.call(grid.querySelectorAll('.z-photos__item'), function (el) {
		return { el: el, room: el.getAttribute('data-z-room'), file: el.getAttribute('href').replace(/^.*\/|\.\w+$/g, '') };
	});
	var chipAll = nav.querySelector('input[value=""]').closest('.z-radio');

	function setText(name, text) { document.querySelector('[data-fli-' + name + ']').textContent = text; }
	/* 1 помещение, 2 помещения, 5 помещений */
	function count(n) {
		var ten = n % 10, hundred = n % 100;
		var word = ten === 1 && hundred !== 11 ? 'помещение' : ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14) ? 'помещения' : 'помещений';
		return n + NBSP + word;
	}

	function setPhotos(plan) {
		var checked = nav.querySelector('input:checked');
		var room = checked ? checked.value : '';
		var names = {};
		plan.rooms.forEach(function (r) { names[r.code] = r.name; });

		var shown = photos.filter(function (p) {
			var code = (plan.photos && plan.photos[p.file]) || p.room;
			if (!names[code]) return false;
			var img = p.el.querySelector('img');
			p.el.setAttribute('data-z-room', code);
			p.el.querySelector('.z-photos__room').textContent = names[code];
			img.alt = img.alt.replace(/^[^:]+/, names[code]);
			return true;
		}).map(function (p) { return p.el; });

		/* у комнаты нет фото — чипа нет */
		var chips = plan.rooms.filter(function (r) {
			return shown.some(function (el) { return el.getAttribute('data-z-room') === r.code; });
		}).map(function (r) {
			var chip = chipAll.cloneNode(true);
			var input = chip.querySelector('input');
			input.value = r.code;
			input.checked = r.code === room;
			chip.lastChild.textContent = r.name;
			return chip;
		});
		nav.replaceChildren.apply(nav, [chipAll].concat(chips));
		if (!nav.querySelector('input:checked')) chipAll.querySelector('input').checked = true;
		grid.replaceChildren.apply(grid, shown);
		gallery.dispatchEvent(new CustomEvent('z-rooms-refresh'));
	}

	function setRooms(plan) {
		document.querySelectorAll('[data-fli-room]').forEach(function (card) {
			var room = plan.rooms.filter(function (r) { return r.code === card.getAttribute('data-fli-room'); })[0];
			card.hidden = !room;
			if (!room) return;
			var price = card.querySelector('.z-concept__price');
			price.querySelector('b').textContent = room.price + NBSP + '₽';
			price.lastChild.textContent = ' — ' + room.area + NBSP + 'м²';
		});
	}

	function apply(plan) {
		var title = 'Четырёхкомнатная квартира ' + plan.area + NBSP + 'м²';
		current = plan.id;

		setText('title', title);
		setText('area', plan.area + NBSP + 'м²');
		setText('count', count(plan.rooms.length));
		setText('text', plan.text);
		setText('total', plan.total + NBSP + '₽');
		document.querySelectorAll('[data-fli-rows] dd').forEach(function (dd, i) { dd.textContent = plan.rows[i] + NBSP + '₽'; });
		document.title = title + NBSP + '— ZETTA';

		scheme.setAttribute('href', plan.plan);
		scheme.setAttribute('data-z-gallery', plan.plan + ' | Планировка квартиры ' + plan.area + NBSP + 'м²');
		scheme.querySelector('img').src = plan.plan;

		setPhotos(plan);
		setRooms(plan);

		/* избранное и заявка читают эти атрибуты: сохраняется и уходит выбранная планировка */
		root.setAttribute('data-z-fav-title', title);
		root.setAttribute('data-area', plan.area);
		root.setAttribute('data-price', plan.total);
		root.dispatchEvent(new CustomEvent('z-fav-refresh'));
	}

	function byId(id) { return plans.filter(function (p) { return p.id === id; })[0]; }

	/* Больше восьми планировок: на компьютере видны семь и «Ещё N», по нажатию — все. Прячет CSS (is-short); без скрипта видны все */
	var SHORT = 7;
	var list = picker.querySelector('.fli-plans__list');
	var items = list.querySelectorAll('.fli-plans__item');
	var more = null;
	if (items.length > SHORT + 1) {
		more = document.createElement('button');
		more.type = 'button';
		more.className = 'fli-plans__more';
		more.textContent = 'Ещё' + NBSP + (items.length - SHORT);
		more.setAttribute('aria-label', 'Показать ещё планировки: ' + (items.length - SHORT));
		more.addEventListener('click', function () {
			expand();
			items[SHORT].querySelector('input').focus({ preventScroll: true }); // кнопки больше нет — фокус на первую открытую
		});
		list.appendChild(more);
		list.classList.add('is-short');
	}
	function expand() {
		if (!more) return;
		list.classList.remove('is-short');
		more.remove();
		more = null;
	}

	/* чип — по центру ленты, если она прокручивается; страница не двигается */
	function reveal(input, smooth) {
		if (list.scrollWidth <= list.clientWidth) return;
		var c = input.closest('.fli-plans__item').getBoundingClientRect(), l = list.getBoundingClientRect();
		var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		list.scrollTo({ left: list.scrollLeft + (c.left - l.left) - (list.clientWidth - c.width) / 2, behavior: smooth && !reduce ? 'smooth' : 'auto' });
	}

	picker.addEventListener('change', function (e) {
		var plan = byId(e.target.value);
		if (!plan || plan.id === current) return;
		apply(plan);
		reveal(e.target, true);
		setText('status', 'Планировка ' + plan.area + NBSP + 'м², ' + count(plan.rooms.length) + ', стоимость ' + plan.total + NBSP + '₽');
		var url = new URL(location.href);
		if (plan === plans[0]) url.searchParams.delete('plan'); else url.searchParams.set('plan', plan.id);
		history.replaceState(history.state, '', url);
	});

	/* планировка из ссылки */
	var asked = byId(new URLSearchParams(location.search).get('plan'));
	if (asked && asked !== plans[0]) {
		var input = picker.querySelector('input[value="' + asked.id + '"]');
		if (input) {
			input.checked = true;
			apply(asked);
			if (plans.indexOf(asked) >= SHORT) expand();
			reveal(input, false);
		}
	}
})();
