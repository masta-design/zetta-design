/* Шапка и меню — переключатель состояний (демо). Состояние записано в адресе, поэтому на него можно дать ссылку:
   ?auth=guest|user & count=0|3|128 & cats=4|10.
   Добавленные разделы каталога — выдуманные, нужны только для проверки раскладки. */
(function () {
	'use strict';
	var header = document.querySelector('[data-z-header]');
	var form = document.querySelector('[data-hdr-states]');
	if (!header || !form) return;

	function all(sel) { return Array.prototype.slice.call(header.querySelectorAll(sel)); }

	var apply = {
		auth: function (v) {
			all('[data-z-account]').forEach(function (el) { el.hidden = el.dataset.zAccount !== v; });
		},
		count: function (v) {
			window.zHeader.setCount('favorite', v);
			window.zHeader.setCount('cart', v);
		},
		cats: function (v) {
			all('[data-hdr-extra]').forEach(function (el) { el.remove(); });
			/* новые разделы — после настоящих, перед карточками «на заказ» */
			['[data-z-cat]', '[data-z-cat-mobile]'].forEach(function (sel) {
				var last = all(sel).pop();
				for (var i = 5; i <= +v; i++) {
					var el = extra(last, i);
					last.after(el);
					last = el;
				}
			});
		}
	};

	/* раздел — копия настоящего; у шестого название в две строки, у каждого четвёртого картинки нет —
	   так выглядит раздел, которому её не загрузили */
	function extra(from, i) {
		var el = from.cloneNode(true);
		var media = el.querySelector('.z-header__card-media');
		el.querySelector('.z-header__card-title').textContent = i === 6 ? 'Раздел с длинным названием, которое переносится на вторую строку' : 'Раздел ' + i;
		media.textContent = '';
		if (i % 4) {
			var img = document.createElement('img');
			img.alt = '';
			img.src = '../shared/media/' + ['cat-furniture', 'cat-finishing', 'cat-plumbing'][i % 4 - 1] + '.webp';
			media.appendChild(img);
		}
		(el.matches('a') ? el : el.querySelector('a')).setAttribute('href', '#');
		el.setAttribute('data-hdr-extra', '');
		el.setAttribute('data-demo', '');
		return el;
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
	/* нажали на сердце — в шапке настоящее избранное макета, ни один вариант переключателя ему не соответствует */
	document.addEventListener('z-fav-change', function () {
		Array.prototype.forEach.call(form.elements.count, function (i) { i.checked = false; });
	});
})();
