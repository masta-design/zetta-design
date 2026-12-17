/* ZETTA — общий слой: галерея в лайтбоксе (Fancybox, fancyapps.com).
   Разметка: ссылка с data-z-gallery="картинка1 | подпись; картинка2 | подпись; …" (подпись необязательна) —
   по клику лайтбокс со всеми картинками по порядку, листание со сдвигом, подпись под картинкой. href ссылки — первая картинка (без JS она откроется сама).
   data-z-gallery-zoom на ссылке с картинкой — первая картинка вырастает из своего места на странице и возвращается в него.
   Подключение на странице: fancybox.css и fancybox.umd.js (CDN @fancyapps/ui@6), затем этот файл. */
(function () {
	'use strict';

	document.addEventListener('click', function (e) {
		var link = e.target.closest('[data-z-gallery]');
		if (!link || !link.getAttribute('data-z-gallery') || !window.Fancybox) return; // без библиотеки остаётся обычный переход по href
		// блок-галерея: открываем только по клику на фото или кнопку, с того снимка, на который нажали
		var start = e.target.closest('[data-z-gallery-index]');
		if (!start && link.tagName !== 'A') return;
		e.preventDefault();
		var items = link.getAttribute('data-z-gallery').split(';').map(function (item) {
			var part = item.split('|');
			return { src: part[0].trim(), type: 'image', caption: (part[1] || '').trim() };
		});
		var img = link.hasAttribute('data-z-gallery-zoom') && link.querySelector('img');
		if (img) {
			items[0].thumbEl = img;
			items[0].triggerEl = link;
		}
		window.Fancybox.show(items, {
			zoomEffect: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
			startIndex: start ? Number(start.getAttribute('data-z-gallery-index')) : 0,
			Carousel: { transition: 'slide' }
		});
	});

	/* счётчик мобильной ленты z-gallery: номер фото, которое сейчас у левого края */
	document.querySelectorAll('.z-gallery').forEach(function (gallery) {
		var track = gallery.querySelector('.z-gallery__track');
		var current = gallery.querySelector('[data-z-gallery-current]');
		if (!track || !current) return;
		track.addEventListener('scroll', function () {
			var items = track.children;
			var step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : 0;
			if (!step) return;
			var end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2; // последнее фото не доезжает до левого края
			current.textContent = end ? items.length : Math.min(items.length, Math.round(track.scrollLeft / step) + 1);
		}, { passive: true });
	});
})();
