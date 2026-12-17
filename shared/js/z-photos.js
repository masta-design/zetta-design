/* ZETTA — общий слой: галерея интерьера [data-z-photos] — просмотр фото на весь экран.
   Раскладка по колонкам и число видимых кадров — только CSS (components.css, z-photos). Разметка — COMPONENTS.md, «Галерея из колонок».
   Кадры — ссылки .z-photos__item на полные фото; маленькая копия для миниатюр просмотра — в data-z-photos-thumb.
   Открываются все фото, в том числе скрытые на странице; плашка «Ещё N» (.z-photos__more) — с первого скрытого.
   Миниатюры — столбиком справа, на телефоне в вертикальном положении — снизу: сбоку они отняли бы ширину у фото.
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
})();
