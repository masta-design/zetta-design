/* ZETTA — общий слой: галерея по комнатам [data-z-rooms] — чипы комнат над галереей z-photos.
   Чип — радиокнопка: value — код комнаты, пустой — «Все фото». Комната кадра — data-z-room на .z-photos__item.
   В «Все фото» фото чередуются: первые фото всех комнат в порядке чипов, потом вторые, третьи. Порядок собирает скрипт по data-z-room,
   в разметке кадры могут идти подряд по комнатам; внутри комнаты порядок — как в разметке, первое фото — главное.
   Фото других комнат на время убираем из галереи: раскладка, счётчик ленты и просмотр на весь экран работают с теми, что остались.
   Плашку «Ещё N» ставим заново на 4-й, 6-й, 8-й и 9-й кадр; какая видна — решает CSS (components.css, z-photos и z-rooms).
   Фото и чипы заменили целиком (другая планировка) — событие z-rooms-refresh на [data-z-rooms]: скрипт прочитает их заново.
   Без скрипта видна вкладка «Все фото». Подключать до z-photos.js. */
(function () {
	'use strict';

	var MORE_AT = [4, 6, 8, 9];

	/* по одному фото из каждой комнаты по кругу; комната закончилась — круг идёт без неё. Фото без чипа — в конце */
	function alternate(photos, nav) {
		var queues = Array.prototype.map.call(nav.querySelectorAll('input'), function (input) {
			return photos.filter(function (item) { return input.value && item.getAttribute('data-z-room') === input.value; });
		});
		var order = [];
		for (var i = 0; queues.some(function (q) { return i < q.length; }); i++) {
			queues.forEach(function (q) { if (q[i]) order.push(q[i]); });
		}
		return order.concat(photos.filter(function (item) { return order.indexOf(item) === -1; }));
	}

	document.querySelectorAll('[data-z-rooms]').forEach(function (root) {
		var nav = root.querySelector('[data-z-rooms-nav]');
		var grid = root.querySelector('.z-photos__grid');
		if (!nav || !grid) return;

		var photos;
		function read() { photos = alternate(Array.prototype.slice.call(grid.querySelectorAll('.z-photos__item')), nav); }
		read();
		var more = grid.querySelector('.z-photos__more');
		var icon = more ? more.querySelector('svg') : null;

		function show(room) {
			var list = room ? photos.filter(function (item) { return item.getAttribute('data-z-room') === room; }) : photos;
			list.forEach(function (item, i) {
				var old = item.querySelector('.z-photos__more');
				if (old) old.remove();
				var rest = list.length - i - 1;
				if (rest < 1 || MORE_AT.indexOf(i + 1) === -1) return;
				var pill = document.createElement('span');
				pill.className = 'z-gallery__all z-photos__more';
				if (icon) pill.appendChild(icon.cloneNode(true));
				pill.appendChild(document.createTextNode('Ещё\u00a0' + rest));
				item.appendChild(pill);
			});
			grid.replaceChildren.apply(grid, list);

			/* одно фото: CSS ограничивает высоту вертикального, для этого нужны его пропорции */
			var first = list[0] && list[0].style;
			if (first) grid.style.setProperty('--z-photos-r', parseFloat(first.getPropertyValue('--w')) / parseFloat(first.getPropertyValue('--h')) || 1.2);

			root.classList.toggle('is-all', !room);
			grid.scrollLeft = 0;
			grid.dispatchEvent(new Event('scroll')); // счётчик и тень ленты (z-photos.js)
		}

		/* чип — по центру ряда, если ряд прокручивается; страница не двигается */
		function reveal(chip) {
			if (nav.scrollWidth <= nav.clientWidth) return;
			var c = chip.getBoundingClientRect(), n = nav.getBoundingClientRect();
			var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			nav.scrollTo({ left: nav.scrollLeft + (c.left - n.left) - (nav.clientWidth - c.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
		}

		var byPointer = false; // со стрелок клавиатуры — без анимации
		nav.addEventListener('pointerdown', function () { byPointer = true; });
		nav.addEventListener('keydown', function () { byPointer = false; });
		nav.addEventListener('change', function (e) {
			root.classList.remove('is-switched');
			show(e.target.value);
			if (byPointer) {
				void grid.offsetWidth; // анимация проявления — заново
				root.classList.add('is-switched');
			}
			reveal(e.target.closest('.z-radio') || e.target);
		});

		/* браузер мог восстановить выбранный чип после «Назад» */
		var checked = nav.querySelector('input:checked');
		show(checked ? checked.value : '');

		root.addEventListener('z-rooms-refresh', function () {
			var now = nav.querySelector('input:checked');
			read();
			show(now ? now.value : '');
			if (now) reveal(now.closest('.z-radio') || now);
		});
	});
})();
