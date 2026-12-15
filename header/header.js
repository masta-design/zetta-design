/* Шапка и меню — переключатель состояний (демо). Состояние записано в адресе, поэтому на него можно дать ссылку:
   ?auth=guest|user & count=live|0|3|128 & recent=0|2|4 & cats=4|6|10|14.
   Добавленные разделы каталога и недавние интерьеры — выдуманные, нужны только для проверки раскладки. */
(function () {
	'use strict';
	var header = document.querySelector('[data-z-header]');
	var form = document.querySelector('[data-hdr-states]');
	if (!header || !form) return;

	function all(sel) { return Array.prototype.slice.call(header.querySelectorAll(sel)); }

	var RECENT = [
		{ title: 'Свет камня', file: 'lv-stone' },
		{ title: 'Лесной дом', file: 'kt-forest' },
		{ title: 'Изумрудный акцент', file: 'bd-emerald' },
		{ title: 'Домашняя библиотека', file: 'of-library' }
	];
	var LONG = 'Подраздел с длинным названием, которое переносится на вторую строку';

	var apply = {
		auth: function (v) {
			all('[data-z-account]').forEach(function (el) { el.hidden = el.dataset.zAccount !== v; });
		},
		count: function (v) {
			var live = v === 'live';
			window.zHeader.setCount('favorite', live ? window.zFav.list().length : v);
			window.zHeader.setCount('cart', live ? 0 : v);
		},
		recent: function (v) {
			window.zRecent.clear();
			RECENT.slice(0, +v).reverse().forEach(function (r) {
				window.zRecent.add({ title: r.title, href: '#', img: new URL('../ideas/images/' + r.file + '.webp', location.href).href });
			});
		},
		cats: function (v) {
			all('[data-hdr-extra]').forEach(function (el) { el.remove(); });
			var desk = header.querySelector('[data-z-cats]');
			var phone = all('[data-z-cat-mobile]').pop();
			for (var i = 5; i <= +v; i++) {
				var subs = [0, 12, 3][i % 3]; /* без подразделов, с полным списком, с тремя */
				desk.appendChild(deskCat(i, subs));
				var li = phoneCat(i, subs);
				phone.after(li);
				phone = li;
			}
		}
	};

	function subNames(n) {
		var out = [];
		for (var i = 1; i <= n; i++) out.push(i === 2 ? LONG : 'Подраздел ' + i);
		return out;
	}
	function mark(li) {
		li.setAttribute('data-hdr-extra', '');
		li.setAttribute('data-demo', '');
		return li;
	}
	/* разделы строим из разметки первого настоящего раздела */
	function deskCat(i, n) {
		var li = header.querySelector('[data-z-cat]').cloneNode(true);
		li.classList.remove('is-active');
		li.classList.toggle('has-subs', n > 0);
		var link = li.querySelector('.z-header__cat-link');
		link.textContent = 'Раздел ' + i;
		var list = li.querySelector('.z-header__subs-list');
		var row = list.firstElementChild;
		list.textContent = '';
		subNames(n).forEach(function (t) {
			var r = row.cloneNode(true);
			r.firstElementChild.textContent = t;
			list.appendChild(r);
		});
		if (!n) list.remove();
		li.querySelectorAll('a').forEach(function (a) { a.setAttribute('href', '#'); });
		return mark(li);
	}
	function phoneCat(i, n) {
		var li = header.querySelector('[data-z-cat-mobile]').cloneNode(true);
		var rows = li.querySelector('.z-header__subrows');
		var row = rows.firstElementChild;
		if (!n) {
			/* раздел без подразделов — обычная ссылка */
			var a = row.firstElementChild.cloneNode(true);
			a.textContent = 'Раздел ' + i;
			li.textContent = '';
			li.appendChild(a);
		} else {
			var btn = li.querySelector('[data-z-header-fold]');
			btn.textContent = 'Раздел ' + i;
			btn.setAttribute('aria-expanded', 'false');
			btn.setAttribute('aria-controls', 'z-header-m-demo-' + i);
			li.querySelector('.z-header__fold').id = 'z-header-m-demo-' + i;
			rows.textContent = '';
			rows.appendChild(row);
			subNames(n).forEach(function (t) {
				var r = row.cloneNode(true);
				r.firstElementChild.textContent = t;
				rows.appendChild(r);
			});
		}
		li.querySelectorAll('a').forEach(function (el) { el.setAttribute('href', '#'); });
		return mark(li);
	}

	var params = new URLSearchParams(location.search);
	Object.keys(apply).forEach(function (name) {
		var want = params.get(name);
		/* недавние хранит браузер: без указания в адресе показываем то, что уже есть */
		if (name === 'recent' && !want) want = String(window.zRecent.list().length);
		var input = Array.prototype.filter.call(form.elements[name], function (i) { return i.value === want; })[0];
		if (input) input.checked = true;
		apply[name](form.elements[name].value);
	});
	form.addEventListener('change', function (e) {
		apply[e.target.name](e.target.value);
		params.set(e.target.name, e.target.value);
		history.replaceState(null, '', '?' + params + location.hash);
	});
	form.addEventListener('submit', function (e) { e.preventDefault(); });
	/* нажали на сердце — счётчик снова показывает настоящее избранное макета */
	document.addEventListener('z-fav-change', function () { form.elements.count.value = 'live'; });
})();
