/* Шапка и меню — переключатель состояний (демо). Состояние записано в адресе, поэтому на него можно дать ссылку:
   ?auth=guest|user & count=live|0|3|128 & cats=4|6|10|14.
   Добавленные разделы каталога — выдуманные, нужны только для проверки раскладки. */
(function () {
	'use strict';
	var header = document.querySelector('[data-z-header]');
	var form = document.querySelector('[data-hdr-states]');
	if (!header || !form) return;

	function all(sel) { return Array.prototype.slice.call(header.querySelectorAll(sel)); }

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
	/* название и картинка; у каждого четвёртого картинки нет — так выглядит раздел, которому её не загрузили */
	function name(el, i) {
		var img = el.querySelector('.z-header__thumb');
		el.querySelector('span').textContent = 'Раздел ' + i;
		if (i % 4 === 0) {
			var empty = document.createElement('span');
			empty.className = 'z-header__thumb';
			el.appendChild(empty);
			img.remove();
		} else img.src = '../shared/media/' + ['cat-furniture', 'cat-finishing', 'cat-plumbing'][i % 4 - 1] + '.webp';
	}
	/* разделы строим из разметки первого настоящего раздела */
	function deskCat(i, n) {
		var li = header.querySelector('[data-z-cat]').cloneNode(true);
		li.classList.remove('is-active');
		li.classList.toggle('has-subs', n > 0);
		var link = li.querySelector('.z-header__cat-link');
		name(link, i);
		var list = li.querySelector('.z-header__subs-list');
		var row = list.firstElementChild;
		list.textContent = '';
		list.appendChild(row); /* «Смотреть весь раздел» */
		subNames(n).forEach(function (t) {
			var r = row.cloneNode(true);
			r.firstElementChild.textContent = t;
			list.appendChild(r);
		});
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
			a.textContent = '';
			Array.prototype.slice.call(li.querySelector('[data-z-header-fold]').childNodes).forEach(function (c) { a.appendChild(c); });
			name(a, i);
			li.textContent = '';
			li.appendChild(a);
		} else {
			var btn = li.querySelector('[data-z-header-fold]');
			name(btn, i);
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
