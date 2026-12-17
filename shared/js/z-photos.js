/* ZETTA — общий слой: галерея интерьера [data-z-photos] — просмотр фото на весь экран.
   Раскладка по колонкам и число видимых кадров — только CSS (components.css, z-photos). Разметка — COMPONENTS.md, «Галерея из колонок».
   Кадры — ссылки .z-photos__item на полные фото; маленькая копия для миниатюр просмотра — в data-z-photos-thumb.
   [data-z-photos-all] открывает все кадры с первого, в том числе скрытые на странице.
   Просмотр — Fancybox (подключается до этого файла); без него откроется само фото. */
(function () {
	'use strict';

	document.addEventListener('click', function (e) {
		var root = e.target.closest('[data-z-photos]');
		var link = e.target.closest('.z-photos__item');
		var all = e.target.closest('[data-z-photos-all]');
		if (!root || (!link && !all) || e.ctrlKey || e.metaKey || e.shiftKey) return;

		var items = Array.prototype.slice.call(root.querySelectorAll('.z-photos__item'));
		if (!items.length) return;
		if (!window.Fancybox) {
			if (all) window.location.href = items[0].href;
			return;
		}
		e.preventDefault();
		window.Fancybox.show(items.map(function (item) {
			var alt = item.querySelector('img').alt;
			return { src: item.href, type: 'image', thumbSrc: item.getAttribute('data-z-photos-thumb') || item.href, alt: alt, caption: alt };
		}), {
			startIndex: link ? items.indexOf(link) : 0,
			Carousel: { transition: 'slide', Thumbs: { type: 'classic' } }
		});
	});
})();
