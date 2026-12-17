/* ZETTA — общий слой: галерея интерьера [data-z-photos] — просмотр фото на весь экран.
   Раскладка по колонкам и число видимых кадров — только CSS (components.css, z-photos). Разметка — COMPONENTS.md, «Галерея из колонок».
   Кадры — ссылки .z-photos__item на полные фото; маленькая копия для миниатюр просмотра — в data-z-photos-thumb.
   Открываются все фото, в том числе скрытые на странице; плашка «Ещё N» (.z-photos__more) — с первого скрытого.
   Миниатюры — столбиком справа, на телефоне в вертикальном положении — снизу: сбоку они отняли бы ширину у фото.
   Лента (до 1023 px): классы has-prev и has-next на [data-z-photos] — есть ли фото за краем, по ним CSS растворяет край;
   кнопка [data-z-photos-next] листает к следующему фото, в [data-z-photos-current] — номер фото на экране, в [data-z-photos-total] — сколько всего.
   Просмотр — Fancybox (подключается до этого файла); без него откроется само фото. */
(function () {
	'use strict';

	document.addEventListener('click', function (e) {
		var root = e.target.closest('[data-z-photos]');
		var link = e.target.closest('.z-photos__item');
		if (!root || !link || !window.Fancybox || e.ctrlKey || e.metaKey || e.shiftKey) return;

		var items = Array.prototype.slice.call(root.querySelectorAll('.z-photos__item'));
		var side = window.matchMedia('(min-width: 768px), (orientation: landscape)').matches; // просмотр занимает всё окно
		e.preventDefault();
		window.Fancybox.show(items.map(function (item) {
			var img = item.querySelector('img');
			var alt = img.alt;
			/* thumbEl — фото вырастает из своего места на странице и возвращается в него */
			return { src: item.href, type: 'image', thumbEl: img, triggerEl: item, thumbSrc: item.getAttribute('data-z-photos-thumb') || item.href, alt: alt, caption: alt };
		}), {
			mainClass: 'z-photos-box',
			zoomEffect: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
			startIndex: items.indexOf(link) + (e.target.closest('.z-photos__more') ? 1 : 0),
			Carousel: { transition: 'slide', Thumbs: { type: side ? 'scrollable' : 'classic' } }
		});
	});

	document.querySelectorAll('[data-z-photos]').forEach(function (root) {
		var track = root.querySelector('.z-photos__grid');
		var next = root.querySelector('[data-z-photos-next]');
		var current = root.querySelector('[data-z-photos-current]');
		if (!track) return;
		var total = root.querySelector('[data-z-photos-total]');

		/* каждый раз заново: фото в ленте могут подменить */
		function photos() { return Array.prototype.slice.call(track.querySelectorAll('.z-photos__item')); }

		/* где левый край фото относительно начала видимой части ленты (без её бокового поля) */
		function offset(item) {
			return item.getBoundingClientRect().left - track.getBoundingClientRect().left - parseFloat(getComputedStyle(track).paddingLeft);
		}

		function update() {
			var max = track.scrollWidth - track.clientWidth;
			var hasPrev = max > 2 && track.scrollLeft > 2;
			var hasNext = max > 2 && track.scrollLeft < max - 2;
			root.classList.toggle('has-prev', hasPrev);
			root.classList.toggle('has-next', hasNext);
			if (next) next.setAttribute('aria-disabled', String(!hasNext));
			if (!current) return;
			var items = photos();
			var index = 0; // текущее — фото под серединой ленты; у краёв ленты — первое и последнее
			if (hasPrev && !hasNext) index = items.length - 1;
			else if (hasPrev) items.forEach(function (item, i) { if (offset(item) <= track.clientWidth / 2) index = i; });
			current.textContent = index + 1;
			if (total) total.textContent = items.length;
		}

		track.addEventListener('scroll', update, { passive: true });
		new ResizeObserver(update).observe(track); // первый вызов — сразу после подключения

		if (next) next.addEventListener('click', function () {
			var target = photos().find(function (item) { return offset(item) > 2; });
			if (!target) return;
			track.scrollBy({
				left: offset(target),
				behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
			});
		});
	});
})();
